import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import { AuthGateway } from '../../../core/data/auth-gateway';

@Component({
  selector: 'app-owner-dashboard',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton, RouterLink],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>Πίνακας Ελέγχου</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-button expand="block" routerLink="/owner/requests">Αιτήματα με selfie</ion-button>
      <ion-button expand="block" routerLink="/owner/calendar">Ημερολόγιο</ion-button>
      <ion-button expand="block" fill="outline" color="medium" (click)="signOut()"
        >Έξοδος</ion-button
      >
    </ion-content>
  `,
})
export class OwnerDashboardPage {
  private readonly auth = inject(AuthGateway);
  private readonly router = inject(Router);

  async signOut(): Promise<void> {
    await this.auth.signOut();
    void this.router.navigateByUrl('/owner/login');
  }
}
