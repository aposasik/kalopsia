import { OpeningHours } from "../data/salon-gateway";
import { salonParts } from "../domain/salon-time";

/** Αν το μαγαζί είναι ανοιχτό τη δοσμένη στιγμή, με βάση το ωράριο και το ρολόι της Σύρου. */
export function isOpenAt(hours: OpeningHours[], moment: Date): boolean {
  const inSyros = salonParts(moment);
  const today = hours.find((row) => row.weekday === inSyros.weekday);
  if (!today) {
    return false;
  }
  const minutesNow = inSyros.hour * 60 + inSyros.minute;
  return toMinutes(today.open) <= minutesNow && minutesNow < toMinutes(today.close);
}

function toMinutes(clock: string): number {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}
