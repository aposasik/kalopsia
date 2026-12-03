import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ColorLabComponent } from '../color-lab/color-lab.component';
import { ClientCard, OwnerGateway } from '../../../core/data/owner-gateway';

@Component({
  selector: 'app-client-detail',
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    ColorLabComponent,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/owner" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>{{ card()?.name ?? 'Καρτέλα πελάτη' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @if (card(); as client) {
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>{{ client.phone }}</ion-card-subtitle>
            <ion-card-title>{{ client.name }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            @if (client.allergies) {
              <p><strong>Αλλεργίες:</strong> {{ client.allergies }}</p>
            }
            @if (client.notes) {
              <p>{{ client.notes }}</p>
            }
          </ion-card-content>
        </ion-card>

        <ion-list>
          @for (appointment of client.appointments; track appointment.id) {
            <ion-item>
              {{ appointment.start | date: 'd/M HH:mm' }} · {{ appointment.serviceName }}
            </ion-item>
          } @empty {
            <ion-item>Δεν υπάρχουν ραντεβού.</ion-item>
          }
        </ion-list>
        <app-color-lab [clientId]="client.id" />
      }
    </ion-content>
  `,
})
export class ClientDetailPage {
  private readonly owner = inject(OwnerGateway);
  readonly id = input.required<string>(); // από /owner/clients/:id
  readonly card = signal<ClientCard | null>(null);

  constructor() {
    effect(() => void this.owner.client(this.id()).then((card) => this.card.set(card)));
  }
}
