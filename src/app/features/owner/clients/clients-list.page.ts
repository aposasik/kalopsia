import { Component, inject, OnInit, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { AlertController } from "@ionic/angular/alert-controller";
import { IonBackButton } from "@ionic/angular/ion-back-button";
import { IonButton } from "@ionic/angular/ion-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonList } from "@ionic/angular/ion-list";
import { IonSearchbar } from "@ionic/angular/ion-searchbar";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { addIcons } from "ionicons";
import { addOutline, searchOutline, personOutline, chevronForwardOutline } from "ionicons/icons";

import { ClientSummary, OwnerGateway } from "../../../core/data/owner-gateway";

const MIN_PHONE_DIGITS = 10;
const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: "app-clients-list",
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    RouterLink,
  ],
  template: `
    <ion-header class="kal-header-clean">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/owner" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>Πελάτες</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" color="primary" (click)="createClient()">
            <ion-icon slot="start" name="add-outline"></ion-icon>
            Νέος
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar class="search-toolbar">
        <ion-searchbar
          class="kal-searchbar"
          placeholder="Αναζήτηση με όνομα ή κινητό…"
          [debounce]="SEARCH_DEBOUNCE_MS"
          (ionInput)="search($event.detail.value ?? '')"
        ></ion-searchbar>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="kal-container kal-container--owner kal-fade-up">
        <ion-list class="kal-list-inset client-results-list" lines="none">
          @for (client of clients(); track client.id) {
            <ion-item [routerLink]="['/owner/clients', client.id]" [detail]="false" class="client-item-row">
              <div class="client-avatar-monogram" slot="start" aria-hidden="true">
                {{ client.name.slice(0, 1) }}
              </div>
              <ion-label>
                <h2 class="client-name">{{ client.name }}</h2>
                <p class="client-phone kal-num">{{ client.phone }}</p>
              </ion-label>
              <ion-icon name="chevron-forward-outline" slot="end" class="row-arrow"></ion-icon>
            </ion-item>
          } @empty {
            <div class="empty-results">
              <ion-icon name="person-outline" class="empty-icon"></ion-icon>
              <h3>Κανένας πελάτης</h3>
              <p>Δεν βρέθηκαν πελάτες με αυτά τα στοιχεία ή η λίστα είναι άδεια.</p>
            </div>
          }
        </ion-list>
      </div>
    </ion-content>
  `,
  styles: `
    .search-toolbar {
      --padding-start: 16px;
      --padding-end: 16px;
      --background: var(--ion-background-color);
      --border-width: 0 0 1px 0;
      --border-color: var(--ion-border-color);
    }
    .kal-searchbar {
      --background: var(--kal-surface-card);
      --border-radius: var(--kal-radius-sm);
      --box-shadow: none;
      border: 1px solid var(--ion-border-color);
      padding: 0;
      margin: 8px auto;
      width: calc(100% - 32px);
      max-width: calc(var(--kal-max-width-owner) - 32px);
    }
    .client-results-list {
      margin-top: 8px;
    }
    .client-item-row {
      --min-height: 64px;
      margin-bottom: 10px;
    }
    .client-avatar-monogram {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--kal-surface-sage-tint);
      color: var(--kal-sage-text);
      font-family: var(--kal-font-serif);
      font-size: 1.15rem;
      font-weight: 600;
      display: grid;
      place-items: center;
      margin-inline-end: 12px;
    }
    .client-name {
      font-size: 0.95rem;
      font-weight: 600;
      margin: 0 0 2px;
      color: var(--ion-text-color);
    }
    .client-phone {
      font-size: 0.8125rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
    .row-arrow {
      font-size: 18px;
      color: var(--kal-text-muted);
    }
    .empty-results {
      text-align: center;
      padding: 48px 24px;
      color: var(--kal-text-muted);
    }
    .empty-icon {
      font-size: 36px;
      color: var(--kal-sage-text);
      margin-bottom: 12px;
    }
    .empty-results h3 {
      font-size: 1.125rem;
      font-weight: 500;
      color: var(--ion-text-color);
      margin: 0 0 6px;
    }
    .empty-results p {
      font-size: 0.85rem;
      color: var(--kal-text-muted);
      margin: 0;
    }
  `,
})
export class ClientsListPage implements OnInit {
  private readonly owner = inject(OwnerGateway);
  private readonly alerts = inject(AlertController);
  private readonly router = inject(Router);

  public readonly SEARCH_DEBOUNCE_MS = SEARCH_DEBOUNCE_MS;
  public readonly clients = signal<ClientSummary[]>([]);

  constructor() {
    addIcons({ addOutline, searchOutline, personOutline, chevronForwardOutline });
  }

  public ngOnInit(): void {
    void this.search("");
  }

  public async search(text: string): Promise<void> {
    this.clients.set(await this.owner.clients(text));
  }

  public async createClient(): Promise<void> {
    const alert = await this.alerts.create({
      header: "Νέος πελάτης",
      inputs: [
        { name: "name", placeholder: "Όνομα και επώνυμο" },
        { name: "phone", type: "tel", placeholder: "Κινητό (10 ψηφία)" },
      ],
      buttons: [
        { text: "Άκυρο", role: "cancel" },
        {
          text: "Δημιουργία",
          handler: (values: { name: string; phone: string }) => {
            void this.saveNewClient(values.name, values.phone);
          },
        },
      ],
    });
    await alert.present();
  }

  private async saveNewClient(name: string, phone: string): Promise<void> {
    if (!name.trim() || phone.replace(/\D/g, "").length < MIN_PHONE_DIGITS) {
      await this.showProblem("Χρειάζεται όνομα και κινητό με 10 ψηφία.");
      return;
    }
    const newId = await this.owner.createClient({ name, phone, email: "", allergies: "", notes: "", careTip: "" });
    if (!newId) {
      await this.showProblem("Αυτό το κινητό υπάρχει ήδη σε καρτέλα. Ψάξ' το στη λίστα.");
      return;
    }
    void this.router.navigate(["/owner/clients", newId]);
  }

  private async showProblem(message: string): Promise<void> {
    const alert = await this.alerts.create({ message, buttons: ["Εντάξει"] });
    await alert.present();
  }
}
