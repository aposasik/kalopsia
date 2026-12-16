import { AppointmentStatuses } from "../../core/data/owner-gateway";

/** Οι λέξεις για κάθε κατάσταση ραντεβού, στις οθόνες του ιδιοκτήτη (ημερολόγιο, καρτέλα πελάτη). */
export const STATUS_LABELS: Record<AppointmentStatuses, string> = {
  [AppointmentStatuses.PENDING_PAYMENT]: "Περιμένει πληρωμή",
  [AppointmentStatuses.CONFIRMED]: "Επιβεβαιωμένο",
  [AppointmentStatuses.DONE]: "Έγινε",
  [AppointmentStatuses.NO_SHOW]: "Δεν ήρθε",
  [AppointmentStatuses.CANCELLED]: "Ακυρώθηκε",
  [AppointmentStatuses.EXPIRED]: "Έληξε",
};
