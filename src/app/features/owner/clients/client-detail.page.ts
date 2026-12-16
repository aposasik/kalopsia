import { DatePipe } from "@angular/common";
import { Component, effect, inject, input, signal } from "@angular/core";
import { IonBackButton } from "@ionic/angular/ion-back-button";
import { IonBadge } from "@ionic/angular/ion-badge";
import { IonButton } from "@ionic/angular/ion-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonCard } from "@ionic/angular/ion-card";
import { IonCardContent } from "@ionic/angular/ion-card-content";
import { IonCardHeader } from "@ionic/angular/ion-card-header";
import { IonCardTitle } from "@ionic/angular/ion-card-title";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonInput } from "@ionic/angular/ion-input";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonList } from "@ionic/angular/ion-list";
import { IonTextarea } from "@ionic/angular/ion-textarea";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { addIcons } from "ionicons";
import { personOutline, callOutline, mailOutline, alertCircleOutline, documentTextOutline, checkmarkCircleOutline, closeCircleOutline, leafOutline } from "ionicons/icons";

import {
  AppointmentStatuses,
  ClientCard,
  ClientDetails,
  OwnerAppointment,
  OwnerGateway,
} from "../../../core/data/owner-gateway";
import { STATUS_LABELS } from "../appointment-status-labels";
import { ColorLabComponent } from "../color-lab/color-lab.component";
import { ClientPhotosComponent } from "./client-photos.component";

@Component({
  selector: "app-client-detail",
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonButton,
    IonBadge,
    IonIcon,
    ColorLabComponent,
    ClientPhotosComponent,
  ],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/owner/clients" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>{{ card()?.name ?? "Καρτέλα πελάτη" }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-container--owner kal-fade-up">
        @if (card(); as client) {
          <header class="client-header">
            <span class="kal-eyebrow">Καρτέλα Πελάτη</span>
            <h1 class="kal-serif">{{ client.name }}</h1>
            @if (client.phone) {
              <p class="client-phone-sub kal-num">{{ client.phone }}</p>
            }
          </header>

          <ion-card class="kal-card">
            <ion-card-header>
              <ion-card-title class="kal-serif">Στοιχεία επικοινωνίας &amp; σημειώσεις</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-list class="kal-list-inset form-list" lines="none">
                <ion-item class="form-item">
                  <ion-icon slot="start" name="person-outline" class="form-field-icon"></ion-icon>
                  <ion-input label="Όνομα" labelPlacement="floating" [value]="draft().name"
                    (ionInput)="edit('name', $event.detail.value)"></ion-input>
                </ion-item>
                <ion-item class="form-item">
                  <ion-icon slot="start" name="call-outline" class="form-field-icon"></ion-icon>
                  <ion-input label="Κινητό" labelPlacement="floating" type="tel" [value]="draft().phone"
                    (ionInput)="edit('phone', $event.detail.value)"></ion-input>
                </ion-item>
                <ion-item class="form-item">
                  <ion-icon slot="start" name="mail-outline" class="form-field-icon"></ion-icon>
                  <ion-input label="Email (για πρόσβαση στην εφαρμογή)" labelPlacement="floating"
                    type="email" [value]="draft().email" (ionInput)="edit('email', $event.detail.value)"></ion-input>
                </ion-item>
                <ion-item class="form-item textarea-item">
                  <ion-icon slot="start" name="alert-circle-outline" class="form-field-icon alert-icon"></ion-icon>
                  <ion-textarea label="Αλλεργίες / Ευαισθησίες" labelPlacement="floating" [autoGrow]="true" [value]="draft().allergies"
                    (ionInput)="edit('allergies', $event.detail.value)"></ion-textarea>
                </ion-item>
                <ion-item class="form-item textarea-item">
                  <ion-icon slot="start" name="document-text-outline" class="form-field-icon"></ion-icon>
                  <ion-textarea label="Σημειώσεις (εσωτερικές - δεν τις βλέπει ο πελάτης)" labelPlacement="floating" [autoGrow]="true"
                    [value]="draft().notes" (ionInput)="edit('notes', $event.detail.value)"></ion-textarea>
                </ion-item>
                <ion-item class="form-item textarea-item">
                  <ion-icon slot="start" name="leaf-outline" class="form-field-icon"></ion-icon>
                  <ion-textarea label="Συμβουλή φροντίδας (τη βλέπει ο πελάτης στο My Hair)" labelPlacement="floating" [autoGrow]="true"
                    [counter]="true" [maxlength]="600" [value]="draft().careTip" (ionInput)="edit('careTip', $event.detail.value)"></ion-textarea>
                </ion-item>
              </ion-list>
              <ion-button class="kal-btn-primary full-width-btn" expand="block" (click)="save()">
                Αποθήκευση στοιχείων
              </ion-button>
              @if (message(); as text) {
                <div class="kal-banner" [class.kal-banner--success]="text.includes('Αποθηκεύτηκε')" [class.kal-banner--danger]="!text.includes('Αποθηκεύτηκε')" role="status">
                  <span>{{ text }}</span>
                </div>
              }
            </ion-card-content>
          </ion-card>

          <ion-card class="kal-card">
            <ion-card-header>
              <ion-card-title class="kal-serif">Ιστορικό Ραντεβού</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-list class="kal-list-inset" lines="none">
                @for (appointment of client.appointments; track appointment.id) {
                  <ion-item class="appt-history-item">
                    <ion-label>
                      <h3 class="appt-hist-title kal-num">{{ appointment.start | date: "EEE d/M HH:mm" }} · {{ appointment.serviceName }}</h3>
                    </ion-label>
                    <ion-badge slot="end" class="hist-badge" [attr.data-status]="appointment.status">
                      {{ STATUS_LABELS[appointment.status] }}
                    </ion-badge>
                  </ion-item>
                  @if (canMark(appointment)) {
                    <div class="quick-status-actions">
                      <ion-button size="small" class="kal-btn-primary mark-done-btn" (click)="mark(appointment, AppointmentStatuses.DONE)">
                        <ion-icon slot="start" name="checkmark-circle-outline"></ion-icon>
                        Έγινε
                      </ion-button>
                      <ion-button size="small" class="kal-btn-outline mark-noshow-btn" fill="outline" color="medium" (click)="mark(appointment, AppointmentStatuses.NO_SHOW)">
                        <ion-icon slot="start" name="close-circle-outline"></ion-icon>
                        Δεν ήρθε
                      </ion-button>
                    </div>
                  }
                } @empty {
                  <ion-item lines="none" class="empty-list-item">
                    <ion-label>Δεν υπάρχουν καταγεγραμμένα ραντεβού.</ion-label>
                  </ion-item>
                }
              </ion-list>
            </ion-card-content>
          </ion-card>

          <app-client-photos [clientId]="client.id"></app-client-photos>
          <app-color-lab [clientId]="client.id"></app-color-lab>
        }
      </div>
    </ion-content>
  `,
  styles: `
    .client-header {
      margin-bottom: 20px;
    }
    .client-header h1 {
      font-size: 1.75rem;
      font-weight: 500;
      margin: 2px 0 2px;
    }
    .client-phone-sub {
      font-size: 0.875rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .form-list {
      margin-bottom: 14px !important;
    }
    .form-item {
      --background: var(--kal-surface-subtle);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-sm);
      margin-bottom: 10px;
      --min-height: 54px;
    }
    .textarea-item {
      --min-height: 72px;
      align-items: flex-start;
    }
    .form-field-icon {
      color: var(--kal-sage-text);
      font-size: 18px;
      margin-inline-end: 8px;
      &.alert-icon {
        color: var(--ion-color-danger);
      }
    }
    .full-width-btn {
      margin-top: 12px;
    }
    .kal-banner {
      margin-top: 12px;
      font-size: 0.8125rem;
    }
    .appt-history-item {
      --min-height: 60px;
      margin-bottom: 8px;
    }
    .appt-hist-title {
      font-size: 0.9375rem;
      font-weight: 600;
      margin: 0 0 3px;
    }
    .appt-hist-meta {
      font-size: 0.78rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .hist-badge {
      font-size: 0.72rem;
      padding: 4px 8px;
      border-radius: var(--kal-radius-pill);
      font-weight: 600;
      &[data-status='DONE'] {
        background: rgba(var(--ion-color-success-rgb), 0.16);
        color: var(--ion-color-success);
      }
      &[data-status='CONFIRMED'] {
        background: var(--kal-surface-subtle);
        color: var(--ion-text-color);
      }
      &[data-status='NO_SHOW'] {
        background: rgba(var(--ion-color-warning-rgb), 0.16);
        color: var(--ion-color-warning);
      }
    }
    .quick-status-actions {
      display: flex;
      gap: 8px;
      margin: 4px 0 14px 16px;
    }
    .mark-done-btn, .mark-noshow-btn {
      height: 32px;
      font-size: 0.75rem;
      --border-radius: var(--kal-radius-sm);
    }
    .empty-list-item {
      --background: transparent;
      color: var(--kal-text-muted);
      font-size: 0.875rem;
    }
  `,
})
export class ClientDetailPage {
  private readonly owner = inject(OwnerGateway);
  public readonly id = input.required<string>();
  public readonly card = signal<ClientCard | null>(null);
  public readonly draft = signal<ClientDetails>({ name: "", phone: "", email: "", allergies: "", notes: "", careTip: "" });
  public readonly message = signal<string | null>(null);

  public readonly AppointmentStatuses = AppointmentStatuses;
  public readonly STATUS_LABELS = STATUS_LABELS;

  constructor() {
    addIcons({ personOutline, callOutline, mailOutline, alertCircleOutline, documentTextOutline, checkmarkCircleOutline, closeCircleOutline, leafOutline });
    effect(() => void this.loadCard(this.id()));
  }

  public async loadCard(clientId: string): Promise<void> {
    const clientCard = await this.owner.client(clientId);
    this.card.set(clientCard);
    const { name, phone, email, allergies, notes, careTip } = clientCard;
    this.draft.set({ name, phone, email, allergies, notes, careTip });
  }

  public edit(field: keyof ClientDetails, value: string | null | undefined): void {
    this.draft.update((currentDraft) => ({ ...currentDraft, [field]: value ?? "" }));
  }

  public async save(): Promise<void> {
    const isSaved = await this.owner.saveClient(this.id(), this.draft());
    this.message.set(isSaved ? "Αποθηκεύτηκε." : "Δεν αποθηκεύτηκε: το κινητό ή το email υπάρχει σε άλλη καρτέλα.");
    if (isSaved) {
      await this.loadCard(this.id());
    }
  }

  public canMark(appointment: OwnerAppointment): boolean {
    return appointment.status === AppointmentStatuses.CONFIRMED;
  }

  public async mark(appointment: OwnerAppointment, status: AppointmentStatuses): Promise<void> {
    if (await this.owner.setAppointmentStatus(appointment.id, status)) {
      await this.loadCard(this.id());
    }
  }
}
