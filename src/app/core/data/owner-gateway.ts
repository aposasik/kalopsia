/**
 * Πότε τραβήχτηκε μια φωτογραφία μαλλιών.
 */
export enum HairPhotoKinds {
  BEFORE = "before",
  AFTER = "after",
}

/**
 * Οι καταστάσεις που ορίζει ο ιδιοκτήτης σε ένα ραντεβού (οι άλλες έρχονται από πληρωμή/πελάτη).
 */
export enum AppointmentStatuses {
  PENDING_PAYMENT = "pending_payment",
  CONFIRMED = "confirmed",
  DONE = "done",
  NO_SHOW = "no_show",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

export interface OwnerAppointment {
  id: string;
  status: AppointmentStatuses;
  stylistId: string;
  clientId: string | null;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  start: Date;
  endsAt: Date;
}

/** Μία γραμμή στη λίστα πελατών. */
export interface ClientSummary {
  id: string;
  name: string;
  phone: string;
}

/** Ό,τι αλλάζει ο ιδιοκτήτης στην καρτέλα. */
export interface ClientDetails {
  name: string;
  phone: string;
  /** Με αυτό το email ο πελάτης βρίσκει την καρτέλα του όταν συνδεθεί. Κενό = κανένα. */
  email: string;
  allergies: string;
  /** Κρυφές σημειώσεις του μαγαζιού. */
  notes: string;
  /** Συμβουλή φροντίδας: αυτή τη βλέπει ο πελάτης στο «My Hair». */
  careTip: string;
}

export interface ClientCard extends ClientDetails {
  id: string;
  appointments: OwnerAppointment[];
}

export interface FormulaZone {
  zone: string;
  shade: string;
  grams: number;
  developerVol: number;
  minutes: number;
}

export interface ColorFormula {
  id: string;
  clientId: string;
  version: number;
  createdAt: Date;
  zones: FormulaZone[];
}

export interface HairPhoto {
  id: string;
  clientId: string;
  appointmentId: string | null;
  kind: HairPhotoKinds;
  photoPath: string;
  url: string | null;
  /** true: ο πελάτης τη βλέπει στο «Τα μαλλιά μου». */
  isVisibleToClient: boolean;
  createdAt: Date;
}

/**
 * Τα δεδομένα που βλέπει μόνο ο ιδιοκτήτης: ημερολόγιο, καρτέλες πελατών, συνταγές βαφής και φωτογραφίες.
 */
export abstract class OwnerGateway {
  /**
   * Φέρνει τα ραντεβού ενός διαστήματος (μέρα ή εβδομάδα).
   * @param stylistId Ο κομμωτής· κενό id σημαίνει όλοι
   * @param from Η αρχή του διαστήματος
   * @param to Το τέλος του διαστήματος
   */
  public abstract appointments(stylistId: string, from: Date, to: Date): Promise<OwnerAppointment[]>;

  /**
   * Φέρνει την καρτέλα ενός πελάτη, με το ιστορικό των ραντεβού.
   * @param id Ο πελάτης
   */
  public abstract client(id: string): Promise<ClientCard>;

  /**
   * Φέρνει όλες τις εκδόσεις της συνταγής βαφής ενός πελάτη.
   * @param clientId Ο πελάτης
   */
  public abstract formulas(clientId: string): Promise<ColorFormula[]>;

  /**
   * Αποθηκεύει τις ζώνες ως νέα έκδοση της συνταγής.
   * @param clientId Ο πελάτης
   * @param zones Οι ζώνες της νέας έκδοσης
   * @returns true αν αποθηκεύτηκε
   */
  public abstract saveFormula(clientId: string, zones: FormulaZone[]): Promise<boolean>;

  /**
   * Φέρνει τις φωτογραφίες πριν/μετά ενός πελάτη, την καθεμία με προσωρινή (signed) διεύθυνση.
   * @param clientId Ο πελάτης
   */
  public abstract hairPhotos(clientId: string): Promise<HairPhoto[]>;

  /**
   * Ψάχνει πελάτες με όνομα ή κινητό. Κενή αναζήτηση = όλοι, αλφαβητικά.
   * @param search Κομμάτι από όνομα ή κινητό
   */
  public abstract clients(search: string): Promise<ClientSummary[]>;

  /**
   * Ανοίγει νέα καρτέλα (π.χ. για πελάτη που πήρε τηλέφωνο).
   * @param details Τα στοιχεία
   * @returns Το id της νέας καρτέλας, ή null αν η βάση αρνήθηκε (π.χ. το κινητό υπάρχει ήδη)
   */
  public abstract createClient(details: ClientDetails): Promise<string | null>;

  /**
   * Αποθηκεύει τα στοιχεία της καρτέλας.
   * @param clientId Ο πελάτης
   * @param details Τα νέα στοιχεία
   * @returns false αν η βάση αρνήθηκε (π.χ. κινητό ή email που υπάρχει σε άλλη καρτέλα)
   */
  public abstract saveClient(clientId: string, details: ClientDetails): Promise<boolean>;

  /**
   * Αλλάζει την κατάσταση ενός ραντεβού (έγινε / δεν ήρθε).
   * @param appointmentId Το ραντεβού
   * @param status Η νέα κατάσταση
   */
  public abstract setAppointmentStatus(appointmentId: string, status: AppointmentStatuses): Promise<boolean>;

  /**
   * Ανεβάζει φωτογραφία πριν/μετά στην καρτέλα (κρυφή από τον πελάτη μέχρι να την κάνει ορατή).
   * @param clientId Ο πελάτης
   * @param kind Πριν ή μετά
   * @param photo Η φωτογραφία (JPEG)
   */
  public abstract addHairPhoto(clientId: string, kind: HairPhotoKinds, photo: Blob): Promise<boolean>;

  /**
   * Κάνει μια φωτογραφία ορατή ή κρυφή για τον πελάτη.
   * @param photoId Η φωτογραφία
   * @param isVisible true = τη βλέπει
   */
  public abstract setPhotoVisible(photoId: string, isVisible: boolean): Promise<boolean>;
}
