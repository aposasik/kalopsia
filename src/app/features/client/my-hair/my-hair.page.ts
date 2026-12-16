import { Component, inject, OnInit } from "@angular/core";
import { IonCard } from "@ionic/angular/ion-card";
import { IonCardHeader } from "@ionic/angular/ion-card-header";
import { IonCardSubtitle } from "@ionic/angular/ion-card-subtitle";
import { IonCol } from "@ionic/angular/ion-col";
import { IonContent } from "@ionic/angular/ion-content";
import { IonGrid } from "@ionic/angular/ion-grid";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonRow } from "@ionic/angular/ion-row";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { TranslocoPipe } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import { imageOutline, cutOutline, sparklesOutline, leafOutline } from "ionicons/icons";

import { AccountStages, ClientAccountStore } from "../account/client-account.store";
import { ClientSignInComponent } from "../account/client-sign-in.component";
import { SalonDatePipe } from "../../../core/salon/salon-date.pipe";

@Component({
  selector: "app-my-hair",
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonIcon,
    SalonDatePipe,
    TranslocoPipe,
    ClientSignInComponent,
  ],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title>{{ "tabs.myHair" | transloco }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-fade-up">
        @switch (account.stage()) {
          @case (AccountStages.LOADING) {}
          @case (AccountStages.READY) {
            <div class="kal-page-hero">
              <img src="assets/img/cat-color.jpg" alt="" />
              <div class="inner">
                <span class="kal-eyebrow">{{ "myHair.eyebrow" | transloco }}</span>
                <h1 class="kal-serif">{{ "myHair.heading" | transloco }}</h1>
                <p>{{ "myHair.description" | transloco }}</p>
              </div>
            </div>

            @if (account.careTip()) {
              <div class="care-card">
                <ion-icon name="leaf-outline" aria-hidden="true"></ion-icon>
                <div>
                  <strong>{{ "myHair.careTitle" | transloco }}</strong>
                  <p>{{ account.careTip() }}</p>
                </div>
              </div>
            }

            @if (account.photos().length === 0) {
              <div class="empty-state">
                <img class="empty-img" src="assets/img/myhair.jpg" alt="" loading="lazy" />
                <h3 class="kal-serif">{{ "myHair.noPhotos" | transloco }}</h3>
                <p>{{ "myHair.empty" | transloco }}</p>
              </div>
            } @else {
              <ion-grid class="photo-grid">
                <ion-row>
                  @for (photo of account.photos(); track photo.id) {
                    <ion-col size="6" size-md="4" size-lg="3">
                      <ion-card class="kal-card photo-card">
                        <div class="photo-wrap">
                          @if (photo.url) {
                            <img [src]="photo.url" [alt]="'myHair.' + photo.kind | transloco" loading="lazy" />
                          } @else {
                            <div class="placeholder">
                              <ion-icon name="image-outline" aria-hidden="true"></ion-icon>
                            </div>
                          }
                          <span class="photo-badge">
                            {{ "myHair." + photo.kind | transloco }}
                          </span>
                        </div>
                        <ion-card-header class="photo-footer">
                          <ion-card-subtitle class="photo-date kal-num">
                            {{ photo.createdAt | salonDate: "d MMMM yyyy" }}
                          </ion-card-subtitle>
                        </ion-card-header>
                      </ion-card>
                    </ion-col>
                  }
                </ion-row>
              </ion-grid>
            }
          }
          @default {
            <app-client-sign-in image="assets/img/cat-color.jpg" heading="account.heroMyHair" [points]="['account.pointPhotos', 'account.pointRecipe', 'account.pointTips']"></app-client-sign-in>
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .care-card {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      margin: 0 0 18px;
      padding: 14px 16px;
      border-radius: var(--kal-radius-md);
      background: var(--kal-surface-sage-tint);
      border: 1px solid rgba(var(--ion-color-primary-rgb), 0.3);
    }
    .care-card ion-icon {
      font-size: 22px;
      color: var(--ion-color-primary);
      flex-shrink: 0;
      margin-top: 2px;
    }
    .care-card strong {
      display: block;
      margin-bottom: 4px;
    }
    .care-card p {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.5;
      color: var(--kal-text-muted);
    }
    .journey-header {
      margin-bottom: 20px;
    }
    .journey-header h1 {
      font-size: 1.625rem;
      font-weight: 500;
      margin: 2px 0 4px;
    }
    .journey-desc {
      font-size: 0.85rem;
      color: var(--kal-text-muted);
      margin: 0;
      line-height: 1.45;
    }
    .photo-grid {
      padding: 0;
    }
    .photo-card {
      margin-bottom: 12px;
    }
    .photo-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 3 / 4;
      background: var(--kal-surface-subtle);
      overflow: hidden;
    }
    .photo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .placeholder {
      display: grid;
      place-items: center;
      width: 100%;
      height: 100%;
      font-size: 2rem;
      color: var(--kal-text-muted);
    }
    .photo-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      font-size: 0.6875rem;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: var(--kal-radius-pill);
      background: rgba(20, 21, 19, 0.78);
      color: #efe9e4;
      backdrop-filter: blur(4px);
    }
    .photo-footer {
      padding: 10px 12px;
    }
    .photo-date {
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--kal-text-muted);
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
      padding: 48px 24px;
      background: var(--kal-surface-card);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
    }
    .empty-icon {
      font-size: 36px;
      color: var(--kal-sage-text);
      margin-bottom: 12px;
    }
    .empty-state h3 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 6px;
    }
    .empty-state p {
      font-size: 0.85rem;
      color: var(--kal-text-muted);
      margin: 0;
      line-height: 1.45;
    }
  `,
})
export class MyHairPage implements OnInit {
  public readonly account = inject(ClientAccountStore);

  public readonly AccountStages = AccountStages;

  constructor() {
    addIcons({ imageOutline, cutOutline, sparklesOutline, leafOutline });
  }

  public ngOnInit(): void {
    void this.account.refresh();
  }
}
