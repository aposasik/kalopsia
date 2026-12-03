import { Channel } from './request-gateway';

export type RequestStatus = 'new' | 'answered' | 'declined';

/** Ένα αίτημα όπως το βλέπει ο ιδιοκτήτης: με το όνομα της υπηρεσίας και τα στοιχεία του πελάτη. */
export interface OwnerRequest {
  id: string;
  serviceName: string;
  wish: string;
  preferred: string;
  channel: Channel;
  clientName: string;
  clientPhone: string;
  photoPath: string; // το όνομα του αρχείου στον κάδο selfies
  createdAt: Date;
  status: RequestStatus;
}

/** Το συμβόλαιο της λίστας αιτημάτων του ιδιοκτήτη. */
export abstract class OwnerRequestsGateway {
  /** Όλα τα αιτήματα, τα νεότερα πρώτα. */
  abstract load(): Promise<OwnerRequest[]>;
  /** Διεύθυνση που ανοίγει τη φωτογραφία για λίγα λεπτά. null αν δεν βγήκε. */
  abstract photoUrl(photoPath: string): Promise<string | null>;
  abstract setStatus(id: string, status: RequestStatus): Promise<boolean>;
  /** Σβήνει τη φωτογραφία ΚΑΙ το αίτημα (δικαίωμα διαγραφής του πελάτη). */
  abstract remove(request: OwnerRequest): Promise<boolean>;
  /** Καλεί το onNew όταν έρχεται νέο αίτημα. Επιστρέφει συνάρτηση που σταματά την παρακολούθηση. */
  abstract watchNew(onNew: () => void): () => void;
}
