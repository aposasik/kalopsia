export interface OwnerAppointment {
  id: string;
  stylistId: string;
  clientId: string | null;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  start: Date;
  endsAt: Date;
}

export interface ClientCard {
  id: string;
  phone: string;
  name: string;
  allergies: string;
  notes: string;
  appointments: OwnerAppointment[];
}

export interface FormulaZone {
  zone: string;
  shade: string;
  grams: number;
  developerVol: number;
  minutes: number;
}

export interface ColorFormula {
  id: string;
  clientId: string;
  version: number;
  createdAt: Date;
  zones: FormulaZone[];
}

export interface HairPhoto {
  id: string;
  clientId: string;
  appointmentId: string | null;
  kind: 'before' | 'after';
  photoPath: string;
  url: string | null;
  createdAt: Date;
}

export abstract class OwnerGateway {
  /** Τα ραντεβού ενός κομμωτή από from έως to (μέρα ή εβδομάδα). */
  abstract appointments(stylistId: string, from: Date, to: Date): Promise<OwnerAppointment[]>;
  abstract client(id: string): Promise<ClientCard>; // με το ιστορικό του
  abstract formulas(clientId: string): Promise<ColorFormula[]>; // όλες οι εκδόσεις
  abstract saveFormula(clientId: string, zones: FormulaZone[]): Promise<boolean>; // = νέα έκδοση
  abstract hairPhotos(clientId: string): Promise<HairPhoto[]>; // με signed URL
}
