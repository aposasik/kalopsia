/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Το συμβόλαιο του πελάτη
 * Η σύνδεση με κωδικό στο email και ό,τι βλέπει ο πελάτης για τον εαυτό του:
 * στοιχεία, ραντεβού, φωτογραφίες. Ποιος απαντά (demo ή Supabase) ορίζεται στο main.ts.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/**
 * Η κατάσταση ενός ραντεβού όπως τη βλέπει ο πελάτης.
 */
export enum ClientAppointmentStatuses {
  PENDING_PAYMENT = "pending_payment",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  NO_SHOW = "no_show",
  DONE = "done",
}

/**
 * Γιατί δεν δέθηκε ο λογαριασμός με καρτέλα πελάτη.
 */
export enum LinkFailureReasons {
  /** Το κινητό ανήκει σε καρτέλα με άλλο email: πρέπει να το διορθώσει το μαγαζί. */
  PHONE_TAKEN = "phone_taken",
  /** Οτιδήποτε άλλο. */
  FAILED = "failed",
}

/**
 * Τα στοιχεία του πελάτη. Χωρίς αλλεργίες και σημειώσεις: αυτά είναι του κομμωτηρίου.
 */
export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  email: string | null;
}

export interface ClientAppointment {
  id: string;
  start: Date;
  endsAt: Date;
  status: ClientAppointmentStatuses;
  depositCents: number;
  priceCents: number;
  serviceName: string;
  stylistName: string;
  /** Πότε πάτησε «Θα έρθω», ή null. */
  attendanceConfirmedAt: Date | null;
}

export interface ClientHairPhoto {
  id: string;
  kind: "before" | "after";
  /** Προσωρινό link για λίγα λεπτά, ή null αν δεν βγήκε. */
  url: string | null;
  createdAt: Date;
}

export type LinkResult = { ok: true; profile: ClientProfile } | { ok: false; reason: LinkFailureReasons };

/**
 * Ό,τι ζητά η εφαρμογή του πελάτη για τον λογαριασμό του.
 */
export abstract class ClientGateway {
  /**
   * Στέλνει κωδικό 6 ψηφίων. Άγνωστο email γίνεται νέος λογαριασμός.
   * @param email Το email του πελάτη
   * @returns false αν δεν στάλθηκε
   */
  public abstract sendCode(email: string): Promise<boolean>;

  /**
   * Ελέγχει τον κωδικό και συνδέει.
   * @param email Το email όπου στάλθηκε ο κωδικός
   * @param code Τα 6 ψηφία
   * @returns true αν ο κωδικός ήταν σωστός
   */
  public abstract verifyCode(email: string, code: string): Promise<boolean>;

  /**
   * Το email του συνδεδεμένου λογαριασμού, ή null αν δεν είναι κανείς συνδεδεμένος.
   */
  public abstract signedInEmail(): Promise<string | null>;

  /**
   * Αποσυνδέει.
   */
  public abstract signOut(): Promise<void>;

  /**
   * Η καρτέλα του συνδεδεμένου, ή null αν δεν έχει δέσει ακόμα όνομα και κινητό.
   */
  public abstract profile(): Promise<ClientProfile | null>;

  /**
   * Δένει τον λογαριασμό με καρτέλα (νέα ή του μαγαζιού) ή αλλάζει το όνομα.
   * @param name Το όνομα
   * @param phone Το κινητό, με ή χωρίς κενά
   */
  public abstract linkProfile(name: string, phone: string): Promise<LinkResult>;

  /**
   * Τα ραντεβού του, τα νεότερα πρώτα.
   */
  public abstract appointments(): Promise<ClientAppointment[]>;

  /**
   * Ακυρώνει ένα δικό του, μελλοντικό ραντεβού.
   * @param appointmentId Το ραντεβού
   * @returns false αν η βάση αρνήθηκε
   */
  public abstract cancel(appointmentId: string): Promise<boolean>;

  /**
   * «Θα έρθω»: επιβεβαιώνει ένα δικό του ραντεβού στις τελευταίες 48 ώρες.
   * @param appointmentId Το ραντεβού
   * @returns false αν η βάση αρνήθηκε
   */
  public abstract confirmAttendance(appointmentId: string): Promise<boolean>;

  /**
   * Οι φωτογραφίες πριν/μετά που το μαγαζί έκανε ορατές.
   */
  public abstract hairPhotos(): Promise<ClientHairPhoto[]>;

  /**
   * Η συμβουλή φροντίδας που έγραψε ο κομμωτής, ή κενό.
   */
  public abstract careTip(): Promise<string>;

  /**
   * Σβήνει την καρτέλα και τις φωτογραφίες και αποσυνδέει (GDPR).
   * @returns false αν η βάση αρνήθηκε
   */
  public abstract deleteMyData(): Promise<boolean>;
}
