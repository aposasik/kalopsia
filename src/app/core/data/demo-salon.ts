import { Injectable } from "@angular/core";

import { Interval, overlaps } from "../domain/interval";
import {
  BookingFailureReasons,
  BookingRequest,
  BookingResult,
  OpeningHours,
  Salon,
  SalonGateway,
  Service,
  Stylist,
} from "./salon-gateway";
import { SalonSettings } from "./salon-settings-gateway";
import { salonParts, salonWallTime } from "../domain/salon-time";

/**
 * Ο τιμοκατάλογος του demo: οι πραγματικές υπηρεσίες και τιμές του μαγαζιού, από το δημόσιο προφίλ του (Treatwell).
 * Τα τρία πρώτα τα χρησιμοποιούν τα τεστ (απλή υπηρεσία, μεγάλη υπηρεσία, υπηρεσία με αίτημα).
 */
export const SERVICES: Service[] = [
  { id: "cut", name: "Κούρεμα αντρικό", priceCents: 2000, durationMin: 30, depositRate: 0.3, byRequest: false },
  { id: "color", name: "Βαφή ρίζα", priceCents: 4000, durationMin: 135, depositRate: 0.3, byRequest: false },
  { id: "balayage", name: "Balayage / Babylights", priceCents: 9000, durationMin: 180, depositRate: 0.3, byRequest: true },
  { id: "cut-blowdry", name: "Κούρεμα φορμάρισμα", priceCents: 4500, durationMin: 60, depositRate: 0.3, byRequest: false },
  { id: "color-full", name: "Βαφή όλο", priceCents: 5000, durationMin: 135, depositRate: 0.3, byRequest: false },
  { id: "gloss", name: "Ρεφλέ", priceCents: 3000, durationMin: 45, depositRate: 0.3, byRequest: false },
  { id: "styling", name: "Χτένισμα", priceCents: 2000, durationMin: 30, depositRate: 0.3, byRequest: false },
  { id: "evening", name: "Βραδινό χτένισμα", priceCents: 5000, durationMin: 45, depositRate: 0.3, byRequest: false },
  { id: "mask", name: "Μάσκα ενυδάτωσης / θρέψης", priceCents: 1500, durationMin: 60, depositRate: 0.3, byRequest: false },
  { id: "beard", name: "Trimming μούσι", priceCents: 700, durationMin: 15, depositRate: 0.3, byRequest: false },
];

/** Η ομάδα του μαγαζιού. */
export const STYLISTS: Stylist[] = [
  { id: "dimitrianos", name: "Δημητριανός" },
  { id: "eleni", name: "Ελένη" },
  { id: "ioanna", name: "Ιωάννα" },
];

/**
 * Το πραγματικό ωράριο: Τρίτη 12–21, Τετάρτη 9–19, Πέμπτη 9–17, Παρασκευή 9–18, Σάββατο 9–19.
 * Κυριακή (0) και Δευτέρα (1) δεν έχουν γραμμή: κλειστά.
 */
export const HOURS: OpeningHours[] = [
  { weekday: 2, open: "12:00", close: "21:00" },
  { weekday: 3, open: "09:00", close: "19:00" },
  { weekday: 4, open: "09:00", close: "17:00" },
  { weekday: 5, open: "09:00", close: "18:00" },
  { weekday: 6, open: "09:00", close: "19:00" },
];

const MILLISECONDS_IN_MINUTE = 60_000;

/**
 * Δίνει τη μέρα στην ώρα που ζητήθηκε, σε ώρα Σύρου (όπως η αληθινή βάση).
 */
const atHour = (day: Date, hour: number): Date => {
  const inSyros = salonParts(day);
  return salonWallTime(inSyros.year, inSyros.monthIndex, inSyros.day, hour, 0);
};

/**
 * Οι ρυθμίσεις του demo στη μνήμη. Τις διαβάζει η κράτηση (μόνο τα ενεργά) και τις αλλάζει η σελίδα ρυθμίσεων,
 * οπότε μια αλλαγή του ιδιοκτήτη φαίνεται αμέσως στον πελάτη, όπως με την αληθινή βάση.
 */
export const demoSalonState: SalonSettings = {
  services: SERVICES.map((service) => ({ ...service, isActive: true })),
  stylists: STYLISTS.map((stylist) => ({ ...stylist, isActive: true })),
  hours: [...HOURS],
};

/**
 * Η demo «βάση»: ζει στη μνήμη και χάνεται με το F5. Συμπεριφέρεται όπως η αληθινή.
 */
@Injectable()
export class DemoSalonGateway extends SalonGateway {
  private readonly booked: { stylistId: string; slot: Interval }[] = [];

  /**
   * Δίνει τον σταθερό τιμοκατάλογο, τους κομμωτές και το ωράριο.
   */
  public async loadSalon(): Promise<Salon> {
    return {
      services: demoSalonState.services
        .filter((service) => service.isActive)
        .map(({ isActive: _isActive, ...service }) => service),
      stylists: demoSalonState.stylists
        .filter((stylist) => stylist.isActive)
        .map(({ id, name }) => ({ id, name })),
      hours: [...demoSalonState.hours],
    };
  }

  /**
   * Ο πρώτος κομμωτής είναι κλεισμένος 12:00–14:00 και οι άλλοι 10:00–11:00 κάθε μέρα, συν ό,τι κλείστηκε τώρα.
   */
  public async loadBusy(stylistId: string, from: Date, to: Date): Promise<Interval[]> {
    const busy: Interval[] = [];
    for (
      let day = new Date(from);
      day < to;
      day = atHour(day, 24)
    ) {
      busy.push(
        stylistId === STYLISTS[0].id
          ? { start: atHour(day, 12), end: atHour(day, 14) }
          : { start: atHour(day, 10), end: atHour(day, 11) },
      );
    }
    return [...busy, ...this.booked.filter((bookedSlot) => bookedSlot.stylistId === stylistId).map((bookedSlot) => bookedSlot.slot)];
  }

  /**
   * Κλείνει στη μνήμη, με τον ίδιο κανόνα επικάλυψης με το EXCLUDE της βάσης.
   */
  public async book(request: BookingRequest): Promise<BookingResult> {
    const service = demoSalonState.services.find((salonService) => salonService.id === request.serviceId);
    if (!service) {
      return { ok: false, reason: BookingFailureReasons.FAILED };
    }
    const slot: Interval = {
      start: request.start,
      end: new Date(request.start.getTime() + service.durationMin * MILLISECONDS_IN_MINUTE),
    };
    const day = atHour(request.start, 0);
    const busy = await this.loadBusy(request.stylistId, day, atHour(request.start, 24));
    if (busy.some((busySlot) => overlaps(busySlot, slot))) {
      return { ok: false, reason: BookingFailureReasons.TAKEN };
    }
    this.booked.push({ stylistId: request.stylistId, slot });
    return { ok: true, id: `demo-${this.booked.length}` };
  }
}
