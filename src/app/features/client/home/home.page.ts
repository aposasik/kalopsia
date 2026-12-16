import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { DecimalPipe } from "@angular/common";
import { IonButton } from "@ionic/angular/ion-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonList } from "@ionic/angular/ion-list";
import { IonNote } from "@ionic/angular/ion-note";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { TranslocoPipe } from "@jsverse/transloco";
import { Appearance } from "../../../core/ui/appearance";
import { SERVICE_CATEGORIES, SERVICE_ICONS, serviceIcon } from "../../../core/salon/service-icon";
import { addIcons } from "ionicons";
import {
  calendarOutline,
  callOutline,
  chatbubbleEllipsesOutline,
  checkmarkCircleOutline,
  checkmarkOutline,
  chevronForwardOutline,
  cutOutline,
  locationOutline,
  logoWhatsapp,
  moonOutline,
  navigateOutline,
  sparklesOutline,
  sunnyOutline,
  star,
  timeOutline,
} from "ionicons/icons";
import { AccountStages, ClientAccountStore } from "../account/client-account.store";
import { ClientAppointment, ClientAppointmentStatuses } from "../../../core/data/client-gateway";
import { isInAttendanceWindow } from "../../../core/domain/attendance";
import { OpeningHours, SalonGateway, Service } from "../../../core/data/salon-gateway";
import { formatEuro } from "../../../core/domain/money";
import { contactLinks, SALON_CONTACT, SALON_FACTS } from "../../../core/salon/salon-contact";
import { isOpenAt } from "../../../core/salon/open-now";
import { SalonDatePipe } from "../../../core/salon/salon-date.pipe";

@Component({
  selector: "app-home",
  imports: [
    RouterLink,
    SalonDatePipe,
    DecimalPipe,
    TranslocoPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
  ],
  template: `
    <ion-header class="kal-header-clean home-header">
      <ion-toolbar>
        <ion-title class="kal-brand">KALOPSIA</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" class="lang-pill" (click)="appearance.toggleLanguage()" [attr.aria-label]="'home.language' | transloco">
            {{ appearance.language() === "el" ? "EN" : "EL" }}
          </ion-button>
          <ion-button
            fill="clear"
            style="--color: var(--ion-text-color)"
            (click)="appearance.toggleTheme()"
            [attr.aria-label]="(appearance.isDark() ? 'home.lightTheme' : 'home.darkTheme') | transloco"
          >
            <ion-icon slot="icon-only" [name]="appearance.isDark() ? 'sunny-outline' : 'moon-outline'"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-fade-up home-wrap">
        <section class="hero-card">
          <div class="hero-image-wrap">
            <img src="assets/img/salon-hero.jpg" [alt]="'home.heroAlt' | transloco" class="hero-img" />
            <img src="assets/img/salon-inside.jpg" alt="" aria-hidden="true" class="hero-img hero-img--second" />
            <div class="hero-overlay">
              <span class="hero-tag">
                <span class="dot-indicator" [class.closed]="!openNow()"></span>
                {{ (openNow() ? "home.openNow" : "home.closedNow") | transloco }} · {{ "home.place" | transloco }}
              </span>
              <h1 class="kal-serif">
                @if (account.profile(); as profile) {
                  {{ "home.welcome" | transloco }}, {{ profile.name.split(" ")[0] }}
                } @else {
                  Kalopsia
                }
              </h1>
              <p class="hero-subtitle">{{ "home.subtitle" | transloco }}</p>
              <p class="hero-rating kal-num">
                <ion-icon name="star"></ion-icon>
                {{ facts.rating | number: "1.1-1" }} · {{ "home.reviews" | transloco: { count: facts.reviewCount } }}
              </p>
            </div>
          </div>
          <div class="hero-actions">
            <ion-button class="kal-btn-primary" routerLink="/booking">
              <ion-icon slot="start" name="calendar-outline"></ion-icon>
              {{ "home.book" | transloco }}
            </ion-button>
            @if (requestService(); as service) {
              <ion-button class="kal-btn-outline" [routerLink]="['/request', service.id]">
                <ion-icon slot="start" name="sparkles-outline"></ion-icon>
                {{ "home.requestWithSelfie" | transloco }}
              </ion-button>
            }
          </div>
        </section>

        <nav class="quick-actions" [attr.aria-label]="'home.talkToUs' | transloco">
          <a class="quick-action" [href]="links.call"><ion-icon name="call-outline"></ion-icon>{{ "home.call" | transloco }}</a>
          <a class="quick-action" [href]="links.whatsapp" target="_blank"><ion-icon name="logo-whatsapp"></ion-icon>WhatsApp</a>
          <a class="quick-action" [href]="mapsUrl" target="_blank"><ion-icon name="navigate-outline"></ion-icon>{{ "home.directions" | transloco }}</a>
        </nav>

        <div class="home-layout">
        <div class="home-main">
        @if (account.stage() === AccountStages.READY && account.upcoming().length > 0) {
          @let appointment = account.upcoming()[0];
          <section class="home-section">
            <span class="kal-eyebrow">{{ "home.nextVisit" | transloco }}</span>
            <ion-card class="kal-card appt-box" routerLink="/appointments">
              <div class="appt-box-accent"></div>
              <div class="appt-box-info">
                <span class="appt-box-date kal-num">
                  <ion-icon name="calendar-outline"></ion-icon>
                  {{ appointment.start | salonDate: "EEEE d/M · HH:mm" }}
                </span>
                <h3>{{ appointment.serviceName }}</h3>
                <p>{{ appointment.stylistName }} · {{ minutes(appointment) }}′</p>
              </div>
              <ion-icon name="chevron-forward-outline" class="box-arrow"></ion-icon>
            </ion-card>
            @if (canConfirm(appointment)) {
              <div class="attend-row">
                <span>{{ "appointments.attendanceAsk" | transloco }}</span>
                <ion-button class="kal-btn-primary" size="small" (click)="confirmAttendance(appointment)">
                  <ion-icon slot="start" name="checkmark-outline"></ion-icon>{{ "appointments.willCome" | transloco }}
                </ion-button>
              </div>
            } @else if (appointment.attendanceConfirmedAt) {
              <p class="attend-done">
                <ion-icon name="checkmark-circle-outline"></ion-icon>{{ "appointments.attendanceConfirmed" | transloco }}
              </p>
            }
          </section>
        }

        <section class="home-section">
          <span class="kal-eyebrow">{{ "home.categories" | transloco }}</span>
          <div class="cat-strip">
            @for (category of categories; track category.id) {
              <a class="cat-tile" routerLink="/booking" [queryParams]="{ category: category.id }">
                <img [src]="category.image" alt="" loading="lazy" />
                <span>{{ category.key | transloco }}</span>
              </a>
            }
          </div>
        </section>

        <section class="home-section">
          <div class="section-header">
            <div>
              <span class="kal-eyebrow">{{ "home.services" | transloco }}</span>
              <h2 class="kal-serif">{{ "home.popular" | transloco }}</h2>
            </div>
            <ion-button fill="clear" class="view-all-btn" routerLink="/booking">
              {{ "home.all" | transloco }}
              <ion-icon slot="end" name="chevron-forward-outline"></ion-icon>
            </ion-button>
          </div>

          <ion-list class="kal-list-inset" lines="none">
            @for (service of featuredServices(); track service.id; let index = $index) {
              <ion-item
                button
                [detail]="false"
                class="service-row"
                [class.desktop-only]="index >= 3"
                [routerLink]="service.byRequest ? ['/request', service.id] : ['/booking']"
                [queryParams]="service.byRequest ? null : { serviceId: service.id }"
              >
                <div class="service-icon-box" slot="start">
                  <ion-icon [name]="icon(service.name, service.byRequest)"></ion-icon>
                </div>
                <ion-label>
                  <h3>{{ service.name }}</h3>
                  <p class="kal-num">
                    {{ service.durationMin }} {{ "booking.minutes" | transloco }}
                    @if (service.byRequest) {
                      · {{ "booking.byRequest" | transloco }}
                    }
                  </p>
                </ion-label>
                <ion-note slot="end" class="service-price kal-num">
                  @if (service.byRequest) {
                    {{ "home.from" | transloco }}
                  }
                  {{ euro(service.priceCents) }}
                </ion-note>
              </ion-item>
            }
          </ion-list>
        </section>

        <section class="home-section brands">
          <span class="kal-eyebrow">{{ "home.brandsTitle" | transloco }}</span>
          <div class="brand-strip">
            @for (brand of facts.brands; track brand) {
              <span class="brand">{{ brand }}</span>
            }
          </div>
        </section>

        </div>
        <aside class="home-side">
        <section class="home-section">
          <span class="kal-eyebrow">{{ "home.info" | transloco }}</span>
          <h2 class="kal-serif">{{ "home.visitUs" | transloco }}</h2>

          <ion-card class="kal-card info-card">
            <img class="visit-img" src="assets/img/salon-inside.jpg" [alt]="'home.insideAlt' | transloco" loading="lazy" />
            <div class="info-row">
              <ion-icon name="location-outline" class="info-icon"></ion-icon>
              <div>
                <strong>{{ "home.place" | transloco }}</strong>
              </div>
            </div>

            <div class="info-row">
              <ion-icon name="time-outline" class="info-icon"></ion-icon>
              <div>
                <strong>{{ "home.hours" | transloco }}</strong>
                @for (row of hours(); track row.weekday) {
                  <p class="kal-num">{{ "home.days." + row.weekday | transloco }}: {{ row.open }} – {{ row.close }}</p>
                }
                @if (hours().length > 0) {
                  <p>{{ "home.otherDaysClosed" | transloco }}</p>
                }
              </div>
            </div>

            <p class="talk-title">{{ "home.talkToUs" | transloco }}</p>
            <div class="info-buttons">
              <ion-button class="kal-btn-outline" [href]="links.call">
                <ion-icon slot="start" name="call-outline"></ion-icon>
                {{ "home.call" | transloco }}
              </ion-button>
              <ion-button class="kal-btn-outline" [href]="links.viber">
                <ion-icon slot="start" name="chatbubble-ellipses-outline"></ion-icon>
                Viber
              </ion-button>
              <ion-button class="kal-btn-outline" [href]="links.whatsapp" target="_blank">
                <ion-icon slot="start" name="logo-whatsapp"></ion-icon>
                WhatsApp
              </ion-button>
              <ion-button class="kal-btn-outline" [href]="mapsUrl" target="_blank">
                <ion-icon slot="start" name="navigate-outline"></ion-icon>
                {{ "home.directions" | transloco }}
              </ion-button>
            </div>
          </ion-card>
        </section>
        </aside>
        </div>
      </div>
    </ion-content>
  `,
  styles: `
    .kal-brand {
      letter-spacing: 0.12em;
      font-size: 1.25rem;
      font-weight: 500;
    }
    .hero-card {
      background: var(--kal-surface-card);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-lg);
      overflow: hidden;
      box-shadow: var(--kal-shadow-soft);
      margin-bottom: 24px;
    }
    .hero-image-wrap {
      position: relative;
      height: 280px;
      display: flex;
      align-items: flex-end;
      background: #181a1e;
    }
    .hero-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 30% 45%;
      opacity: 1;
    }
    .hero-overlay {
      position: relative;
      z-index: 1;
      padding: 24px 18px 16px;
      width: 100%;
      background: linear-gradient(180deg, rgba(20, 21, 19, 0) 0%, rgba(20, 21, 19, 0.55) 35%, rgba(20, 21, 19, 0.9) 100%);
      color: #efe9e4;
    }
    .hero-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: var(--kal-radius-pill);
      background: rgba(247, 244, 239, 0.16);
      backdrop-filter: blur(4px);
      font-size: 0.72rem;
      font-weight: 600;
      color: #efe9e4;
    }
    .dot-indicator {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--ion-color-success);
    }
    .hero-overlay h1 {
      font-size: 1.75rem;
      font-weight: 500;
      margin: 8px 0 4px;
      color: #efe9e4;
    }
    .hero-subtitle {
      font-size: 0.85rem;
      margin: 0;
      color: rgba(247, 244, 239, 0.85);
      line-height: 1.4;
    }
    .hero-actions {
      padding: 14px 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .home-section {
      margin-bottom: 24px;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 12px;
    }
    .section-header h2 {
      font-size: 1.35rem;
      margin: 0;
      font-weight: 500;
    }
    .view-all-btn {
      --color: var(--kal-sage-text);
      font-weight: 600;
      font-size: 0.8125rem;
      margin: 0;
    }
    .appt-box {
      display: flex;
      align-items: center;
      padding: 14px 16px;
      gap: 12px;
      position: relative;
      cursor: pointer;
    }
    .appt-box-accent {
      width: 4px;
      align-self: stretch;
      background: var(--ion-color-secondary);
      border-radius: 999px;
    }
    .appt-box-info {
      flex: 1;
    }
    .appt-box-date {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--kal-sage-text);
      margin-bottom: 2px;
    }
    .appt-box-info h3 {
      font-size: 0.95rem;
      font-weight: 700;
      margin: 0 0 2px;
    }
    .appt-box-info p {
      font-size: 0.8125rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .box-arrow {
      font-size: 18px;
      color: var(--kal-text-muted);
    }
    .service-row {
      --min-height: 62px;
    }
    .service-icon-box {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--kal-surface-subtle);
      color: var(--kal-sage-text);
      display: grid;
      place-items: center;
      margin-inline-end: 12px;
    }
    .service-row h3 {
      font-size: 0.95rem;
      font-weight: 600;
      margin: 0 0 2px;
    }
    .service-row p {
      font-size: 0.78rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .service-price {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--ion-text-color);
    }
    .hero-rating {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin: 8px 0 0;
      font-size: 0.82rem;
      font-weight: 600;
      color: #efe9e4;
      ion-icon {
        color: #efe6d4;
      }
    }
    .attend-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: -4px;
      padding: 10px 14px;
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
      font-size: 0.9rem;
      ion-button {
        margin: 0;
        min-height: 38px;
      }
    }
    .attend-done {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      color: var(--ion-color-success);
      font-size: 0.9rem;
    }
    .brand-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .brand {
      padding: 8px 14px;
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-pill);
      font-family: var(--kal-font-serif);
      font-size: 0.92rem;
      letter-spacing: 0.02em;
      color: var(--ion-text-color);
    }
    .visit-img {
      display: block;
      width: calc(100% + 32px);
      margin: -16px -16px 0;
      aspect-ratio: 16 / 9;
      object-fit: cover;
    }
    .info-card {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .info-row {
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }
    .info-icon {
      font-size: 18px;
      color: var(--kal-sage-text);
      margin-top: 2px;
      flex-shrink: 0;
    }
    .info-row strong {
      display: block;
      font-size: 0.875rem;
      margin-bottom: 2px;
    }
    .info-row p {
      font-size: 0.8125rem;
      color: var(--kal-text-muted);
      margin: 0;
      line-height: 1.4;
    }
    .info-buttons {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 6px;
    }
    .lang-pill {
      --color: var(--ion-text-color);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-pill);
      height: 30px;
      margin-right: 4px;
    }
    .dot-indicator.closed {
      background: var(--ion-color-danger);
    }
    .talk-title {
      margin: 14px 0 6px;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--kal-text-muted);
    }
    .info-buttons {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .info-buttons ion-button {
      margin: 0;
      height: 40px;
      font-size: 0.8125rem;
    }
    .hero-img--second {
      display: none;
    }
    /* Πάντα και οι 5 στη σειρά (καμία δεν κόβεται)· στενεύουν μαζί με την οθόνη. */
    .cat-strip {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: clamp(6px, 1.6vw, 12px);
      padding: 8px 0 4px;
    }
    /* Στενό κινητό: 3 + 2 (στο κέντρο), για να μη γίνουν μικροσκοπικές. */
    @media (max-width: 479px) {
      .cat-strip {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
      .cat-tile {
        grid-column: span 2;
        aspect-ratio: 1;
      }
      .cat-tile:nth-child(4) {
        grid-column: 2 / span 2;
      }
    }
    .cat-tile {
      position: relative;
      display: block;
      aspect-ratio: 3 / 4;
      border-radius: var(--kal-radius-md);
      overflow: hidden;
      border: 1px solid var(--ion-border-color);
      text-decoration: none;
    }
    .cat-tile img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.3s ease;
    }
    .cat-tile:hover img {
      transform: scale(1.05);
    }
    .cat-tile span {
      position: absolute;
      inset: auto 0 0;
      padding: 18px 2px 8px;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
      color: #efe9e4;
      font-size: clamp(0.74rem, 2.5vw, 0.86rem);
      overflow-wrap: anywhere;
      font-weight: 600;
      text-align: center;
    }
    @media (min-width: 992px) {
      .cat-tile {
        aspect-ratio: 1;
      }
    }
    .quick-actions {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: -8px 0 24px;
    }
    .quick-action {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 10px 4px;
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
      background: var(--kal-surface-card);
      color: var(--ion-text-color);
      text-decoration: none;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .quick-action ion-icon {
      font-size: 20px;
      color: var(--ion-color-primary);
    }
    .desktop-only {
      display: none;
    }

    /* ── Desktop (≥992px): σαν τη σελίδα του Treatwell — 2 φωτογραφίες δίπλα-δίπλα,
       από κάτω 2 στήλες (υπηρεσίες | πληροφορίες που μένουν ορατές). ── */
    @media (min-width: 992px) {
      .home-header {
        display: none;
      }
      .home-wrap {
        max-width: 1160px;
        padding: 28px 24px 48px;
      }
      .hero-card {
        display: grid;
        grid-template-columns: 1fr 320px;
        margin-bottom: 32px;
      }
      .hero-image-wrap {
        height: 400px;
      }
      .hero-img {
        width: 50%;
        object-position: 35% 45%;
      }
      .quick-actions {
        display: none;
      }
      .hero-img--second {
        display: block;
        left: 50%;
        border-left: 6px solid var(--kal-surface-card);
        object-position: 50% 50%;
      }
      .hero-overlay {
        padding: 32px 28px 24px;
        background: linear-gradient(180deg, rgba(20, 21, 19, 0) 40%, rgba(20, 21, 19, 0.92) 100%);
      }
      .hero-overlay h1 {
        font-size: 2.6rem;
      }
      .hero-actions {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 12px;
        padding: 28px;
      }
      .desktop-only {
        display: flex;
      }
      .home-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 360px;
        gap: 40px;
        align-items: start;
      }
      .home-side {
        position: sticky;
        top: 16px;
      }
      .home-side .home-section {
        margin-top: 0;
      }
      .home-side .visit-img {
        display: none;
      }
      .home-main ion-list.kal-list-inset {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        background: transparent;
        border: 0;
        padding: 0;
      }
      .home-main .service-row {
        border: 1px solid var(--ion-border-color);
        border-radius: var(--kal-radius-md);
      }
    }
  `,
})
export class HomePage implements OnInit {
  public readonly account = inject(ClientAccountStore);
  private readonly gateway = inject(SalonGateway);
  public readonly appearance = inject(Appearance);

  public readonly AccountStages = AccountStages;
  public readonly services = signal<Service[]>([]);
  public readonly hours = signal<OpeningHours[]>([]);

  /** 6 υπηρεσίες· στο κινητό φαίνονται οι 3 πρώτες (οι υπόλοιπες κρύβονται με CSS). */
  public readonly categories = SERVICE_CATEGORIES;
  public readonly featuredServices = computed(() => this.services().slice(0, 6));
  /** Η πρώτη υπηρεσία «με αίτημα», για το κουμπί selfie. */
  public readonly requestService = computed(() => this.services().find((service) => service.byRequest) ?? null);
  public readonly openNow = computed(() => isOpenAt(this.hours(), new Date()));

  public readonly links = contactLinks(SALON_CONTACT.phone);
  public readonly mapsUrl = SALON_CONTACT.mapsUrl;
  /** Βαθμολογία και μάρκες, για το hero και τη λωρίδα «Δουλεύουμε με». */
  public readonly facts = SALON_FACTS;

  constructor() {
    addIcons({
      calendarOutline,
      locationOutline,
      timeOutline,
      callOutline,
      chatbubbleEllipsesOutline,
      logoWhatsapp,
      navigateOutline,
      chevronForwardOutline,
      moonOutline,
      sunnyOutline,
      star,
      checkmarkOutline,
      checkmarkCircleOutline,
      ...SERVICE_ICONS,
    });
  }

  public ngOnInit(): void {
    void this.account.refresh();
    void this.loadSalon();
  }

  private async loadSalon(): Promise<void> {
    const salon = await this.gateway.loadSalon();
    this.services.set(salon.services);
    this.hours.set([...salon.hours].sort((first, second) => first.weekday - second.weekday));
  }

  /** Διάρκεια ραντεβού σε λεπτά, από την αρχή και το τέλος του. */
  /** Το «Θα έρθω» φαίνεται μόνο για επιβεβαιωμένο ραντεβού μέσα στις επόμενες 48 ώρες. */
  public canConfirm(appointment: ClientAppointment): boolean {
    return (
      appointment.status === ClientAppointmentStatuses.CONFIRMED &&
      !appointment.attendanceConfirmedAt &&
      isInAttendanceWindow(appointment.start, new Date())
    );
  }

  /** Ο πελάτης επιβεβαιώνει ότι θα έρθει, κατευθείαν από την Αρχική. */
  public async confirmAttendance(appointment: ClientAppointment): Promise<void> {
    await this.account.confirmAttendance(appointment.id);
  }

  public minutes(appointment: ClientAppointment): number {
    return Math.round((appointment.endsAt.getTime() - appointment.start.getTime()) / 60_000);
  }

  public icon(name: string, byRequest: boolean): string {
    return serviceIcon(name, byRequest);
  }

  public euro(cents: number): string {
    return formatEuro(cents);
  }

}
