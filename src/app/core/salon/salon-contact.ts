/**
 * Τα στοιχεία επικοινωνίας του μαγαζιού, σε ένα σημείο.
 * Στο demo είναι ψεύτικα· τα πραγματικά μπαίνουν εδώ πριν βγει η εφαρμογή.
 */
export const SALON_CONTACT = {
  /** Μορφή E.164, χωρίς κενά: χρησιμοποιείται σε tel:, Viber και WhatsApp. */
  phone: "+302281000000",
  mapsUrl: "https://maps.google.com/?q=Kalopsia+Ermoupoli+Syros",
} as const;

/**
 * Δημόσια στοιχεία του μαγαζιού (από το προφίλ του στο Treatwell): βαθμολογία και μάρκες προϊόντων.
 */
export const SALON_FACTS = {
  rating: 4.9,
  reviewCount: 125,
  brands: ["Moroccanoil", "Kevin Murphy", "Oway", "PH Formula"],
} as const;

/** Οι τρεις σύνδεσμοι «Μίλα μας» από τον ίδιο αριθμό. */
export function contactLinks(phone: string): { call: string; viber: string; whatsapp: string } {
  const digits = phone.replace(/[^\d]/g, "");
  return {
    call: `tel:${phone}`,
    viber: `viber://chat?number=%2B${digits}`,
    whatsapp: `https://wa.me/${digits}`,
  };
}
