import { Injectable } from '@angular/core';

import {
  ClientCard,
  ColorFormula,
  FormulaZone,
  HairPhoto,
  OwnerAppointment,
  OwnerGateway,
} from './owner-gateway';

@Injectable()
export class DemoOwnerGateway extends OwnerGateway {
  private readonly demoAppointments: OwnerAppointment[] = [
    {
      id: 'appt-1',
      stylistId: 'demo-stylist',
      clientId: 'client-1',
      clientName: 'Άννα Δοκιμή',
      clientPhone: '6900000001',
      serviceName: 'Balayage',
      start: new Date(),
      endsAt: new Date(Date.now() + 90 * 60_000),
    },
  ];

  private demoFormulas: ColorFormula[] = [
    {
      id: 'formula-1',
      clientId: 'client-1',
      version: 1,
      createdAt: new Date(),
      zones: [{ zone: 'ρίζα', shade: '7.1', grams: 40, developerVol: 20, minutes: 35 }],
    },
  ];

  async appointments(stylistId: string, from: Date, to: Date): Promise<OwnerAppointment[]> {
    return this.demoAppointments.filter(
      (item) =>
        (!stylistId || item.stylistId === stylistId) &&
        item.start >= from &&
        item.start <= to,
    );
  }

  async client(id: string): Promise<ClientCard> {
    return {
      id,
      phone: '6900000001',
      name: 'Άννα Δοκιμή',
      allergies: '',
      notes: 'Προτιμά ζεστούς τόνους',
      appointments: this.demoAppointments.filter((item) => item.clientId === id),
    };
  }

  async formulas(clientId: string): Promise<ColorFormula[]> {
    return this.demoFormulas.filter((item) => item.clientId === clientId);
  }

  async saveFormula(clientId: string, zones: FormulaZone[]): Promise<boolean> {
    const prev = this.demoFormulas.filter((item) => item.clientId === clientId);
    const version = prev.reduce((max, item) => Math.max(max, item.version), 0) + 1;
    this.demoFormulas = [
      ...this.demoFormulas,
      { id: `formula-${version}`, clientId, version, createdAt: new Date(), zones },
    ];
    return true;
  }

  async hairPhotos(): Promise<HairPhoto[]> {
    return [];
  }
}
