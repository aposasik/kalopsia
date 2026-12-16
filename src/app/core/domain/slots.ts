import { Interval, overlaps } from "./interval";

const MILLISECONDS_IN_MINUTE = 60_000;

/**
 * Από τι υπολογίζονται οι ελεύθερες ώρες ενός κομμωτή μια μέρα.
 */
export interface SlotQuery {
  /** Πότε δουλεύει ο κομμωτής εκείνη τη μέρα. */
  open: Interval;
  /** Τα ραντεβού που έχει ήδη. */
  busy: Interval[];
  /** Πόσο κρατά η υπηρεσία. */
  durationMin: number;
  /** Κάθε πόσα λεπτά προτείνεται ώρα (30 = 10:00, 10:30, 11:00…). */
  stepMin: number;
}

/**
 * Βρίσκει τις ώρες έναρξης όπου χωράει ολόκληρη η υπηρεσία, με χρονική σειρά.
 * @param query Το ωράριο, τα πιασμένα διαστήματα και η διάρκεια της υπηρεσίας
 * @returns Οι ελεύθερες ώρες έναρξης
 */
export function freeSlots(query: SlotQuery): Date[] {
  const { open, busy, durationMin, stepMin } = query;
  const freeSlots: Date[] = [];
  const totalMinutes = (open.end.getTime() - open.start.getTime()) / MILLISECONDS_IN_MINUTE;

  for (let minutesFromOpening = 0; minutesFromOpening <= totalMinutes; minutesFromOpening += stepMin) {
    const slotStart = new Date(open.start.getTime() + minutesFromOpening * MILLISECONDS_IN_MINUTE);
    const slotEnd = new Date(slotStart.getTime() + durationMin * MILLISECONDS_IN_MINUTE);

    if (slotEnd <= open.end && !busy.some((busySlot) => overlaps({ start: slotStart, end: slotEnd }, busySlot))) {
      freeSlots.push(slotStart);
    }
  }
  return freeSlots;
}
