/**
 * Χρονικό διάστημα [start, end): η αρχή μέσα, το τέλος έξω.
 */
export interface Interval {
  start: Date;
  end: Date;
}

/**
 * Ελέγχει αν δύο διαστήματα έχουν έστω μία κοινή στιγμή.
 * @param firstInterval Το πρώτο διάστημα
 * @param secondInterval Το δεύτερο διάστημα
 * @returns true αν τα δύο διαστήματα επικαλύπτονται
 */
export function overlaps(firstInterval: Interval, secondInterval: Interval): boolean {
  return (firstInterval.start < secondInterval.end && secondInterval.start < firstInterval.end);
}
