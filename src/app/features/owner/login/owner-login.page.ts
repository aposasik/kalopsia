import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AuthGateway } from '../../../core/data/auth-gateway';

/** Σύνδεση ιδιοκτήτη σε δύο βήματα: email → κωδικός 6 ψηφίων που έρχεται στο email. */
@Component({
  selector: 'app-owner-login',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>Σύνδεση ιδιοκτήτη</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list>
        <ion-item>
          <ion-input
            label="Email"
            labelPlacement="stacked"
            type="email"
            autocomplete="email"
            [value]="email()"
            (ionInput)="email.set($event.detail.value ?? '')"
            [disabled]="stage() === 'code'"
          ></ion-input>
        </ion-item>
        @if (stage() === 'code') {
          <ion-item>
            <ion-input
              label="Κωδικός από το email"
              labelPlacement="stacked"
              inputmode="numeric"
              autocomplete="one-time-code"
              [maxlength]="6"
              [value]="code()"
              (ionInput)="code.set($event.detail.value ?? '')"
            ></ion-input>
          </ion-item>
        }
      </ion-list>
      @if (problem(); as message) {
        <p class="problem" role="alert">{{ message }}</p>
      }
      @if (stage() === 'email') {
        <ion-button expand="block" [disabled]="!email().includes('@')" (click)="send()"
          >Στείλε κωδικό</ion-button
        >
      } @else {
        <ion-button expand="block" [disabled]="code().length !== 6" (click)="verify()"
          >Σύνδεση</ion-button
        >
      }
    </ion-content>
  `,
  styles: `
    .problem {
      color: var(--ion-color-danger);
    }
  `,
})
export class OwnerLoginPage {
  private readonly auth = inject(AuthGateway);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly code = signal('');
  readonly stage = signal<'email' | 'code'>('email');
  readonly problem = signal<string | null>(null);

  async send(): Promise<void> {
    this.problem.set(null);
    if (await this.auth.sendCode(this.email().trim())) {
      this.stage.set('code');
    } else {
      this.problem.set('Αυτό το email δεν είναι λογαριασμός του μαγαζιού.');
    }
  }

  async verify(): Promise<void> {
    this.problem.set(null);
    if (await this.auth.verifyCode(this.email().trim(), this.code().trim())) {
      void this.router.navigateByUrl('/owner');
    } else {
      this.problem.set('Λάθος ή ληγμένος κωδικός.');
    }
  }
}
