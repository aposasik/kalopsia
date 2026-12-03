import { Component } from '@angular/core';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular';

@Component({
  selector: 'app-deposit-policy',
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent],
  template: `
    <ion-card>
      <ion-card-header>
        <ion-card-title>Πολιτική προκαταβολής &amp; ακύρωσης</ion-card-title>
      </ion-card-header>
      <ion-card-content>
        <ul>
          <li>Ακύρωση 48+ ώρες πριν: επιστροφή 100% της προκαταβολής.</li>
          <li>Ακύρωση 24–48 ώρες πριν: επιστροφή 75% (παρακράτηση 25%).</li>
          <li>Ακύρωση κάτω από 24 ώρες ή μη εμφάνιση: δεν επιστρέφεται.</li>
        </ul>
      </ion-card-content>
    </ion-card>
  `,
})
export class DepositPolicyComponent {}
