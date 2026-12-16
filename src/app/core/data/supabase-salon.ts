import { inject, Injectable } from "@angular/core";

import { Interval } from "../domain/interval";
import {
  BookingFailureReasons,
  BookingRequest,
  BookingResult,
  PaymentStatuses,
  Salon,
  SalonGateway,
} from "./salon-gateway";
import { SUPABASE } from "./supabase";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Οι γραμμές όπως έρχονται από τη βάση: ονόματα στηλών με κάτω παύλα
 * ═══════════════════════════════════════════════════════════════════════════
 */

interface ServiceRow {
  id: string;
  name: string;
  price_cents: number;
  duration_min: number;
  deposit_rate: number;
  by_request: boolean;
}
interface StylistRow {
  id: string;
  name: string;
}
interface HoursRow {
  weekday: number;
  open_time: string;
  close_time: string;
}
interface BusyRow {
  starts_at: string;
  ends_at: string;
}

/**
 * Οι κωδικοί σφάλματος που μας ενδιαφέρουν. Ο 23P01 είναι της Postgres, οι KP… της book_appointment.
 */
export enum BookingErrorCodes {
  /** Ο περιορισμός EXCLUDE: η ώρα πέφτει πάνω σε άλλο ραντεβού. */
  OVERLAP = "23P01",
  IN_THE_PAST = "KP002",
  OUTSIDE_OPENING_HOURS = "KP003",
}

/** Κάθε πόσο η σελίδα πληρωμής ρωτά τη βάση για την κατάσταση του ραντεβού. */
const STATUS_CHECK_INTERVAL_MS = 3000;

/**
 * Τα δεδομένα του μαγαζιού από το Supabase.
 */
@Injectable()
export class SupabaseSalonGateway extends SalonGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Φέρνει υπηρεσίες, κομμωτές και ωράριο μαζί.
   */
  public async loadSalon(): Promise<Salon> {
    const [services, stylists, hours] = await Promise.all([
      this.db
        .from("services")
        .select("id, name, price_cents, duration_min, deposit_rate, by_request")
        .order("price_cents"),
      this.db.from("stylists").select("id, name").order("name"),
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
      })),
      stylists: stylists.data as StylistRow[],
      // Η Postgres δίνει «10:00:00». Κρατάμε το «10:00».
      hours: (hours.data as HoursRow[]).map((hoursRow) => ({
        weekday: hoursRow.weekday,
        open: hoursRow.open_time.slice(0, 5),
        close: hoursRow.close_time.slice(0, 5),
      })),
    };
  }

  /**
   * Ρωτά τη βάση για την πραγματική κατάσταση του ραντεβού μέχρι να μην περιμένει πια πληρωμή.
   * @param appointmentId Το ραντεβού
   * @param onChange Καλείται με κάθε κατάσταση
   * @returns Η συνάρτηση που σταματά τους ελέγχους (την καλεί η σελίδα όταν κλείνει)
   */
  public override watchStatus(appointmentId: string, onChange: (status: PaymentStatuses) => void): () => void {
    let isStopped = false;
    const checkStatus = async (): Promise<void> => {
      const { data } = await this.db.rpc("appointment_status", { p_appointment: appointmentId });
      if (isStopped) return;
      if (data === PaymentStatuses.CONFIRMED || data === "done") {
        onChange(PaymentStatuses.CONFIRMED);
        isStopped = true;
      }
      else if (data === PaymentStatuses.PENDING_PAYMENT) {
        onChange(PaymentStatuses.PENDING_PAYMENT);
      }
      else {
        onChange(PaymentStatuses.EXPIRED);
        isStopped = true;
      }
    };
    void checkStatus();
    const timer = setInterval(() => {
      if (isStopped) {
        clearInterval(timer);
        return;
      }
      void checkStatus();
    }, STATUS_CHECK_INTERVAL_MS);
    return () => {
      isStopped = true;
      clearInterval(timer);
    };
  }

  /**
   * Φέρνει τα πιασμένα διαστήματα ενός κομμωτή μέσω της συνάρτησης busy_slots
   * (δίνει μόνο τις ώρες, ποτέ τα ονόματα των πελατών).
   */
  public async loadBusy(stylistId: string, from: Date, to: Date): Promise<Interval[]> {
    const { data, error } = await this.db.rpc("busy_slots", {
      p_stylist: stylistId,
      p_from: from.toISOString(),
      p_to: to.toISOString(),
    });
    if (error) {
      throw new Error(error.message);
    }
    return (data as BusyRow[]).map((busyRow) => ({
      start: new Date(busyRow.starts_at),
      end: new Date(busyRow.ends_at),
    }));
  }

  /**
   * Κλείνει μέσω της συνάρτησης book_appointment και κάνει τους κωδικούς σφάλματος αιτίες.
   */
  public async book(request: BookingRequest): Promise<BookingResult> {
    const { data, error } = await this.db.rpc("book_appointment", {
      p_service: request.serviceId,
      p_stylist: request.stylistId,
      p_starts_at: request.start.toISOString(),
      p_name: request.name,
      p_phone: request.phone,
    });
    if (!error) {
      return { ok: true, id: data as string };
    }
    if (error.code === BookingErrorCodes.OVERLAP) {
      return { ok: false, reason: BookingFailureReasons.TAKEN };
    }
    const isClosed = error.code === BookingErrorCodes.IN_THE_PAST || error.code === BookingErrorCodes.OUTSIDE_OPENING_HOURS;
    return { ok: false, reason: isClosed ? BookingFailureReasons.CLOSED : BookingFailureReasons.FAILED };
  }
}
