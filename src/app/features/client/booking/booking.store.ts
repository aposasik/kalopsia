import { computed, inject } from "@angular/core";
import { patchState, signalStore, withComputed, withMethods, withState } from "@ngrx/signals";

import {
  BookingFailureReasons,
  BookingResult,
  OpeningHours,
  SalonGateway,
  Service,
  Stylist,
} from "../../../core/data/salon-gateway";
import { depositFor } from "../../../core/domain/deposit";
import { Interval } from "../../../core/domain/interval";
import { salonParts, salonWallTime } from "../../../core/domain/salon-time";
import { freeSlots } from "../../../core/domain/slots";

/** Κάθε πόσα λεπτά προτείνεται ώρα έναρξης. */
export const STEP_MIN = 30;
/** Πόσες μέρες μπροστά μπορεί να κλείσει ο πελάτης. */
export const DAYS_AHEAD = 30;

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Η κατάσταση (state) της οθόνης κράτησης
 * ═══════════════════════════════════════════════════════════════════════════
 */

interface BookingState {
  services: Service[];
  stylists: Stylist[];
  hours: OpeningHours[];
  /** Τα πιασμένα διαστήματα του επιλεγμένου κομμωτή, για τις μέρες της οθόνης. */
  busy: Interval[];
  /** Οι μέρες της οθόνης, η καθεμία στα μεσάνυχτα. */
  days: Date[];
  service: Service | null;
  stylist: Stylist | null;
  day: Date | null;
  slot: Date | null;
}

const initialState: BookingState = {
  services: [],
  stylists: [],
  hours: [],
  busy: [],
  days: [],
  service: null,
  stylist: null,
  day: null,
  slot: null,
};

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Βοηθητικές (καθαρές συναρτήσεις: τεστάρονται χωρίς Angular)
 * ═══════════════════════════════════════════════════════════════════════════
 */

/**
 * Δίνει τις επόμενες μέρες, την καθεμία στα μεσάνυχτα της Σύρου (όχι του κινητού: βλ. salon-time.ts).
 * @param from Η πρώτη μέρα
 * @param count Πόσες μέρες
 */
export function nextDays(from: Date, count: number): Date[] {
  const today = salonParts(from);
  return Array.from({ length: count }, (_, dayIndex) =>
    salonWallTime(today.year, today.monthIndex, today.day + dayIndex, 0, 0),
  );
}

/**
 * Βρίσκει πότε είναι ανοιχτό το μαγαζί μια μέρα.
 * @param hours Το ωράριο
 * @param day Η μέρα
 * @returns Το διάστημα που είναι ανοιχτά, ή null αν είναι κλειστά
 */
export function openOn(hours: OpeningHours[], day: Date): Interval | null {
  const dayInSyros = salonParts(day);
  const hoursRow = hours.find((openingHours) => openingHours.weekday === dayInSyros.weekday);
  if (!hoursRow) {
    return null;
  }
  const atTime = (hoursAndMinutes: string): Date => {
    const [hourPart, minutePart] = hoursAndMinutes.split(":").map(Number);
    return salonWallTime(dayInSyros.year, dayInSyros.monthIndex, dayInSyros.day, hourPart, minutePart);
  };
  return { start: atTime(hoursRow.open), end: atTime(hoursRow.close) };
}

/**
 * Βρίσκει τις ελεύθερες ώρες έναρξης μιας υπηρεσίας μια μέρα. Κλειστή μέρα: καμία.
 */
export function slotsFor(
  service: Service,
  hours: OpeningHours[],
  busy: Interval[],
  day: Date,
): Date[] {
  const open = openOn(hours, day);
  return open ? freeSlots({ open, busy, durationMin: service.durationMin, stepMin: STEP_MIN }) : [];
}

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Το store
 * ═══════════════════════════════════════════════════════════════════════════
 */

/**
 * Η ροή της κράτησης: υπηρεσία → κομμωτής → μέρα → ώρα → όνομα και τηλέφωνο.
 */
export const BookingStore = signalStore(
  withState(initialState),
  withComputed(({ service, stylist, hours, busy, day, slot }) => ({
    depositCents: computed(() => {
      const selectedService = service();
      return selectedService ? depositFor(selectedService.priceCents, selectedService.depositRate) : 0;
    }),
    slots: computed(() => {
      const selectedService = service();
      const selectedDay = day();
      return selectedService && stylist() && selectedDay ? slotsFor(selectedService, hours(), busy(), selectedDay) : [];
    }),
    canConfirm: computed(() => !!(service() && stylist() && day() && slot())),
  })),
  withMethods((store, gateway = inject(SalonGateway)) => {
    const loadBusy = async (stylist: Stylist): Promise<void> => {
      const days = store.days();
      const busy = await gateway.loadBusy(
        stylist.id,
        days[0],
        nextDays(days[days.length - 1], 2)[1],
      );
      patchState(store, { busy });
    };
    return {
      /**
       * Φέρνει τιμοκατάλογο, κομμωτές και ωράριο. Το today μπαίνει απ' έξω για να τεστάρεται.
       */
      async load(today = new Date()): Promise<void> {
        const salon = await gateway.loadSalon();
        patchState(store, { ...salon, days: nextDays(today, DAYS_AHEAD) });
      },
      /**
       * Διαλέγει υπηρεσία και ξεχνά την ώρα που είχε διαλεχτεί.
       */
      selectService(service: Service): void {
        patchState(store, { service, slot: null });
      },
      /**
       * Διαλέγει κομμωτή και φέρνει τα πιασμένα του.
       */
      async selectStylist(stylist: Stylist): Promise<void> {
        patchState(store, { stylist, slot: null, busy: [] });
        await loadBusy(stylist);
      },
      /**
       * Διαλέγει μέρα και ξεχνά την ώρα που είχε διαλεχτεί.
       */
      selectDay(day: Date): void {
        patchState(store, { day, slot: null });
      },
      /**
       * Διαλέγει ώρα έναρξης.
       */
      selectSlot(slot: Date): void {
        patchState(store, { slot });
      },
      /**
       * Στέλνει την κράτηση. Αν την ώρα την πρόλαβε άλλος, ξαναφέρνει τα πιασμένα για να φύγει από τη λίστα.
       */
      async book(name: string, phone: string): Promise<BookingResult> {
        const service = store.service();
        const stylist = store.stylist();
        const slot = store.slot();
        if (!service || !stylist || !slot) {
          return { ok: false, reason: BookingFailureReasons.FAILED };
        }
        const result = await gateway.book({
          serviceId: service.id,
          stylistId: stylist.id,
          start: slot,
          name,
          phone,
        });
        if (result.ok) {
          patchState(store, { service: null, stylist: null, day: null, slot: null, busy: [] });
        }
        else if (result.reason === BookingFailureReasons.TAKEN) {
          patchState(store, { slot: null });
          await loadBusy(stylist);
        }
        return result;
      },
    };
  }),
);
