import { Component, inject, input, signal } from "@angular/core";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonInput } from "@ionic/angular/ion-input";
import { IonItem } from "@ionic/angular/ion-item";
import { IonList } from "@ionic/angular/ion-list";
import { IonNote } from "@ionic/angular/ion-note";
import { TranslocoPipe } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import { lockClosedOutline, mailOutline, personOutline, callOutline } from "ionicons/icons";

import { LinkFailureReasons } from "../../../core/data/client-gateway";
import { AccountStages, ClientAccountStore } from "./client-account.store";

export enum SignInSteps {
  EMAIL = "email",
  CODE = "code",
}

const CODE_LENGTH = 6;
const MIN_PHONE_DIGITS = 10;

@Component({
  selector: "app-client-sign-in",
  imports: [IonList, IonItem, IonInput, IonButton, IonNote, IonIcon, IonCard, TranslocoPipe],
  template: `
    <div class="auth-split">
    <div class="auth-visual">
      <img [src]="image()" alt="" />
      <div class="auth-copy">
        <span class="kal-eyebrow">Kalopsia · Ερμούπολη</span>
        <h1 class="kal-serif">{{ heading() | transloco }}</h1>
        <ul>
          @for (point of points(); track point) {
            <li>{{ point | transloco }}</li>
          }
        </ul>
      </div>
    </div>
    <ion-card class="kal-card sign-in-box">
      <div class="box-header">
        <div class="brand-monogram">K</div>
        <h2 class="kal-serif">{{ account.stage() === AccountStages.NEEDS_PROFILE ? 'Ολοκλήρωση Προφίλ' : 'Σύνδεση' }}</h2>
        <span class="kal-eyebrow">Kalopsia Ermoupoli</span>
      </div>

      @if (account.stage() === AccountStages.NEEDS_PROFILE) {
        <p class="intro-text">{{ "account.profileIntro" | transloco }}</p>
        <ion-list class="kal-list-inset" lines="none">
          <ion-item class="input-item">
            <ion-icon slot="start" name="person-outline" class="field-icon"></ion-icon>
            <ion-input
              class="kal-input"
              [label]="'booking.name' | transloco"
              labelPlacement="floating"
              autocomplete="name"
              [value]="name()"
              (ionInput)="name.set($event.detail.value ?? '')"
            ></ion-input>
          </ion-item>
          <ion-item class="input-item">
            <ion-icon slot="start" name="call-outline" class="field-icon"></ion-icon>
            <ion-input
              class="kal-input"
              [label]="'booking.phone' | transloco"
              labelPlacement="floating"
              type="tel"
              autocomplete="tel"
              [value]="phone()"
              (ionInput)="phone.set($event.detail.value ?? '')"
            ></ion-input>
          </ion-item>
        </ion-list>
        <ion-button class="kal-btn-primary" expand="block" [disabled]="!isProfileValid()" (click)="saveProfile()">
          {{ "account.save" | transloco }}
        </ion-button>
      } @else {
        <p class="intro-text">{{ "account.intro" | transloco }}</p>
        <ion-list class="kal-list-inset" lines="none">
          <ion-item class="input-item">
            <ion-icon slot="start" name="mail-outline" class="field-icon"></ion-icon>
            <ion-input
              class="kal-input"
              label="Email"
              labelPlacement="floating"
              type="email"
              autocomplete="email"
              placeholder="name@example.com"
              [value]="email()"
              (ionInput)="email.set($event.detail.value ?? '')"
              [disabled]="step() === SignInSteps.CODE"
            ></ion-input>
          </ion-item>
          @if (step() === SignInSteps.CODE) {
            <ion-item class="input-item code-item">
              <ion-icon slot="start" name="lock-closed-outline" class="field-icon"></ion-icon>
              <ion-input
                class="kal-input kal-num"
                [label]="'account.code' | transloco"
                labelPlacement="floating"
                inputmode="numeric"
                autocomplete="one-time-code"
                placeholder="000000"
                [maxlength]="CODE_LENGTH"
                [value]="code()"
                (ionInput)="code.set($event.detail.value ?? '')"
              ></ion-input>
            </ion-item>
          }
        </ion-list>

        @if (step() === SignInSteps.EMAIL) {
          <ion-button class="kal-btn-primary" expand="block" [disabled]="!email().includes('@')" (click)="send()">
            {{ "account.sendCode" | transloco }}
          </ion-button>
        } @else {
          <ion-button class="kal-btn-primary" expand="block" [disabled]="code().length !== CODE_LENGTH" (click)="verify()">
            {{ "account.signIn" | transloco }}
          </ion-button>
          <ion-button class="kal-btn-outline change-email-btn" expand="block" fill="clear" (click)="step.set(SignInSteps.EMAIL)">
            {{ "account.otherEmail" | transloco }}
          </ion-button>
        }
      }

      @if (problem(); as problemKey) {
        <div class="kal-banner kal-banner--danger error-banner" role="alert">
          <ion-note color="danger">{{ problemKey | transloco }}</ion-note>
        </div>
      }
    </ion-card>
    </div>
  `,
  styles: `
    .auth-split {
      display: grid;
      gap: 12px;
      margin: 12px 0 24px;
    }
    .auth-visual {
      position: relative;
      min-height: 170px;
      border-radius: var(--kal-radius-lg, 16px);
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      padding: 20px;
      border: 1px solid var(--ion-border-color);
    }
    .auth-visual img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .auth-visual::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(20, 21, 19, 0.1), rgba(20, 21, 19, 0.92));
    }
    .auth-copy {
      position: relative;
      z-index: 1;
      color: #efe9e4;
    }
    .auth-copy h1 {
      font-size: clamp(1.4rem, 2.6vw, 2.1rem);
      margin: 4px 0 8px;
    }
    .auth-copy ul {
      display: none;
      margin: 0;
      padding-left: 18px;
      font-size: 0.92rem;
      line-height: 1.6;
      color: rgba(239, 233, 228, 0.82);
    }
    @media (min-width: 992px) {
      .auth-split {
        grid-template-columns: 1.15fr 1fr;
        min-height: 480px;
        gap: 24px;
        margin-top: 24px;
      }
      .auth-visual {
        padding: 32px;
      }
      .auth-copy ul {
        display: block;
      }
      .auth-split .sign-in-box {
        margin: 0;
        max-width: none;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 40px;
      }
    }
    .sign-in-box {
      max-width: 480px;
      margin-left: auto;
      margin-right: auto;
    }
    .sign-in-box {
      padding: 24px 20px;
      margin: 16px 0;
      text-align: center;
    }
    .brand-monogram {
      width: 50px;
      height: 50px;
      margin: 0 auto 12px;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
      font-family: var(--kal-font-serif);
      font-size: 1.5rem;
      display: grid;
      place-items: center;
    }
    .box-header h2 {
      font-size: 1.5rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    .intro-text {
      font-size: 0.875rem;
      color: var(--kal-text-muted);
      margin: 12px 0 20px;
      line-height: 1.45;
    }
    .input-item ion-input.kal-input {
      --background: transparent;
      margin-bottom: 0;
    }
    .input-item {
      --background: var(--kal-surface-subtle);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-sm);
      margin-bottom: 12px;
      --min-height: 54px;
    }
    .field-icon {
      color: var(--kal-sage-text);
      font-size: 18px;
      margin-inline-end: 8px;
    }
    .change-email-btn {
      margin-top: 8px;
      --color: var(--kal-sage-text);
    }
    .error-banner {
      margin-top: 16px;
      text-align: left;
    }
  `,
})
export class ClientSignInComponent {
  public readonly account = inject(ClientAccountStore);
  /** Η φωτογραφία δίπλα στη φόρμα (κάθε οθόνη δίνει δική της). */
  public readonly image = input("assets/img/salon-hero.jpg");
  /** Κλειδί μετάφρασης για τον τίτλο πάνω στη φωτογραφία. */
  public readonly heading = input("account.heroDefault");
  /** Κλειδιά μετάφρασης: τι κερδίζει ο πελάτης αν συνδεθεί (φαίνονται στον υπολογιστή). */
  public readonly points = input<string[]>([]);

  public readonly AccountStages = AccountStages;
  public readonly SignInSteps = SignInSteps;
  public readonly CODE_LENGTH = CODE_LENGTH;

  public readonly step = signal<SignInSteps>(SignInSteps.EMAIL);
  public readonly email = signal("");
  public readonly code = signal("");
  public readonly name = signal("");
  public readonly phone = signal("");
  public readonly problem = signal<string | null>(null);

  constructor() {
    addIcons({ lockClosedOutline, mailOutline, personOutline, callOutline });
  }

  public isProfileValid(): boolean {
    return this.name().trim().length >= 2 && this.phone().replace(/\D/g, "").length >= MIN_PHONE_DIGITS;
  }

  public async send(): Promise<void> {
    this.problem.set(null);
    if (await this.account.sendCode(this.email())) {
      this.code.set("");
      this.step.set(SignInSteps.CODE);
    }
    else {
      this.problem.set("account.sendFailed");
    }
  }

  public async verify(): Promise<void> {
    this.problem.set(null);
    if (!(await this.account.verifyCode(this.email(), this.code()))) {
      this.problem.set("account.wrongCode");
    }
  }

  public async saveProfile(): Promise<void> {
    this.problem.set(null);
    const result = await this.account.saveProfile(this.name(), this.phone());
    if (!result.ok) {
      this.problem.set(result.reason === LinkFailureReasons.PHONE_TAKEN ? "account.phoneTaken" : "account.saveFailed");
    }
  }
}
