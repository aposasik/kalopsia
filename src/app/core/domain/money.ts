/** Πόσα λεπτά έχει ένα ευρώ. */
const CENTS_PER_EURO = 100;

/**
 * Γράφει τα λεπτά ως ευρώ, με τον ελληνικό τρόπο (12,50 €).
 * @param cents Το ποσό σε λεπτά
 * @returns Το ποσό για την οθόνη
 */
export function formatEuro(cents: number): string {
  return (cents / CENTS_PER_EURO).toFixed(2).replace(".", ",") + " €";
}

/**
 * Διαβάζει ό,τι έγραψε ο ιδιοκτήτης («12,50», «12.5», «12») και το κάνει λεπτά.
 * @param text Το ποσό σε ευρώ
 * @returns Τα λεπτά, ή null αν δεν είναι θετικός αριθμός
 */
export function parseEuroToCents(text: string): number | null {
  const euros = Number(text.trim().replace(",", "."));
  if (!text.trim() || !Number.isFinite(euros) || euros < 0) {
    return null;
  }
  return Math.round(euros * CENTS_PER_EURO);
}
