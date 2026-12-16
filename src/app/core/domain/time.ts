const MILLISECONDS_IN_HOUR = 1000 * 60 * 60;

/**
 * Υπολογίζει πόσες ώρες απέχει το ραντεβού από το «τώρα».
 * @param start Η αρχή του ραντεβού
 * @param now Η τρέχουσα στιγμή
 * @returns Οι ώρες που μένουν· αρνητικό αν το ραντεβού έχει ήδη αρχίσει
 */
export function hoursBefore(start: Date, now: Date): number {
  const diffInMs = start.getTime() - now.getTime();
  return diffInMs / MILLISECONDS_IN_HOUR;
}
