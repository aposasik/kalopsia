/** Πόσες ώρες πριν το ραντεβού ανοίγει το «Θα έρθω» (η πρώτη υπενθύμιση). */
export const ATTENDANCE_WINDOW_HOURS = 48;

const MILLISECONDS_IN_HOUR = 60 * 60 * 1000;

/**
 * Φαίνεται το «Θα έρθω»; Ο ίδιος κανόνας με τη confirm_my_attendance() της βάσης:
 * μελλοντικό ραντεβού, που αρχίζει μέσα στις επόμενες 48 ώρες.
 * @param start Η αρχή του ραντεβού
 * @param now Η τρέχουσα στιγμή
 */
export function isInAttendanceWindow(start: Date, now: Date): boolean {
  const msLeft = start.getTime() - now.getTime();
  return msLeft > 0 && msLeft <= ATTENDANCE_WINDOW_HOURS * MILLISECONDS_IN_HOUR;
}
