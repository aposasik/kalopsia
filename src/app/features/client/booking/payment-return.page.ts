import { Component, effect, inject, input, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';

import { SalonGateway } from '../../../core/data/salon-gateway';

@Component({
  selector: 'app-payment-return',
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner, IonButton],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Πληρωμή</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @switch (status()) {
        @case ('pending_payment') {
          <ion-spinner></ion-spinner>
          <p>Επιβεβαίωση πληρωμής…</p>
        }
        @case ('confirmed') {
          <h2>Η κράτηση επιβεβαιώθηκε!</h2>
          <ion-button routerLink="/appointments">Τα ραντεβού μου</ion-button>
        }
        @case ('expired') {
          <h2>Η κράτηση έληξε.</h2>
          <ion-button routerLink="/home">Δοκίμασε ξανά</ion-button>
        }
      }
    </ion-content>
  `,
})
export class PaymentReturnPage implements OnDestroy {
  private readonly booking = inject(SalonGateway);
  private stop?: () => void;

  readonly id = input.required<string>();
  readonly status = signal<'pending_payment' | 'confirmed' | 'expired'>('pending_payment');

  constructor() {
    effect(() => {
      this.stop?.();
      this.stop = this.booking.watchStatus(this.id(), (status) => this.status.set(status));
    });
  }

  ngOnDestroy(): void {
    this.stop?.();
  }
}
