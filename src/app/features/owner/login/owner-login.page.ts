import { Component, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonInput } from "@ionic/angular/ion-input";
import { IonItem } from "@ionic/angular/ion-item";
import { IonList } from "@ionic/angular/ion-list";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { addIcons } from "ionicons";
import { lockClosedOutline, mailOutline, shieldCheckmarkOutline } from "ionicons/icons";

import { AuthGateway } from "../../../core/data/auth-gateway";

export enum LoginStages {
  EMAIL = "email",
  CODE = "code",
}

const CODE_LENGTH = 6;

@Component({
  selector: "app-owner-login",
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton, IonIcon, IonCard],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-title>Σύνδεση Ιδιοκτήτη</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-container--owner kal-fade-up login-container">
        <div class="login-split">
        <div class="login-visual">
          <img src="assets/img/salon-inside.jpg" alt="" />
          <div class="login-visual-copy">
            <span class="kal-eyebrow">Kalopsia · Ερμούπολη</span>
            <h2 class="kal-serif">Το studio σου, από το κινητό</h2>
          </div>
        </div>
        <ion-card class="kal-card owner-login-card">
          <div class="login-brand-header">
            <div class="owner-badge-icon" aria-hidden="true">
              <ion-icon name="shield-checkmark-outline"></ion-icon>
            </div>
            <h1 class="kal-serif">Kalopsia Workspace</h1>
            <span class="kal-eyebrow">Περιβάλλον Διαχείρισης</span>
          </div>

          <p class="login-intro">
            @if (stage() === LoginStages.EMAIL) {
              Εισάγετε το email διαχειριστή για να λάβετε τον 6ψήφιο κωδικό πρόσβασης.
            } @else {
              Στείλαμε 6ψήφιο κωδικό στο <strong>{{ email() }}</strong>.
            }
          </p>

          <ion-list class="kal-list-inset form-list" lines="none">
            <ion-item class="login-form-item">
              <ion-icon slot="start" name="mail-outline" class="field-icon"></ion-icon>
              <ion-input
                class="kal-input"
                label="Email"
                labelPlacement="floating"
                type="email"
                autocomplete="email"
                placeholder="owner@kalopsia.gr"
                [value]="email()"
                (ionInput)="email.set($event.detail.value ?? '')"
                [disabled]="stage() === LoginStages.CODE"
              ></ion-input>
            </ion-item>
            
            @if (stage() === LoginStages.CODE) {
              <ion-item class="login-form-item code-field">
                <ion-icon slot="start" name="lock-closed-outline" class="field-icon"></ion-icon>
                <ion-input
                  class="kal-input kal-num"
                  label="6ψήφιος κωδικός"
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

          @if (problem(); as message) {
            <div class="kal-banner kal-banner--danger error-msg" role="alert">
              <span>{{ message }}</span>
            </div>
          }

          <div class="action-wrap">
            @if (stage() === LoginStages.EMAIL) {
              <ion-button class="kal-btn-primary full-width" expand="block" [disabled]="!email().includes('@')" (click)="send()">
                Στείλε κωδικό πρόσβασης
              </ion-button>
            } @else {
              <ion-button class="kal-btn-primary full-width" expand="block" [disabled]="code().length !== CODE_LENGTH" (click)="verify()">
                Επιβεβαίωση &amp; Σύνδεση
              </ion-button>
              <ion-button class="kal-btn-outline change-email-btn" fill="clear" expand="block" (click)="stage.set(LoginStages.EMAIL)">
                Αλλαγή email
              </ion-button>
            }
          </div>
        </ion-card>
        </div>
      </div>
    </ion-content>
  `,
  styles: `
    .login-split {
      display: grid;
      gap: 12px;
      margin-top: 12px;
    }
    .login-visual {
      position: relative;
      min-height: 26vh;
      border-radius: var(--kal-radius-lg, 16px);
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      padding: 20px;
      border: 1px solid var(--ion-border-color);
    }
    .login-visual img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .login-visual::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(20, 21, 19, 0.15), rgba(20, 21, 19, 0.92));
    }
    .login-visual-copy {
      position: relative;
      z-index: 1;
      color: #efe9e4;
    }
    .login-visual-copy h2 {
      margin: 4px 0 0;
      font-size: clamp(1.3rem, 2.4vw, 2rem);
    }
    @media (min-width: 992px) {
      .login-split {
        grid-template-columns: 1.15fr 1fr;
        min-height: 520px;
        gap: 24px;
        margin-top: 24px;
      }
      .login-split .owner-login-card {
        margin: 0;
        max-width: none;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 40px;
      }
    }
    .login-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: calc(100vh - 120px);
    }
    .owner-login-card {
      padding: 28px 20px;
    }
    .login-brand-header {
      text-align: center;
      margin-bottom: 20px;
    }
    .owner-badge-icon {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
      display: grid;
      place-items: center;
      margin: 0 auto 12px;
      font-size: 24px;
    }
    .login-brand-header h1 {
      font-size: 1.625rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    .login-intro {
      font-size: 0.85rem;
      color: var(--kal-text-muted);
      line-height: 1.45;
      text-align: center;
      margin: 0 0 20px;
    }
    .form-list {
      margin-bottom: 16px !important;
    }
    .login-form-item {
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
    .error-msg {
      margin-bottom: 16px;
    }
    .action-wrap {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .full-width {
      width: 100%;
    }
    .change-email-btn {
      --color: var(--kal-sage-text);
      font-size: 0.85rem;
      font-weight: 600;
    }
  `,
})
export class OwnerLoginPage {
  private readonly auth = inject(AuthGateway);
  private readonly router = inject(Router);

  public readonly LoginStages = LoginStages;
  public readonly CODE_LENGTH = CODE_LENGTH;
  public readonly email = signal("");
  public readonly code = signal("");
  public readonly stage = signal<LoginStages>(LoginStages.EMAIL);
  public readonly problem = signal<string | null>(null);

  constructor() {
    addIcons({ lockClosedOutline, mailOutline, shieldCheckmarkOutline });
  }

  public async send(): Promise<void> {
    this.problem.set(null);
    if (await this.auth.sendCode(this.email().trim())) {
      this.stage.set(LoginStages.CODE);
    }
    else {
      this.problem.set("Αυτό το email δεν είναι λογαριασμός του μαγαζιού.");
    }
  }

  public async verify(): Promise<void> {
    this.problem.set(null);
    if (await this.auth.verifyCode(this.email().trim(), this.code().trim())) {
      void this.router.navigateByUrl("/owner");
    }
    else {
      this.problem.set("Λάθος ή ληγμένος κωδικός.");
    }
  }
}
