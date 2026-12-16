import { DatePipe } from "@angular/common";
import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonCardContent } from "@ionic/angular/ion-card-content";
import { IonCardHeader } from "@ionic/angular/ion-card-header";
import { IonCardTitle } from "@ionic/angular/ion-card-title";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonInput } from "@ionic/angular/ion-input";
import { IonItem } from "@ionic/angular/ion-item";
import { IonList } from "@ionic/angular/ion-list";
import { addIcons } from "ionicons";
import { addOutline, saveOutline, copyOutline, flaskOutline } from "ionicons/icons";
import { ColorFormula, FormulaZone, OwnerGateway } from "../../../core/data/owner-gateway";

const NEW_ZONE_GRAMS = 30;
const NEW_ZONE_DEVELOPER_VOL = 20;
const NEW_ZONE_MINUTES = 35;

@Component({
  selector: "app-color-lab",
  imports: [
    DatePipe,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonInput,
    IonButton,
    IonIcon,
  ],
  template: `
    <ion-card class="kal-card color-lab-card">
      <ion-card-header class="color-lab-header">
        <div class="header-main">
          <ion-icon name="flask-outline" class="lab-title-icon" aria-hidden="true"></ion-icon>
          <ion-card-title class="kal-serif">Color Lab</ion-card-title>
        </div>
        <span class="total-badge kal-num">Σύνολο: {{ totalGrams() }}g</span>
      </ion-card-header>
      <ion-card-content>
        <div class="formula-editor">
          <ion-list class="kal-list-inset zones-list" lines="none">
            @for (zone of zones(); track $index) {
              <div class="zone-row">
                <ion-item class="zone-field zone-name">
                  <ion-input
                    label="Ζώνη"
                    labelPlacement="floating"
                    [value]="zone.zone"
                    (ionInput)="setText($index, 'zone', $event.detail.value)"
                  ></ion-input>
                </ion-item>
                <ion-item class="zone-field zone-shade">
                  <ion-input
                    label="Απόχρωση"
                    labelPlacement="floating"
                    placeholder="π.χ. 7.1 + 7.0"
                    [value]="zone.shade"
                    (ionInput)="setText($index, 'shade', $event.detail.value)"
                  ></ion-input>
                </ion-item>
                <div class="metrics-sub-row">
                  <ion-item class="zone-field metric-field">
                    <ion-input
                      label="g"
                      labelPlacement="floating"
                      type="number"
                      [value]="zone.grams"
                      (ionInput)="setNumber($index, 'grams', $event.detail.value)"
                    ></ion-input>
                  </ion-item>
                  <ion-item class="zone-field metric-field">
                    <ion-input
                      label="Vol"
                      labelPlacement="floating"
                      type="number"
                      [value]="zone.developerVol"
                      (ionInput)="setNumber($index, 'developerVol', $event.detail.value)"
                    ></ion-input>
                  </ion-item>
                  <ion-item class="zone-field metric-field">
                    <ion-input
                      label="Λεπτά"
                      labelPlacement="floating"
                      type="number"
                      [value]="zone.minutes"
                      (ionInput)="setNumber($index, 'minutes', $event.detail.value)"
                    ></ion-input>
                  </ion-item>
                </div>
              </div>
            }
          </ion-list>

          <div class="editor-actions">
            <ion-button size="small" class="kal-btn-outline" (click)="addZone()">
              <ion-icon slot="start" name="add-outline"></ion-icon>
              + Ζώνη
            </ion-button>
            <ion-button size="small" class="kal-btn-primary" (click)="save()">
              <ion-icon slot="start" name="save-outline"></ion-icon>
              Αποθήκευση έκδοσης
            </ion-button>
          </div>
        </div>

        <div class="formula-history-section">
          <span class="kal-eyebrow">Ιστορικό συνταγών</span>
          @for (formula of history(); track formula.id) {
            <div class="formula-history-card">
              <div class="hist-card-header">
                <span class="version-tag kal-num">v{{ formula.version }}</span>
                <span class="hist-date kal-num">{{ formula.createdAt | date: 'd/M/yy · HH:mm' }}</span>
                <ion-button size="small" fill="clear" class="copy-btn" (click)="startFrom(formula)">
                  <ion-icon slot="start" name="copy-outline"></ion-icon>
                  Αντιγραφή
                </ion-button>
              </div>
              <div class="hist-card-body">
                @for (formulaZone of formula.zones; track $index) {
                  <div class="hist-zone-pill kal-num">
                    <strong>{{ formulaZone.zone }}:</strong> {{ formulaZone.shade }} · {{ formulaZone.grams }}g ({{ formulaZone.developerVol }}vol, {{ formulaZone.minutes }}')
                  </div>
                }
              </div>
            </div>
          } @empty {
            <p class="empty-history-text">Δεν υπάρχει προηγούμενη φόρμουλα βαφής.</p>
          }
        </div>
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    .color-lab-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
    }
    .header-main {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .lab-title-icon {
      font-size: 20px;
      color: var(--kal-sage-text);
    }
    .total-badge {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: var(--kal-radius-pill);
      background: var(--kal-surface-sage-tint);
      color: var(--kal-sage-text);
    }
    .zone-row {
      background: var(--kal-surface-subtle);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
      padding: 12px;
      margin-bottom: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .zone-field {
      --background: var(--kal-surface-card);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-sm);
      --min-height: 48px;
    }
    .metrics-sub-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .editor-actions {
      display: flex;
      gap: 8px;
      margin-top: 14px;
      margin-bottom: 20px;
    }
    .editor-actions ion-button {
      flex: 1;
    }
    .formula-history-section {
      border-top: 1px solid var(--ion-border-color);
      padding-top: 16px;
    }
    .formula-history-card {
      background: var(--kal-surface-card);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
      padding: 12px;
      margin-bottom: 10px;
    }
    .hist-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .version-tag {
      font-size: 0.75rem;
      font-weight: 700;
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
      padding: 2px 6px;
      border-radius: var(--kal-radius-sm);
    }
    .hist-date {
      font-size: 0.72rem;
      color: var(--kal-text-muted);
    }
    .copy-btn {
      --color: var(--kal-sage-text);
      font-size: 0.75rem;
      font-weight: 600;
      margin: 0;
    }
    .hist-card-body {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .hist-zone-pill {
      font-size: 0.78rem;
      color: var(--ion-text-color);
      background: var(--kal-surface-subtle);
      padding: 6px 10px;
      border-radius: var(--kal-radius-sm);
    }
    .empty-history-text {
      font-size: 0.8125rem;
      color: var(--kal-text-muted);
      text-align: center;
      padding: 14px 0;
    }
  `,
})
export class ColorLabComponent {
  private readonly owner = inject(OwnerGateway);
  public readonly clientId = input.required<string>();
  public readonly history = signal<ColorFormula[]>([]);
  public readonly zones = signal<FormulaZone[]>([
    { zone: "ρίζα", shade: "", grams: NEW_ZONE_GRAMS, developerVol: NEW_ZONE_DEVELOPER_VOL, minutes: NEW_ZONE_MINUTES },
  ]);
  public readonly totalGrams = computed(() => this.zones().reduce((gramsSum, zone) => gramsSum + zone.grams, 0));

  constructor() {
    addIcons({ addOutline, saveOutline, copyOutline, flaskOutline });
    effect(() => void this.reload(this.clientId()));
  }

  public addZone(): void {
    this.zones.update((zones) => [
      ...zones,
      { zone: "μήκη", shade: "", grams: NEW_ZONE_GRAMS, developerVol: NEW_ZONE_DEVELOPER_VOL, minutes: NEW_ZONE_MINUTES },
    ]);
  }

  public startFrom(oldFormula: ColorFormula): void {
    this.zones.set(oldFormula.zones.map((zone) => ({ ...zone })));
  }

  public setText(zoneIndex: number, fieldName: "zone" | "shade", value: string | null | undefined): void {
    const textValue = value ?? "";
    this.zones.update((zones) =>
      zones.map((zone, itemIndex) => (itemIndex === zoneIndex ? { ...zone, [fieldName]: textValue } : zone)),
    );
  }

  public setNumber(
    zoneIndex: number,
    fieldName: "grams" | "developerVol" | "minutes",
    value: string | null | undefined,
  ): void {
    const numberValue = Number(value) || 0;
    this.zones.update((zones) =>
      zones.map((zone, itemIndex) => (itemIndex === zoneIndex ? { ...zone, [fieldName]: numberValue } : zone)),
    );
  }

  public async save(): Promise<void> {
    if (await this.owner.saveFormula(this.clientId(), this.zones())) {
      await this.reload(this.clientId());
    }
  }

  private async reload(clientId: string): Promise<void> {
    this.history.set(await this.owner.formulas(clientId));
  }
}
