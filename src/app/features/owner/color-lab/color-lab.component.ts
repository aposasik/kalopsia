import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonInput,
  IonItem,
  IonList,
} from '@ionic/angular';
import { ColorFormula, FormulaZone, OwnerGateway } from '../../../core/data/owner-gateway';

@Component({
  selector: 'app-color-lab',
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
  ],
  template: `
    <ion-card>
      <ion-card-header>
        <ion-card-title>Color Lab · Σύνολο: {{ totalGrams() }}g</ion-card-title>
      </ion-card-header>
      <ion-card-content>
        <ion-list>
          @for (zone of zones(); track $index) {
            <ion-item>
              <ion-input
                label="Ζώνη"
                [value]="zone.zone"
                (ionInput)="setText($index, 'zone', $event.detail.value)"
              ></ion-input>
              <ion-input
                label="Απόχρωση"
                [value]="zone.shade"
                (ionInput)="setText($index, 'shade', $event.detail.value)"
              ></ion-input>
              <ion-input
                label="g"
                type="number"
                [value]="zone.grams"
                (ionInput)="setNumber($index, 'grams', $event.detail.value)"
              ></ion-input>
              <ion-input
                label="Vol"
                type="number"
                [value]="zone.developerVol"
                (ionInput)="setNumber($index, 'developerVol', $event.detail.value)"
              ></ion-input>
              <ion-input
                label="Λεπτά"
                type="number"
                [value]="zone.minutes"
                (ionInput)="setNumber($index, 'minutes', $event.detail.value)"
              ></ion-input>
            </ion-item>
          }
        </ion-list>

        <ion-button size="small" fill="outline" (click)="addZone()">+ Ζώνη</ion-button>
        <ion-button size="small" (click)="save()">Αποθήκευση νέας έκδοσης</ion-button>
        @for (formula of history(); track formula.id) {
          <p>
            <strong>v{{ formula.version }}</strong>
            ({{ formula.createdAt | date: 'd/M/yy' }}):
            @for (z of formula.zones; track $index) {
              {{ z.zone }} {{ z.shade }} {{ z.grams }}g ({{ z.developerVol }}vol, {{ z.minutes }}')
            }
            <ion-button size="small" fill="clear" (click)="startFrom(formula)"
              >Αντιγραφή</ion-button
            >
          </p>
        }
      </ion-card-content>
    </ion-card>
  `,
})
export class ColorLabComponent {
  private readonly owner = inject(OwnerGateway);
  readonly clientId = input.required<string>();
  readonly history = signal<ColorFormula[]>([]);
  readonly zones = signal<FormulaZone[]>([
    { zone: 'ρίζα', shade: '', grams: 30, developerVol: 20, minutes: 35 },
  ]);
  readonly totalGrams = computed(() => this.zones().reduce((sum, zone) => sum + zone.grams, 0));

  constructor() {
    effect(() => void this.reload(this.clientId()));
  }

  addZone(): void {
    this.zones.update((list) => [
      ...list,
      { zone: 'μήκη', shade: '', grams: 30, developerVol: 20, minutes: 35 },
    ]);
  }

  startFrom(old: ColorFormula): void {
    this.zones.set(old.zones.map((zone) => ({ ...zone }))); // αντίγραφο, όχι η ίδια λίστα
  }

  setText(index: number, key: 'zone' | 'shade', value: string | null | undefined): void {
    const next = value ?? '';
    this.zones.update((list) =>
      list.map((item, i) => (i === index ? { ...item, [key]: next } : item)),
    );
  }

  setNumber(
    index: number,
    key: 'grams' | 'developerVol' | 'minutes',
    value: string | null | undefined,
  ): void {
    const num = Number(value) || 0;
    this.zones.update((list) =>
      list.map((item, i) => (i === index ? { ...item, [key]: num } : item)),
    );
  }

  async save(): Promise<void> {
    if (await this.owner.saveFormula(this.clientId(), this.zones())) {
      await this.reload(this.clientId());
    }
  }

  private async reload(clientId: string): Promise<void> {
    this.history.set(await this.owner.formulas(clientId));
  }
}
