import { ReplyChannels } from "./request-gateway";

/**
 * Σε ποιο σημείο είναι ένα αίτημα με selfie.
 */
export enum RequestStatuses {
  NEW = "new",
  ANSWERED = "answered",
  DECLINED = "declined",
  /** Ο ιδιοκτήτης το ενέκρινε και έστειλε link πληρωμής για την προκαταβολή. */
  APPROVED = "approved",
}

/**
 * Ένα αίτημα όπως το βλέπει ο ιδιοκτήτης: με το όνομα της υπηρεσίας και τα στοιχεία του πελάτη.
 */
export interface OwnerRequest {
  id: string;
  serviceName: string;
  wish: string;
  preferred: string;
  channel: ReplyChannels;
  clientName: string;
  clientPhone: string;
  /** Το όνομα του αρχείου στον κάδο selfies. */
  photoPath: string;
  createdAt: Date;
  status: RequestStatuses;
}

/**
 * Τι γυρίζει η έγκριση: το link πληρωμής (null αν δεν έχει στηθεί ακόμα πάροχος πληρωμών) και η προκαταβολή.
 */
export interface ApprovedRequest {
  url: string | null;
  depositCents: number;
}

/**
 * Η λίστα αιτημάτων του ιδιοκτήτη.
 */
export abstract class OwnerRequestsGateway {
  /**
   * Φέρνει όλα τα αιτήματα, τα νεότερα πρώτα.
   */
  public abstract load(): Promise<OwnerRequest[]>;

  /**
   * Φτιάχνει διεύθυνση που ανοίγει τη φωτογραφία για λίγα λεπτά.
   * @param photoPath Το όνομα του αρχείου στον κάδο
   * @returns Η διεύθυνση, ή null αν δεν βγήκε
   */
  public abstract photoUrl(photoPath: string): Promise<string | null>;

  /**
   * Αλλάζει την κατάσταση ενός αιτήματος.
   * @param id Το αίτημα
   * @param status Η νέα κατάσταση
   * @returns true αν αποθηκεύτηκε
   */
  public abstract setStatus(id: string, status: RequestStatuses): Promise<boolean>;

  /**
   * Εγκρίνει το αίτημα και φτιάχνει link πληρωμής για την προκαταβολή. Το ποσό το βγάζει ο server από τη βάση.
   * @param id Το αίτημα
   * @returns Το link και το ποσό, ή null αν δεν εγκρίθηκε
   */
  public abstract approve(id: string): Promise<ApprovedRequest | null>;

  /**
   * Σβήνει τη φωτογραφία ΚΑΙ το αίτημα (δικαίωμα διαγραφής του πελάτη).
   * @param request Το αίτημα
   * @returns true αν σβήστηκαν και τα δύο
   */
  public abstract remove(request: OwnerRequest): Promise<boolean>;

  /**
   * Καλεί το onNew όποτε έρχεται νέο αίτημα.
   * @param onNew Καλείται για κάθε νέο αίτημα
   * @returns Η συνάρτηση που σταματά την παρακολούθηση
   */
  public abstract watchNew(onNew: () => void): () => void;
}
