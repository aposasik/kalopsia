import { inject, Injectable } from "@angular/core";

import { OpeningHours } from "./salon-gateway";
import { SalonSettings, SalonSettingsGateway, ServiceSettings, StylistSettings } from "./salon-settings-gateway";
import { SUPABASE } from "./supabase";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Οι γραμμές όπως έρχονται από τη βάση
 * ═══════════════════════════════════════════════════════════════════════════
 */

interface ServiceRow {
  id: string;
  name: string;
  price_cents: number;
  duration_min: number;
  deposit_rate: number | string;
  by_request: boolean;
  active: boolean;
}

interface StylistRow {
  id: string;
  name: string;
  active: boolean;
}

interface HoursRow {
  weekday: number;
  open_time: string;
  close_time: string;
}

/** Το μήκος του «10:00» (η Postgres δίνει «10:00:00»). */
const TIME_LENGTH = 5;

/**
 * Οι ρυθμίσεις από το Supabase. Οι κανόνες RLS (services_owner κ.λπ.) αφήνουν μόνο τον ιδιοκτήτη να γράψει.
 */
@Injectable()
export class SupabaseSalonSettingsGateway extends SalonSettingsGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Ο ιδιοκτήτης βλέπει και τα ανενεργά (το επιτρέπει το «active or is_owner()» της βάσης).
   */
  public async load(): Promise<SalonSettings> {
    const [services, stylists, hours] = await Promise.all([
      this.db
        .from("services")
        .select("id, name, price_cents, duration_min, deposit_rate, by_request, active")
        .order("name"),
      this.db.from("stylists").select("id, name, active").order("name"),
      this.db.from("opening_hours").select("weekday, open_time, close_time").order("weekday"),
    ]);
    const error = services.error ?? stylists.error ?? hours.error;
    if (error) {
      throw new Error(error.message);
    }
    return {
      services: (services.data as ServiceRow[]).map((serviceRow) => ({
        id: serviceRow.id,
        name: serviceRow.name,
        priceCents: serviceRow.price_cents,
        durationMin: serviceRow.duration_min,
        depositRate: Number(serviceRow.deposit_rate),
        byRequest: serviceRow.by_request,
        isActive: serviceRow.active,
      })),
      stylists: (stylists.data as StylistRow[]).map((stylistRow) => ({
        id: stylistRow.id,
        name: stylistRow.name,
        isActive: stylistRow.active,
      })),
      hours: (hours.data as HoursRow[]).map((hoursRow) => ({
        weekday: hoursRow.weekday,
        open: hoursRow.open_time.slice(0, TIME_LENGTH),
        close: hoursRow.close_time.slice(0, TIME_LENGTH),
      })),
    };
  }

  /**
   * Νέα (κενό id) → insert, αλλιώς update.
   */
  public async saveService(service: ServiceSettings): Promise<boolean> {
    const columns = {
      name: service.name.trim(),
      price_cents: service.priceCents,
      duration_min: service.durationMin,
      deposit_rate: service.depositRate,
      by_request: service.byRequest,
      active: service.isActive,
    };
    const { error } = service.id
      ? await this.db.from("services").update(columns).eq("id", service.id)
      : await this.db.from("services").insert(columns);
    return !error;
  }

  /**
   * Νέος (κενό id) → insert, αλλιώς update.
   */
  public async saveStylist(stylist: StylistSettings): Promise<boolean> {
    const columns = { name: stylist.name.trim(), active: stylist.isActive };
    const { error } = stylist.id
      ? await this.db.from("stylists").update(columns).eq("id", stylist.id)
      : await this.db.from("stylists").insert(columns);
    return !error;
  }

  /**
   * Με τη save_opening_hours() της βάσης: όλη η εβδομάδα μαζί, ή τίποτα.
   */
  public async saveHours(hours: OpeningHours[]): Promise<boolean> {
    const { error } = await this.db.rpc("save_opening_hours", {
      p_hours: hours.map((openDay) => ({ weekday: openDay.weekday, open_time: openDay.open, close_time: openDay.close })),
    });
    return !error;
  }
}
