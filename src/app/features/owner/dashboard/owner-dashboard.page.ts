import { Component, inject, OnInit, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { addIcons } from "ionicons";
import {
  cameraOutline,
  calendarOutline,
  peopleOutline,
  settingsOutline,
  logOutOutline,
  sparklesOutline,
} from "ionicons/icons";

import { AuthGateway } from "../../../core/data/auth-gateway";
import { AppointmentStatuses, OwnerGateway } from "../../../core/data/owner-gateway";
import { OwnerRequestsGateway, RequestStatuses } from "../../../core/data/owner-requests";

@Component({
  selector: "app-owner-dashboard",
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonCard, RouterLink],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title class="kal-brand">KALOPSIA</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-container--owner kal-fade-up dashboard-wrap">
        <header class="dash-welcome dash-banner">
          <span class="kal-eyebrow">Διαχείριση Studio · Ερμούπολη</span>
          <h1 class="kal-serif">Πίνακας Ελέγχου</h1>
          <p class="dash-sub">Καλώς ήρθες στο workspace της Kalopsia. Επίλεξε ενότητα για να ξεκινήσεις.</p>
        </header>

        <div class="dash-grid">
          <ion-card class="kal-card dash-card" routerLink="/owner/requests">
            <div class="dash-card-top">
              <div class="dash-icon-box">
                <ion-icon name="camera-outline"></ion-icon>
              </div>
              @if (newRequests() > 0) {
                <span class="dash-count dash-count--alert">{{ newRequests() }} {{ newRequests() === 1 ? "νέο" : "νέα" }}</span>
              }
            </div>
            <h2 class="kal-serif">Αιτήματα με selfie</h2>
            <p>Δες και απάντησε στα αιτήματα συμβουλευτικής των πελατών.</p>
          </ion-card>

          <ion-card class="kal-card dash-card" routerLink="/owner/calendar">
            <div class="dash-card-top">
              <div class="dash-icon-box">
                <ion-icon name="calendar-outline"></ion-icon>
              </div>
              <span class="dash-count">{{ todayAppointments() }} σήμερα</span>
            </div>
            <h2 class="kal-serif">Ημερολόγιο</h2>
            <p>Διαχείριση ραντεβού, ωρών, διαθεσιμότητας &amp; ομάδας.</p>
          </ion-card>

          <ion-card class="kal-card dash-card" routerLink="/owner/clients">
            <div class="dash-icon-box">
              <ion-icon name="people-outline"></ion-icon>
            </div>
            <h2 class="kal-serif">Πελάτες &amp; Color Lab</h2>
            <p>Καρτέλες, ιστορικό, φωτογραφίες και συνταγές βαφών.</p>
          </ion-card>

          <ion-card class="kal-card dash-card" routerLink="/owner/settings">
            <div class="dash-icon-box">
              <ion-icon name="settings-outline"></ion-icon>
            </div>
            <h2 class="kal-serif">Ρυθμίσεις</h2>
            <p>Υπηρεσίες, τιμές, κομμωτές και ωράριο λειτουργίας.</p>
          </ion-card>
        </div>

        <div class="dash-footer">
          <ion-button class="kal-btn-outline logout-btn" expand="block" (click)="signOut()">
            <ion-icon slot="start" name="log-out-outline"></ion-icon>
            Έξοδος από το σύστημα
          </ion-button>
        </div>
      </div>
    </ion-content>
  `,
  styles: `
    .dashboard-wrap {
      padding-top: 12px;
    }
    .dash-welcome {
      margin-bottom: 24px;
    }
    .dash-banner {
      position: relative;
      padding: 24px 20px;
      border-radius: var(--kal-radius-lg, 16px);
      overflow: hidden;
      border: 1px solid var(--ion-border-color);
      background:
        linear-gradient(90deg, rgba(20, 21, 19, 0.94) 40%, rgba(20, 21, 19, 0.5)),
        url("/assets/img/salon-inside.jpg") center / cover;
      color: #efe9e4;
    }
    .dash-banner .dash-sub {
      color: rgba(239, 233, 228, 0.78);
    }
    @media (min-width: 992px) {
      .dash-banner {
        padding: 36px 32px;
      }
    }
    .dash-welcome h1 {
      font-size: 1.85rem;
      font-weight: 500;
      margin: 2px 0 4px;
    }
    .dash-sub {
      font-size: 0.875rem;
      color: var(--kal-text-muted);
      margin: 0;
      line-height: 1.45;
    }
    .dash-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 14px;
    }
    @media (min-width: 480px) {
      .dash-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    .dash-card {
      padding: 20px;
      margin: 0;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform 150ms ease, border-color 150ms ease;
      &:active {
        transform: scale(0.98);
      }
    }
    .dash-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .dash-count {
      padding: 4px 10px;
      border-radius: var(--kal-radius-pill);
      background: var(--kal-surface-subtle);
      color: var(--kal-text-muted);
      font-size: 0.78rem;
      font-weight: 700;
    }
    .dash-count--alert {
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
    }
    .dash-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--kal-surface-sage-tint);
      color: var(--kal-sage-text);
      display: grid;
      place-items: center;
      font-size: 22px;
    }
    .dash-card h2 {
      font-size: 1.25rem;
      font-weight: 500;
      margin: 0;
      color: var(--ion-text-color);
    }
    .dash-card p {
      font-size: 0.8125rem;
      line-height: 1.45;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .dash-footer {
      margin-top: 32px;
    }
    .logout-btn {
      --color: var(--kal-text-muted);
    }
  `,
})
export class OwnerDashboardPage implements OnInit {
  private readonly auth = inject(AuthGateway);
  private readonly router = inject(Router);
  private readonly owner = inject(OwnerGateway);
  private readonly requests = inject(OwnerRequestsGateway);

  /** Πόσα αιτήματα περιμένουν απάντηση. */
  public readonly newRequests = signal(0);
  /** Πόσα ενεργά ραντεβού έχει η σημερινή μέρα (όλοι οι κομμωτές). */
  public readonly todayAppointments = signal(0);

  constructor() {
    addIcons({
      cameraOutline,
      calendarOutline,
      peopleOutline,
      settingsOutline,
      logOutOutline,
      sparklesOutline,
    });
  }

  /**
   * Φέρνει τους μετρητές των καρτών, ώστε ο ιδιοκτήτης να βλέπει με μια ματιά τι περιμένει.
   */
  public async ngOnInit(): Promise<void> {
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const [requests, appointments] = await Promise.all([
      this.requests.load(),
      this.owner.appointments("", dayStart, dayEnd),
    ]);
    this.newRequests.set(requests.filter((request) => request.status === RequestStatuses.NEW).length);
    this.todayAppointments.set(
      appointments.filter((appointment) => appointment.status !== AppointmentStatuses.CANCELLED).length,
    );
  }

  public async signOut(): Promise<void> {
    await this.auth.signOut();
    void this.router.navigateByUrl("/owner/login");
  }
}
