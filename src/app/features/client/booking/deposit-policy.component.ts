import { Component } from "@angular/core";
import { IonCard } from "@ionic/angular/ion-card";
import { IonCardContent } from "@ionic/angular/ion-card-content";
import { IonCardHeader } from "@ionic/angular/ion-card-header";
import { IonCardTitle } from "@ionic/angular/ion-card-title";
import { IonIcon } from "@ionic/angular/ion-icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import { informationCircleOutline, checkmarkOutline } from "ionicons/icons";

@Component({
  selector: "app-deposit-policy",
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonIcon, TranslocoPipe],
  template: `
    <ion-card class="kal-card policy-box">
      <ion-card-header class="policy-header">
        <ion-icon name="information-circle-outline" class="policy-icon" aria-hidden="true"></ion-icon>
        <ion-card-title class="kal-serif">{{ "policy.title" | transloco }}</ion-card-title>
      </ion-card-header>
      <ion-card-content class="policy-content">
        <ul class="policy-list">
          <li>
            <ion-icon name="checkmark-outline" aria-hidden="true"></ion-icon>
            <span>{{ "policy.over48" | transloco }} <strong>{{ "policy.over48Strong" | transloco }}</strong></span>
          </li>
          <li>
            <ion-icon name="checkmark-outline" aria-hidden="true"></ion-icon>
            <span>{{ "policy.between" | transloco }} <strong>{{ "policy.betweenStrong" | transloco }}</strong></span>
          </li>
          <li>
            <ion-icon name="checkmark-outline" aria-hidden="true"></ion-icon>
            <span>{{ "policy.under24" | transloco }} <strong>{{ "policy.under24Strong" | transloco }}</strong></span>
          </li>
        </ul>
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    .policy-box {
      background: var(--kal-surface-subtle);
      border: 1px dashed var(--ion-border-color);
      margin: 14px 0;
    }
    .policy-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-bottom: 8px;
    }
    .policy-icon {
      font-size: 20px;
      color: var(--kal-sage-text);
      flex-shrink: 0;
    }
    .policy-box ion-card-title {
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--ion-text-color);
    }
    .policy-content {
      padding-top: 0;
    }
    .policy-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .policy-list li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 0.8125rem;
      line-height: 1.45;
      color: var(--kal-text-muted);
    }
    .policy-list li ion-icon {
      font-size: 14px;
      color: var(--kal-sage-text);
      margin-top: 2px;
      flex-shrink: 0;
    }
    .policy-list li strong {
      color: var(--ion-text-color);
    }
  `,
})
export class DepositPolicyComponent {
  constructor() {
    addIcons({ informationCircleOutline, checkmarkOutline });
  }
}
