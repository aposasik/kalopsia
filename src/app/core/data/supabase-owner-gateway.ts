import { inject, Injectable } from '@angular/core';

import {
  ClientCard,
  ColorFormula,
  FormulaZone,
  HairPhoto,
  OwnerAppointment,
  OwnerGateway,
} from './owner-gateway';
import { SUPABASE } from './supabase';

interface AppointmentRow {
  id: string;
  stylist_id: string;
  client_id: string | null;
  client_name: string;
  client_phone: string;
  starts_at: string;
  ends_at: string;
  services: { name: string } | null;
}

interface ClientRow {
  id: string;
  phone: string;
  name: string;
  allergies: string;
  notes: string;
}

interface FormulaZoneRow {
  zone: string;
  shade: string;
  grams: number;
  developer_vol: number;
  minutes: number;
}

interface FormulaRow {
  id: string;
  client_id: string;
  version: number;
  created_at: string;
  color_formula_zones: FormulaZoneRow[] | null;
}

interface HairPhotoRow {
  id: string;
  client_id: string;
  appointment_id: string | null;
  kind: 'before' | 'after';
  photo_path: string;
  created_at: string;
}

const PHOTO_SECONDS = 300;

function toAppointment(row: AppointmentRow): OwnerAppointment {
  return {
    id: row.id,
    stylistId: row.stylist_id,
    clientId: row.client_id,
    clientName: row.client_name,
    clientPhone: row.client_phone,
    serviceName: row.services?.name ?? '',
    start: new Date(row.starts_at),
    endsAt: new Date(row.ends_at),
  };
}

@Injectable()
export class SupabaseOwnerGateway extends OwnerGateway {
  private readonly db = inject(SUPABASE);

  async appointments(stylistId: string, from: Date, to: Date): Promise<OwnerAppointment[]> {
    const { data, error } = await this.db
      .from('appointments')
      .select(
        'id, stylist_id, client_id, client_name, client_phone, starts_at, ends_at, services(name)',
      )
      .eq('stylist_id', stylistId)
      .gte('starts_at', from.toISOString())
      .lte('starts_at', to.toISOString())
      .order('starts_at', { ascending: true });
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as AppointmentRow[]).map(toAppointment);
  }

  async client(id: string): Promise<ClientCard> {
    const { data, error } = await this.db
      .from('clients')
      .select('id, phone, name, allergies, notes')
      .eq('id', id)
      .single();
    if (error) {
      throw new Error(error.message);
    }
    const appts = await this.db
      .from('appointments')
      .select(
        'id, stylist_id, client_id, client_name, client_phone, starts_at, ends_at, services(name)',
      )
      .eq('client_id', id)
      .order('starts_at', { ascending: false });
    if (appts.error) {
      throw new Error(appts.error.message);
    }
    const row = data as unknown as ClientRow;
    return {
      ...row,
      appointments: (appts.data as unknown as AppointmentRow[]).map(toAppointment),
    };
  }

  async formulas(clientId: string): Promise<ColorFormula[]> {
    const { data, error } = await this.db
      .from('color_formulas')
      .select(
        'id, client_id, version, created_at, color_formula_zones(zone, shade, grams, developer_vol, minutes)',
      )
      .eq('client_id', clientId)
      .order('version', { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as FormulaRow[]).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      version: row.version,
      createdAt: new Date(row.created_at),
      zones: (row.color_formula_zones ?? []).map((z) => ({
        zone: z.zone,
        shade: z.shade,
        grams: Number(z.grams),
        developerVol: z.developer_vol,
        minutes: z.minutes,
      })),
    }));
  }

  async saveFormula(clientId: string, zones: FormulaZone[]): Promise<boolean> {
    const latest = await this.db
      .from('color_formulas')
      .select('version')
      .eq('client_id', clientId)
      .order('version', { ascending: false })
      .limit(1);
    if (latest.error) {
      return false;
    }
    const nextVersion = ((latest.data as { version: number }[])[0]?.version ?? 0) + 1;
    const created = await this.db
      .from('color_formulas')
      .insert({ client_id: clientId, version: nextVersion })
      .select('id')
      .single();
    if (created.error || !created.data) {
      return false;
    }
    if (zones.length === 0) {
      return true;
    }
    const formulaId = (created.data as { id: string }).id;
    const { error } = await this.db.from('color_formula_zones').insert(
      zones.map((z) => ({
        formula_id: formulaId,
        zone: z.zone,
        shade: z.shade,
        grams: z.grams,
        developer_vol: z.developerVol,
        minutes: z.minutes,
      })),
    );
    return !error;
  }

  async hairPhotos(clientId: string): Promise<HairPhoto[]> {
    const { data, error } = await this.db
      .from('hair_photos')
      .select('id, client_id, appointment_id, kind, photo_path, created_at')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    const rows = data as unknown as HairPhotoRow[];
    return Promise.all(
      rows.map(async (row) => {
        const signed = await this.db.storage
          .from('hair-photos')
          .createSignedUrl(row.photo_path, PHOTO_SECONDS);
        return {
          id: row.id,
          clientId: row.client_id,
          appointmentId: row.appointment_id,
          kind: row.kind,
          photoPath: row.photo_path,
          url: signed.data?.signedUrl ?? null,
          createdAt: new Date(row.created_at),
        };
      }),
    );
  }
}
