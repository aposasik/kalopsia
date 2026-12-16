import { Component, inject, OnInit } from "@angular/core";
import { AlertController } from "@ionic/angular/alert-controller";
import { IonBadge } from "@ionic/angular/ion-badge";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonList } from "@ionic/angular/ion-list";
import { IonListHeader } from "@ionic/angular/ion-list-header";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { RouterLink } from "@angular/router";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import {
  calendarOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  closeCircleOutline,
  personOutline,
  timeOutline,
} from "ionicons/icons";

import { ClientAppointment, ClientAppointmentStatuses } from "../../../core/data/client-gateway";
import { isInAttendanceWindow } from "../../../core/domain/attendance";
import { formatEuro } from "../../../core/domain/money";
import { KALOPSIA_POLICY, refundFor } from "../../../core/domain/refund";
import { AccountStages, canCancel, ClientAccountStore } from "../account/client-account.store";
import { ClientSignInComponent } from "../account/client-sign-in.component";
import { SalonDatePipe } from "../../../core/salon/salon-date.pipe";

const HOUR_MS = 60 * 60 * 1000;

@Component({
  selector: "app-appointments",
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonBadge,
    IonButton,
    IonCard,
    IonIcon,
    SalonDatePipe,
    TranslocoPipe,
    ClientSignInComponent,
  ],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title>{{ "tabs.appointments" | transloco }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-fade-up">
        @switch (account.stage()) {
          @case (AccountStages.LOADING) {}
          @case (AccountStages.READY) {
            <div class="kal-page-hero">
              <img src="assets/img/salon-hero.jpg" alt="" />
              <div class="inner">
                <span class="kal-eyebrow">Kalopsia · Ερμούπολη</span>
                <h1 class="kal-serif">{{ "account.heroAppointments" | transloco }}</h1>
              </div>
            </div>
            <div class="kal-two-col">
            <div class="section-container">
              <span class="kal-eyebrow">{{ "appointments.upcoming" | transloco }}</span>
              
              <div class="appointment-cards">
                @for (appointment of account.upcoming(); track appointment.id) {
                  <ion-card class="kal-card appt-card">
                    <div class="appt-status-bar" [attr.data-status]="appointment.status"></div>
                    <div class="appt-card-content">
                      <div class="appt-header">
                        <span class="appt-date kal-num">
                          <ion-icon name="calendar-outline"></ion-icon>
                          {{ appointment.start | salonDate: "EEEE d/M · HH:mm" }}
                        </span>
                        <ion-badge class="appt-badge" [attr.data-status]="appointment.status">
                          {{ "appointments.status." + appointment.status | transloco }}
                        </ion-badge>
                      </div>
                      
                      <h3 class="appt-title">{{ appointment.serviceName }}</h3>
                      
                      <div class="appt-meta">
                        <span class="meta-item">
                          <ion-icon name="person-outline"></ion-icon>
                          {{ appointment.stylistName }}
                        </span>
                        <span class="meta-item kal-num">
                          {{ "booking.deposit" | transloco }}: {{ euro(appointment.depositCents) }}
                        </span>
                      </div>

                      @if (appointment.attendanceConfirmedAt) {
                        <p class="attendance-ok">
                          <ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon>
                          {{ "appointments.attendanceConfirmed" | transloco }}
                        </p>
                      } @else if (canConfirm(appointment)) {
                        <div class="attendance-box">
                          <p>{{ "appointments.attendanceAsk" | transloco }}</p>
                          <ion-button class="kal-btn-primary" size="small" (click)="confirmAttendance(appointment)">
                            <ion-icon slot="start" name="checkmark-circle-outline"></ion-icon>
                            {{ "appointments.willCome" | transloco }}
                          </ion-button>
                        </div>
                      }

                      @if (isCancellable(appointment)) {
                        <div class="appt-actions">
                          <ion-button class="cancel-btn" fill="clear" color="danger" size="small" (click)="askCancel(appointment)">
                            <ion-icon slot="start" name="close-circle-outline"></ion-icon>
                            {{ "appointments.cancel" | transloco }}
                          </ion-button>
                        </div>
                      }
                    </div>
                  </ion-card>
                } @empty {
                  <div class="empty-state">
                    <img class="empty-img" src="assets/img/empty-chair.jpg" alt="" loading="lazy" />
                    <h3>{{ "appointments.noneUpcoming" | transloco }}</h3>
                    <p>Κλείσε το επόμενο ραντεβού σου από την Αρχική.</p>
                  </div>
                }
              </div>

              <span class="kal-eyebrow past-eyebrow">{{ "appointments.past" | transloco }}</span>
              <ion-list class="kal-list-inset" lines="none">
                @for (appointment of account.past(); track appointment.id) {
                  <ion-item class="past-item">
                    <ion-label>
                      <h3 class="past-title">{{ appointment.serviceName }}</h3>
                      <p class="past-subtitle">
                        {{ appointment.start | salonDate: "d MMMM yyyy" }} · {{ appointment.stylistName }}
                      </p>
                    </ion-label>
                    <ion-badge slot="end" color="medium" class="past-badge">
                      {{ "appointments.status." + appointment.status | transloco }}
                    </ion-badge>
                  </ion-item>
                } @empty {
                  <ion-item lines="none" class="empty-past">
                    <ion-label class="ion-text-center">
                      <p>{{ "appointments.nonePast" | transloco }}</p>
                    </ion-label>
                  </ion-item>
                }
              </ion-list>
            </div>
            <aside class="kal-side-card">
              <img src="assets/img/cat-styling.jpg" alt="" loading="lazy" />
              <div class="body">
                <h3 class="kal-serif">{{ "appointments.bookAgainTitle" | transloco }}</h3>
                <p>{{ "appointments.bookAgainText" | transloco }}</p>
                <ion-button class="kal-btn-primary" expand="block" routerLink="/booking">{{ "home.book" | transloco }}</ion-button>
              </div>
            </aside>
            </div>
          }
          @default {
            <app-client-sign-in image="assets/img/salon-hero.jpg" heading="account.heroAppointments" [points]="['account.pointConfirm', 'account.pointCancel', 'account.pointRebook']"></app-client-sign-in>
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .section-container {
      padding-top: 8px;
    }
    .appt-card {
      display: flex;
      position: relative;
      margin-bottom: 14px;
    }
    .appt-status-bar {
      width: 4px;
      align-self: stretch;
      background: var(--ion-color-secondary);
      &[data-status='CONFIRMED'] { background: var(--ion-color-success); }
      &[data-status='PENDING'] { background: var(--ion-color-warning); }
    }
    .appt-card-content {
      flex: 1;
      padding: 16px;
    }
    .appt-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .appt-date {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--kal-sage-text);
    }
    .appt-badge {
      font-size: 0.72rem;
      padding: 4px 8px;
      border-radius: var(--kal-radius-pill);
      font-weight: 600;
      background: var(--kal-surface-subtle);
      color: var(--kal-text-muted);
      &[data-status='CONFIRMED'] {
        background: rgba(var(--ion-color-success-rgb), 0.16);
        color: var(--ion-color-success);
      }
      &[data-status='PENDING'] {
        background: rgba(var(--ion-color-warning-rgb), 0.16);
        color: var(--ion-color-warning);
      }
    }
    .appt-title {
      font-size: 1.0625rem;
      font-weight: 700;
      margin: 0 0 6px;
      color: var(--ion-text-color);
    }
    .appt-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 0.8125rem;
      color: var(--kal-text-muted);
      margin-bottom: 8px;
    }
    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .appt-actions {
      border-top: 1px solid var(--ion-border-color);
      padding-top: 8px;
      margin-top: 10px;
    }
    .attendance-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: var(--kal-radius-sm);
      background: var(--kal-surface-sage-tint);
      border: 1px solid rgba(var(--ion-color-primary-rgb), 0.35);
    }
    .attendance-box p {
      margin: 0 0 8px;
      font-size: 0.875rem;
      color: var(--ion-text-color);
    }
    .attendance-ok {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 12px 0 0;
      font-size: 0.875rem;
      color: var(--ion-color-success);
    }
    .cancel-btn {
      --padding-start: 0;
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 600;
    }
    .past-eyebrow {
      margin-top: 24px;
      margin-bottom: 12px;
    }
    .past-item {
      --min-height: 60px;
    }
    .past-title {
      font-size: 0.9375rem;
      font-weight: 600;
      margin: 0 0 2px;
    }
    .past-subtitle {
      font-size: 0.78rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .past-badge {
      font-size: 0.7rem;
    }
    .empty-img {
      display: block;
      width: 100%;
      max-width: 420px;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      border-radius: var(--kal-radius-md);
      margin: 0 auto 16px;
    }
    .empty-state {
      text-align: center;
      padding: 36px 20px;
      background: var(--kal-surface-card);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
      margin-bottom: 16px;
    }
    .empty-icon {
      font-size: 32px;
      color: var(--kal-sage-text);
      margin-bottom: 10px;
    }
    .empty-state h3 {
      font-size: 0.95rem;
      font-weight: 600;
      margin: 0 0 4px;
    }
    .empty-state p {
      font-size: 0.8125rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .empty-past {
      --background: transparent;
      color: var(--kal-text-muted);
      font-size: 0.875rem;
    }
  `,
})
export class AppointmentsPage implements OnInit {
  public readonly account = inject(ClientAccountStore);
  private readonly alerts = inject(AlertController);
  private readonly transloco = inject(TranslocoService);

  public readonly AccountStages = AccountStages;

  constructor() {
    addIcons({ calendarOutline, checkmarkCircle, checkmarkCircleOutline, timeOutline, personOutline, closeCircleOutline });
  }

  public ngOnInit(): void {
    void this.account.refresh();
  }

  public isCancellable(appointment: ClientAppointment): boolean {
    return canCancel(appointment, new Date());
  }

  public canConfirm(appointment: ClientAppointment): boolean {
    return appointment.status === ClientAppointmentStatuses.CONFIRMED && isInAttendanceWindow(appointment.start, new Date());
  }

  public async confirmAttendance(appointment: ClientAppointment): Promise<void> {
    const isConfirmed = await this.account.confirmAttendance(appointment.id);
    if (!isConfirmed) {
      const alert = await this.alerts.create({
        message: this.transloco.translate("appointments.attendanceFailed"),
        buttons: ["OK"],
      });
      await alert.present();
    }
  }

  public euro(cents: number): string {
    return formatEuro(cents);
  }

  public async askCancel(appointment: ClientAppointment): Promise<void> {
    const hoursBefore = (appointment.start.getTime() - Date.now()) / HOUR_MS;
    const refundCents = refundFor(appointment.depositCents, appointment.priceCents, hoursBefore, KALOPSIA_POLICY);
    const alert = await this.alerts.create({
      header: this.transloco.translate("appointments.cancelTitle"),
      message: this.transloco.translate("appointments.cancelRefund", { amount: formatEuro(refundCents) }),
      buttons: [
        { text: this.transloco.translate("appointments.keep"), role: "cancel" },
        {
          text: this.transloco.translate("appointments.cancel"),
          role: "destructive",
          handler: () => {
            void this.account.cancel(appointment.id);
          },
        },
      ],
    });
    await alert.present();
  }
}
