import { Interval } from "../domain/interval";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Το συμβόλαιο των δεδομένων του μαγαζιού
 * Τι ζητά η εφαρμογή από «κάπου που έχει τα δεδομένα». Οι οθόνες και το store
 * ξέρουν μόνο αυτό. Ποιος απαντά (demo ή Supabase) ορίζεται στο main.ts.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/**
 * Γιατί δεν έγινε μια κράτηση.
 */
export enum BookingFailureReasons {
  /** Την ώρα την πρόλαβε άλλος. */
  TAKEN = "taken",
  /** Εκτός ωραρίου ή στο παρελθόν. */
  CLOSED = "closed",
  /** Οτιδήποτε άλλο. */
  FAILED = "failed",
}

/**
 * Η κατάσταση ενός ραντεβού όσο η σελίδα πληρωμής περιμένει την προκαταβολή.
 */
export enum PaymentStatuses {
  PENDING_PAYMENT = "pending_payment",
  CONFIRMED = "confirmed",
  EXPIRED = "expired",
}

export interface Service {
  id: string;
  name: string;
  /** Η τιμή σε λεπτά (€20 = 2000). */
  priceCents: number;
  durationMin: number;
  /** Το μέρος της τιμής που πληρώνεται από πριν (0.3 = 30%). */
  depositRate: number;
  /** true: δεν κλείνεται ώρα, ο πελάτης στέλνει αίτημα με selfie. */
  byRequest: boolean;
}

export interface Stylist {
  id: string;
  name: string;
}

/**
 * Μία γραμμή του ωραρίου. weekday όπως το getDay(): 0 = Κυριακή. Μέρα χωρίς γραμμή = κλειστά.
 */
export interface OpeningHours {
  weekday: number;
  /** Για παράδειγμα «10:00». */
  open: string;
  /** Για παράδειγμα «18:00». */
  close: string;
}

export interface Salon {
  services: Service[];
  stylists: Stylist[];
  hours: OpeningHours[];
}

export interface BookingRequest {
  serviceId: string;
  stylistId: string;
  start: Date;
  name: string;
  phone: string;
}

export type BookingResult =
  | { ok: true; id: string }
  | { ok: false; reason: BookingFailureReasons };

/**
 * Τα δεδομένα του μαγαζιού: τιμοκατάλογος, κομμωτές, πιασμένες ώρες και κράτηση.
 */
export abstract class SalonGateway {
  /**
   * Φέρνει υπηρεσίες, κομμωτές και ωράριο.
   */
  public abstract loadSalon(): Promise<Salon>;

  /**
   * Φέρνει τα πιασμένα διαστήματα ενός κομμωτή.
   * @param stylistId Ο κομμωτής
   * @param from Η αρχή του διαστήματος
   * @param to Το τέλος του διαστήματος
   */
  public abstract loadBusy(stylistId: string, from: Date, to: Date): Promise<Interval[]>;

  /**
   * Κλείνει ραντεβού.
   * @param request Τι, με ποιον, πότε και για ποιον
   */
  public abstract book(request: BookingRequest): Promise<BookingResult>;

  /**
   * Παρακολουθεί την κατάσταση ενός ραντεβού μέχρι να γίνει η πληρωμή.
   * Το demo απαντά «confirmed» μετά από ένα δευτερόλεπτο.
   * @param appointmentId Το ραντεβού
   * @param onChange Καλείται με κάθε νέα κατάσταση
   * @returns Η συνάρτηση που σταματά την παρακολούθηση
   */
  public watchStatus(appointmentId: string, onChange: (status: PaymentStatuses) => void): () => void {
    const timer = setTimeout(() => {
      if (appointmentId) {
        onChange(PaymentStatuses.CONFIRMED);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }
}
