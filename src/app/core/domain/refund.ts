/**
 * Το ποσό από το οποίο κρατά μέρος το μαγαζί, στη μερική επιστροφή.
 */
export enum RefundBases {
  DEPOSIT = "deposit",
  PRICE = "price",
}

/**
 * Ο κανόνας ακύρωσης ως δεδομένα: αλλάζει χωρίς να αγγίξεις τη συνάρτηση.
 */
export interface CancellationPolicy {
  /** Από τόσες ώρες και πάνω: όλη η προκαταβολή πίσω. */
  fullRefundHours: number;
  /** Από τόσες ώρες και πάνω: μερική επιστροφή. */
  partialRefundHours: number;
  /** Τι μέρος κρατά το μαγαζί στη μερική επιστροφή (0.25 = 1/4). */
  keepFraction: number;
  /** Το ποσό πάνω στο οποίο υπολογίζεται αυτό που κρατιέται. */
  keepOf: RefundBases;
}

export const KALOPSIA_POLICY: CancellationPolicy = {
  fullRefundHours: 48,
  partialRefundHours: 24,
  keepFraction: 0.25,
  keepOf: RefundBases.DEPOSIT,
};

/**
 * Υπολογίζει πόσα λεπτά επιστρέφονται στον πελάτη. Ποτέ κάτω από 0.
 * @param depositCents Η προκαταβολή που πληρώθηκε, σε λεπτά
 * @param priceCents Η πλήρης τιμή της υπηρεσίας, σε λεπτά
 * @param hoursBefore Πόσες ώρες μένουν μέχρι το ραντεβού
 * @param policy Ο κανόνας ακύρωσης του μαγαζιού
 * @returns Η επιστροφή σε λεπτά
 */
export function refundFor(
  depositCents: number,
  priceCents: number,
  hoursBefore: number,
  policy: CancellationPolicy,
): number {
  if (hoursBefore >= policy.fullRefundHours) {
    return depositCents;
  }

  if (hoursBefore >= policy.partialRefundHours) {
    const base = policy.keepOf === RefundBases.DEPOSIT ? depositCents : priceCents;
    // Στρογγυλό σε ολόκληρα λεπτά, όπως το refund-deposit του server (αλλιώς 1350 → 1012,5).
    return Math.max(0, depositCents - Math.round(base * policy.keepFraction));
  }
  return 0;
}
