import { Component } from "@angular/core";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { TranslocoPipe } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import { cutOutline, giftOutline, peopleOutline, sparklesOutline } from "ionicons/icons";

const PERK_KEYS = ["perks.items.tenth", "perks.items.birthday", "perks.items.friend"];
/** Ένα εικονίδιο ανά προνόμιο (όχι το ίδιο δώρο τρεις φορές). */
const PERK_ICONS: Record<string, string> = {
  "perks.items.tenth": "cut-outline",
  "perks.items.birthday": "gift-outline",
  "perks.items.friend": "people-outline",
};

@Component({
  selector: "app-perks",
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonIcon, IonCard, TranslocoPipe],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title>{{ "tabs.perks" | transloco }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-fade-up">
        <div class="perks-header">
          <span class="kal-eyebrow">Προνομιακή φροντίδα</span>
          <h1 class="kal-serif">Τα προνόμιά σου</h1>
          <p class="perks-desc">{{ "perks.intro" | transloco }}</p>
        </div>

        <ion-card class="kal-card loyalty-card">
          <img class="loyalty-bg" src="assets/img/salon-inside.jpg" alt="" />
          <div class="loyalty-content">
            <div>
              <span class="kal-eyebrow">Kalopsia Loyalty</span>
              <h3 class="kal-serif">{{ "perks.loyaltyTitle" | transloco }}</h3>
              <p>{{ "perks.loyaltyText" | transloco }}</p>
            </div>
            <div class="stamps" [attr.aria-label]="'perks.loyaltyTitle' | transloco">
              @for (stamp of stamps; track stamp) {
                <span [class.gift]="stamp === stamps.length">
                  @if (stamp === stamps.length) {
                    <ion-icon name="gift-outline"></ion-icon>
                  } @else {
                    {{ stamp }}
                  }
                </span>
              }
            </div>
          </div>
        </ion-card>

        <div class="perks-grid">
          @for (perkKey of perkKeys; track perkKey) {
            <ion-card class="kal-card perk-card">
              <div class="perk-icon-box" aria-hidden="true">
                <ion-icon [name]="perkIcons[perkKey]"></ion-icon>
              </div>
              <p>{{ perkKey | transloco }}</p>
            </ion-card>
          }
        </div>
      </div>
    </ion-content>
  `,
  styles: `
    .loyalty-card {
      position: relative;
      overflow: hidden;
      margin: 0 0 16px;
      padding: 22px;
      border: 1px solid rgba(var(--ion-color-primary-rgb), 0.35);
      text-align: left;
    }
    .loyalty-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.16;
    }
    .loyalty-content {
      position: relative;
      z-index: 1;
      display: grid;
      gap: 16px;
    }
    .loyalty-content h3 {
      margin: 4px 0 6px;
      font-size: 1.4rem;
    }
    .loyalty-content p {
      margin: 0;
      color: var(--kal-text-muted);
      font-size: 0.9rem;
    }
    .stamps {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      max-width: 290px;
    }
    .stamps span {
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px dashed rgba(var(--ion-color-primary-rgb), 0.5);
      display: grid;
      place-items: center;
      font-size: 0.75rem;
      color: var(--kal-text-muted);
    }
    .stamps span.gift {
      background: var(--ion-color-primary);
      border-style: solid;
      color: var(--ion-color-primary-contrast);
      font-size: 1.1rem;
    }
    .perks-grid {
      display: grid;
      gap: 12px;
    }
    .perk-card {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px;
    }
    .perk-card p {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.45;
    }
    @media (min-width: 992px) {
      .loyalty-content {
        grid-template-columns: 1fr auto;
        align-items: center;
      }
      .loyalty-card {
        padding: 32px;
      }
      .perks-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
      }
      .perk-card {
        flex-direction: column;
        align-items: flex-start;
        min-height: 150px;
      }
    }
    .perks-header {
      margin-bottom: 20px;
    }
    .perks-header h1 {
      font-size: 1.625rem;
      font-weight: 500;
      margin: 2px 0 4px;
    }
    .perks-desc {
      font-size: 0.85rem;
      color: var(--kal-text-muted);
      margin: 0;
      line-height: 1.45;
    }
    .perk-icon-box {
      width: 40px;
      height: 40px;
      flex-shrink: 0;
      border-radius: 12px;
      background: rgba(var(--ion-color-primary-rgb), 0.12);
      color: var(--ion-color-primary);
      display: grid;
      place-items: center;
    }
    .perk-icon-box ion-icon {
      font-size: 18px;
    }
  `,
})
export class PerksPage {
  public readonly perkKeys = PERK_KEYS;
  public readonly perkIcons = PERK_ICONS;
  /** 10 θέσεις: η 10η είναι το δώρο. */
  public readonly stamps = Array.from({ length: 10 }, (_, index) => index + 1);

  constructor() {
    addIcons({ cutOutline, giftOutline, peopleOutline, sparklesOutline });
  }
}
