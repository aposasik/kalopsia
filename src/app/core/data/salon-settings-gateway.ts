import { OpeningHours, Service, Stylist } from "./salon-gateway";

/**
 * Μια υπηρεσία όπως τη βλέπει ο ιδιοκτήτης: και οι κρυμμένες (ανενεργές) φαίνονται.
 */
export interface ServiceSettings extends Service {
  /** false: δεν φαίνεται στον πελάτη, αλλά μένει στα παλιά ραντεβού. */
  isActive: boolean;
}

/**
 * Ένας κομμωτής όπως τον βλέπει ο ιδιοκτήτης.
 */
export interface StylistSettings extends Stylist {
  isActive: boolean;
}

/**
 * Όλες οι ρυθμίσεις του μαγαζιού μαζί.
 */
export interface SalonSettings {
  services: ServiceSettings[];
  stylists: StylistSettings[];
  hours: OpeningHours[];
}

/**
 * Οι ρυθμίσεις του μαγαζιού: τιμοκατάλογος, κομμωτές, ωράριο. Τις αλλάζει μόνο ο ιδιοκτήτης.
 * Τίποτα δεν σβήνεται: μια υπηρεσία ή ένας κομμωτής «κρύβεται», γιατί τα παλιά ραντεβού τους χρειάζονται.
 */
export abstract class SalonSettingsGateway {
  /**
   * Φέρνει όλες τις ρυθμίσεις, μαζί με τα κρυμμένα.
   */
  public abstract load(): Promise<SalonSettings>;

  /**
   * Αποθηκεύει μια υπηρεσία. Κενό id = νέα.
   * @param service Η υπηρεσία
   * @returns true αν αποθηκεύτηκε
   */
  public abstract saveService(service: ServiceSettings): Promise<boolean>;

  /**
   * Αποθηκεύει έναν κομμωτή. Κενό id = νέος.
   * @param stylist Ο κομμωτής
   * @returns true αν αποθηκεύτηκε
   */
  public abstract saveStylist(stylist: StylistSettings): Promise<boolean>;

  /**
   * Αποθηκεύει όλη την εβδομάδα μαζί. Μέρα που λείπει = κλειστά.
   * @param hours Οι ανοιχτές μέρες
   * @returns true αν αποθηκεύτηκε
   */
  public abstract saveHours(hours: OpeningHours[]): Promise<boolean>;
}
