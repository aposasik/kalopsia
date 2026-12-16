/**
 * Υπολογίζει την προκαταβολή μιας υπηρεσίας, σε λεπτά.
 * @param priceCents Η τιμή της υπηρεσίας σε λεπτά (€40 = 4000)
 * @param rate Το μέρος της τιμής που πληρώνεται από πριν, από 0 έως 1 (0.3 = 30%)
 * @returns Η προκαταβολή, στρογγυλεμένη σε ακέραιο λεπτό
 */
export function depositFor(priceCents: number, rate: number): number {
  if (rate < 0 || rate > 1) {
    throw new RangeError("Rate must be between 0 and 1");
  }
  const deposit = priceCents * rate;
  return Math.round(deposit);
}
