const MILLISECONDS_IN_HOUR = 60 * 60 * 1000;

/**
 * Βρίσκει τις στιγμές που πρέπει να φύγει υπενθύμιση, με χρονική σειρά.
 * Όσες έχουν ήδη περάσει (πριν το now) δεν επιστρέφονται.
 * @param start Η αρχή του ραντεβού
 * @param now Η τρέχουσα στιγμή
 * @param hoursBefore Πόσες ώρες πριν το ραντεβού φεύγει κάθε υπενθύμιση
 * @returns Οι στιγμές των υπενθυμίσεων που είναι ακόμα μπροστά
 */
export function reminderTimes(start: Date, now: Date, hoursBefore: number[] = [48, 24]): Date[] {
  const times: Date[] = [];

  for (const hours of hoursBefore) {
    const time = new Date(start.getTime() - hours * MILLISECONDS_IN_HOUR);
    if (time > now) {
      times.push(time);
    }
  }
  return times;
}
