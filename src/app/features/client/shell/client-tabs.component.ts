import { Component, DestroyRef, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { IonButton } from "@ionic/angular/ion-button";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonTabBar } from "@ionic/angular/ion-tab-bar";
import { IonTabButton } from "@ionic/angular/ion-tab-button";
import { IonTabs } from "@ionic/angular/ion-tabs";
import { addIcons } from "ionicons";
import {
  calendarOutline,
  cutOutline,
  giftOutline,
  homeOutline,
  moonOutline,
  personOutline,
  sunnyOutline,
} from "ionicons/icons";

/** Από αυτό το πλάτος και πάνω η εφαρμογή στήνεται σαν ιστοσελίδα: μενού πάνω αντί για κάτω. */
export const DESKTOP_QUERY = "(min-width: 992px)";
import { TranslocoPipe } from "@jsverse/transloco";

import { Appearance } from "../../../core/ui/appearance";

@Component({
  selector: "app-client-tabs",
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonButton, RouterLink, TranslocoPipe],
  template: `
    <ion-tabs>
      <ion-tab-bar [attr.slot]="isDesktop() ? 'top' : 'bottom'" class="kal-tab-bar" [class.kal-tab-bar--top]="isDesktop()">
        @if (isDesktop()) {
          <a class="top-brand" routerLink="/home">KALOPSIA</a>
        }
        <ion-tab-button tab="home" href="/home">
          <ion-icon aria-hidden="true" name="home-outline"></ion-icon>
          <ion-label>{{ "tabs.home" | transloco }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="appointments" href="/appointments">
          <ion-icon aria-hidden="true" name="calendar-outline"></ion-icon>
          <ion-label>{{ "tabs.appointments" | transloco }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="my-hair" href="/my-hair">
          <ion-icon aria-hidden="true" name="cut-outline"></ion-icon>
          <ion-label>{{ "tabs.myHair" | transloco }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="perks" href="/perks">
          <ion-icon aria-hidden="true" name="gift-outline"></ion-icon>
          <ion-label>{{ "tabs.perks" | transloco }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile" href="/profile">
          <ion-icon aria-hidden="true" name="person-outline"></ion-icon>
          <ion-label>{{ "tabs.profile" | transloco }}</ion-label>
        </ion-tab-button>
        @if (isDesktop()) {
          <button type="button" class="top-icon top-lang" (click)="appearance.toggleLanguage()" [attr.aria-label]="'home.language' | transloco">
            {{ appearance.language() === "el" ? "EN" : "EL" }}
          </button>
          <button
            type="button"
            class="top-icon"
            (click)="appearance.toggleTheme()"
            [attr.aria-label]="(appearance.isDark() ? 'home.lightTheme' : 'home.darkTheme') | transloco"
          >
            <ion-icon [name]="appearance.isDark() ? 'sunny-outline' : 'moon-outline'"></ion-icon>
          </button>
          <ion-button class="kal-btn-primary top-book" routerLink="/booking">{{ "home.book" | transloco }}</ion-button>
        }
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    .kal-tab-bar {
      border-top: 1px solid var(--ion-tab-bar-border-color);
      box-shadow: var(--kal-shadow-sticky);
    }
    /* Desktop: το ίδιο μενού πάνω, οριζόντια, με λογότυπο αριστερά και «Κλείσε ραντεβού» δεξιά (όπως το Treatwell). */
    .kal-tab-bar--top {
      height: 64px;
      padding: 0 max(24px, calc((100vw - 1120px) / 2));
      justify-content: flex-start;
      gap: 4px;
      border-top: 0;
      border-bottom: 1px solid var(--ion-tab-bar-border-color);
      box-shadow: none;
    }
    .kal-tab-bar--top ion-tab-button {
      flex: 0 0 auto;
      max-width: none;
      --padding-start: 14px;
      --padding-end: 14px;
    }
    .kal-tab-bar--top ion-tab-button ion-icon {
      font-size: 18px;
    }
    .kal-tab-bar--top ion-tab-button ion-label {
      font-size: 0.92rem;
      font-weight: 600;
    }
    .top-brand {
      margin-right: auto;
      font-family: var(--kal-font-serif);
      font-size: 1.3rem;
      letter-spacing: 0.2em;
      color: var(--ion-text-color);
      text-decoration: none;
    }
    .top-icon {
      width: 38px;
      height: 38px;
      margin-left: 8px;
      border-radius: 50%;
      border: 1px solid var(--ion-border-color);
      background: transparent;
      color: var(--ion-text-color);
      display: grid;
      place-items: center;
      font-size: 18px;
      cursor: pointer;
    }
    .top-lang {
      font-size: 0.75rem;
      font-weight: 700;
      margin-left: 20px;
    }
    .top-book {
      margin-left: 16px;
      min-height: 42px;
    }
  `,
})
export class ClientTabsComponent {
  public readonly appearance = inject(Appearance);
  /** true σε οθόνη υπολογιστή: τότε το μενού πάει πάνω και γίνεται οριζόντιο. */
  public readonly isDesktop = signal(false);

  constructor() {
    addIcons({ homeOutline, calendarOutline, cutOutline, giftOutline, personOutline, sunnyOutline, moonOutline });
    const query = window.matchMedia(DESKTOP_QUERY);
    this.isDesktop.set(query.matches);
    const onChange = (event: MediaQueryListEvent): void => this.isDesktop.set(event.matches);
    query.addEventListener("change", onChange);
    inject(DestroyRef).onDestroy(() => query.removeEventListener("change", onChange));
  }
}
