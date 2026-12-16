import { Component, inject, OnInit } from "@angular/core";
import { AlertController } from "@ionic/angular/alert-controller";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonList } from "@ionic/angular/ion-list";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { RouterLink } from "@angular/router";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import { personOutline, callOutline, mailOutline, logOutOutline, trashOutline, calendarOutline, giftOutline } from "ionicons/icons";

import { AccountStages, ClientAccountStore } from "../account/client-account.store";
import { ClientSignInComponent } from "../account/client-sign-in.component";

@Component({
  selector: "app-profile",
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonCard,
    TranslocoPipe,
    ClientSignInComponent,
  ],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title>{{ "tabs.profile" | transloco }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-fade-up">
        @switch (account.stage()) {
          @case (AccountStages.LOADING) {}
          @case (AccountStages.READY) {
            @if (account.profile(); as profile) {
              <div class="profile-layout">
              <div class="id-card">
                <div class="id-cover"><img src="assets/img/empty-chair.jpg" alt="" /></div>
                <div class="profile-header">
                  <div class="avatar-circle" aria-hidden="true">
                    {{ profile.name.slice(0, 1) }}
                  </div>
                  <h1 class="kal-serif">{{ profile.name }}</h1>
                  <span class="kal-eyebrow">Πελάτης Kalopsia</span>
                </div>
                <div class="id-links">
                  <a routerLink="/appointments"><ion-icon name="calendar-outline"></ion-icon>{{ "tabs.appointments" | transloco }}</a>
                  <a routerLink="/perks"><ion-icon name="gift-outline"></ion-icon>{{ "tabs.perks" | transloco }}</a>
                </div>
              </div>

              <div class="profile-main">
              <ion-list class="kal-list-inset" lines="none">
                <ion-item class="profile-info-item">
                  <ion-icon slot="start" name="person-outline" class="info-icon"></ion-icon>
                  <ion-label>
                    <p class="field-lbl">{{ "booking.name" | transloco }}</p>
                    <h3 class="field-val">{{ profile.name }}</h3>
                  </ion-label>
                </ion-item>
                
                <ion-item class="profile-info-item">
                  <ion-icon slot="start" name="call-outline" class="info-icon"></ion-icon>
                  <ion-label>
                    <p class="field-lbl">{{ "booking.phone" | transloco }}</p>
                    <h3 class="field-val kal-num">{{ profile.phone }}</h3>
                  </ion-label>
                </ion-item>
                
                <ion-item class="profile-info-item">
                  <ion-icon slot="start" name="mail-outline" class="info-icon"></ion-icon>
                  <ion-label>
                    <p class="field-lbl">Email</p>
                    <h3 class="field-val">{{ account.email() }}</h3>
                  </ion-label>
                </ion-item>
              </ion-list>

              <div class="profile-actions">
                <ion-button class="kal-btn-outline" expand="block" (click)="account.signOut()">
                  <ion-icon slot="start" name="log-out-outline"></ion-icon>
                  {{ "profile.signOut" | transloco }}
                </ion-button>
                
                <ion-button class="delete-btn" expand="block" fill="clear" color="danger" (click)="askDelete()">
                  <ion-icon slot="start" name="trash-outline"></ion-icon>
                  {{ "profile.deleteData" | transloco }}
                </ion-button>
              </div>
              </div>
              </div>
            }
          }
          @default {
            <app-client-sign-in image="assets/img/empty-chair.jpg" heading="account.heroProfile" [points]="['account.pointDetails', 'account.pointBirthday', 'account.pointDelete']"></app-client-sign-in>
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .profile-layout {
      display: grid;
      gap: 20px;
      margin-top: 12px;
    }
    .id-card {
      overflow: hidden;
      border-radius: var(--kal-radius-lg, 16px);
      border: 1px solid var(--ion-border-color);
      background: var(--kal-surface-card);
      padding-bottom: 16px;
    }
    .id-cover {
      height: 110px;
      overflow: hidden;
    }
    .id-cover img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.7;
    }
    .id-card .profile-header {
      margin-top: -36px;
      position: relative;
    }
    .id-card .avatar-circle {
      border: 3px solid var(--kal-surface-card);
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
    }
    .id-links {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 0 16px;
    }
    .id-links a {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px;
      border-radius: 12px;
      border: 1px solid var(--ion-border-color);
      color: var(--ion-text-color);
      text-decoration: none;
      font-size: 0.88rem;
      font-weight: 600;
    }
    .id-links ion-icon {
      color: var(--ion-color-primary);
    }
    @media (min-width: 992px) {
      .profile-layout {
        grid-template-columns: 320px minmax(0, 1fr);
        align-items: start;
        gap: 28px;
        margin-top: 24px;
      }
      .id-card {
        position: sticky;
        top: 16px;
      }
    }
    .profile-header {
      text-align: center;
      margin-bottom: 24px;
      padding-top: 10px;
    }
    .avatar-circle {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--kal-surface-sage-tint);
      color: var(--kal-sage-text);
      font-family: var(--kal-font-serif);
      font-size: 1.75rem;
      font-weight: 500;
      display: grid;
      place-items: center;
      margin: 0 auto 12px;
    }
    .profile-header h1 {
      font-size: 1.5rem;
      font-weight: 500;
      margin: 0 0 2px;
    }
    .profile-info-item {
      --min-height: 64px;
    }
    .info-icon {
      color: var(--kal-sage-text);
      font-size: 18px;
      margin-inline-end: 8px;
    }
    .field-lbl {
      font-size: 0.75rem;
      color: var(--kal-text-muted);
      margin: 0 0 2px;
    }
    .field-val {
      font-size: 0.9375rem;
      font-weight: 600;
      margin: 0;
      color: var(--ion-text-color);
    }
    .profile-actions {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .delete-btn {
      --color: var(--ion-color-danger);
      font-weight: 600;
      font-size: 0.85rem;
    }
  `,
})
export class ProfilePage implements OnInit {
  public readonly account = inject(ClientAccountStore);
  private readonly alerts = inject(AlertController);
  private readonly transloco = inject(TranslocoService);

  public readonly AccountStages = AccountStages;

  constructor() {
    addIcons({ personOutline, callOutline, mailOutline, logOutOutline, trashOutline, calendarOutline, giftOutline });
  }

  public ngOnInit(): void {
    void this.account.refresh();
  }

  public async askDelete(): Promise<void> {
    const alert = await this.alerts.create({
      header: this.transloco.translate("profile.deleteTitle"),
      message: this.transloco.translate("profile.deleteWarning"),
      buttons: [
        { text: this.transloco.translate("appointments.keep"), role: "cancel" },
        {
          text: this.transloco.translate("profile.deleteConfirm"),
          role: "destructive",
          handler: () => {
            void this.account.deleteMyData();
          },
        },
      ],
    });
    await alert.present();
  }
}
