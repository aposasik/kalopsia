import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonDatetime,
  IonHeader,
  IonItem,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { OwnerAppointment, OwnerGateway } from '../../../core/data/owner-gateway';

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-owner-calendar',
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonDatetime,
    IonSegment,
    IonSegmentButton,
    IonList,
    IonItem,
  ],
  templateUrl: './owner-calendar.page.html',
})
export class OwnerCalendarPage {
  private readonly owner = inject(OwnerGateway);

  readonly stylistId = signal('demo-stylist');
  readonly selectedIso = signal(toIsoDate(new Date()));
  readonly view = signal<string | number | undefined>('day');
  readonly appointments = signal<OwnerAppointment[]>([]);

  readonly busyDays = computed(() =>
    this.appointments().map((a) => ({
      date: toIsoDate(a.start),
      textColor: '#ffffff',
      backgroundColor: 'var(--ion-color-primary)',
    })),
  );

  constructor() {
    effect(() => {
      const iso = this.selectedIso();
      const mode = this.view();
      void this.reload(iso, mode);
    });
  }

  onDate(event: CustomEvent<{ value?: string | string[] | null }>): void {
    const raw = event.detail.value;
    if (typeof raw === 'string' && raw.length >= 10) {
      this.selectedIso.set(raw.slice(0, 10));
    }
  }

  async reload(iso: string, mode: string | number | undefined): Promise<void> {
    const from = new Date(`${iso}T00:00:00`);
    const to = new Date(from);
    to.setDate(to.getDate() + (mode === 'week' ? 7 : 1));
    const list = await this.owner.appointments(this.stylistId(), from, to);
    this.appointments.set(list);
  }
}
