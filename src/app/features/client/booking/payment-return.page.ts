import { Component, effect, inject, input, OnDestroy, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonSpinner } from "@ionic/angular/ion-spinner";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { addIcons } from "ionicons";
import { checkmarkCircleOutline, alertCircleOutline, calendarOutline, refreshOutline } from "ionicons/icons";

import { PaymentStatuses, SalonGateway } from "../../../core/data/salon-gateway";

@Component({
  selector: "app-payment-return",
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner, IonButton, IonIcon, IonCard],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title>Πληρωμή</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-fade-up return-container">
        @switch (status()) {
          @case (PaymentStatuses.PENDING_PAYMENT) {
            <ion-card class="kal-card status-box">
              <ion-spinner name="crescent" class="loading-spinner"></ion-spinner>
              <h2 class="kal-serif">Επιβεβαίωση πληρωμής…</h2>
              <p class="status-desc">Περιμένουμε την επιβεβαίωση της προκαταβολής από την τράπεζα. Μην κλείσεις αυτή τη σελίδα.</p>
            </ion-card>
          }
          @case (PaymentStatuses.CONFIRMED) {
            <ion-card class="kal-card status-box success-box">
              <div class="status-icon success">
                <ion-icon name="checkmark-circle-outline"></ion-icon>
              </div>
              <h2 class="kal-serif">Η κράτηση επιβεβαιώθηκε!</h2>
              <p class="status-desc">Η προκαταβολή σου λήφθηκε με επιτυχία. Σε περιμένουμε στην Ερμούπολη Σύρου.</p>
              
              <ion-button class="kal-btn-primary full-width" routerLink="/appointments">
                <ion-icon slot="start" name="calendar-outline"></ion-icon>
                Τα ραντεβού μου
              </ion-button>
            </ion-card>
          }
          @case (PaymentStatuses.EXPIRED) {
            <ion-card class="kal-card status-box error-box">
              <div class="status-icon error">
                <ion-icon name="alert-circle-outline"></ion-icon>
              </div>
              <h2 class="kal-serif">Η κράτηση έληξε</h2>
              <p class="status-desc">Ο χρόνος δέσμευσης της θέσης ολοκληρώθηκε ή η πληρωμή δεν ολοκληρώθηκε.</p>
              
              <ion-button class="kal-btn-primary full-width" routerLink="/home">
                <ion-icon slot="start" name="refresh-outline"></ion-icon>
                Δοκίμασε ξανά
              </ion-button>
            </ion-card>
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .return-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: calc(100vh - 120px);
    }
    .status-box {
      padding: 32px 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }
    .loading-spinner {
      --color: var(--kal-sage-text);
      transform: scale(1.4);
      margin-bottom: 8px;
    }
    .status-box h2 {
      font-size: 1.5rem;
      font-weight: 500;
      color: var(--ion-text-color);
      margin: 0;
    }
    .status-desc {
      font-size: 0.875rem;
      color: var(--kal-text-muted);
      line-height: 1.5;
      margin: 0 0 12px;
      max-width: 32ch;
    }
    .status-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 36px;
      margin-bottom: 8px;
      &.success {
        background: rgba(var(--ion-color-success-rgb), 0.16);
        color: var(--ion-color-success);
      }
      &.error {
        background: rgba(var(--ion-color-danger-rgb), 0.16);
        color: var(--ion-color-danger);
      }
    }
    .full-width {
      width: 100%;
    }
  `,
})
export class PaymentReturnPage implements OnDestroy {
  private readonly booking = inject(SalonGateway);
  private stopWatching?: () => void;

  public readonly PaymentStatuses = PaymentStatuses;
  public readonly id = input.required<string>();
  public readonly status = signal<PaymentStatuses>(PaymentStatuses.PENDING_PAYMENT);

  constructor() {
    addIcons({ checkmarkCircleOutline, alertCircleOutline, calendarOutline, refreshOutline });
    effect(() => {
      this.stopWatching?.();
      this.stopWatching = this.booking.watchStatus(this.id(), (status) => this.status.set(status));
    });
  }

  public ngOnDestroy(): void {
    this.stopWatching?.();
  }
}
