/**
 * Πού θέλει ο πελάτης να πάρει την απάντηση.
 */
export enum ReplyChannels {
  VIBER = "viber",
  WHATSAPP = "whatsapp",
  PHONE = "phone",
}

/**
 * Γιατί δεν στάλθηκε ένα αίτημα.
 */
export enum RequestFailureReasons {
  /** Δεν ανέβηκε η φωτογραφία. */
  UPLOAD = "upload",
  /** Δεν αποθηκεύτηκε το αίτημα. */
  FAILED = "failed",
}

export interface SelfieRequest {
  serviceId: string;
  /** Τι θέλει να κάνει ο πελάτης. */
  wish: string;
  /** Ποιες μέρες και ώρες βολεύουν τον πελάτη. */
  preferred: string;
  /** Πού θέλει ο πελάτης την απάντηση. */
  channel: ReplyChannels;
  name: string;
  phone: string;
  /** Ο πελάτης συμφώνησε να σταλεί η φωτογραφία στο μαγαζί. */
  consent: boolean;
}

export type RequestResult = { ok: true } | { ok: false; reason: RequestFailureReasons };

/**
 * Στέλνει αίτημα με selfie για υπηρεσία που δεν κλείνεται αμέσως.
 */
export abstract class RequestGateway {
  /**
   * Ανεβάζει τη φωτογραφία και αποθηκεύει το αίτημα.
   * @param request Τα στοιχεία του αιτήματος
   * @param photo Η selfie
   */
  public abstract send(request: SelfieRequest, photo: Blob): Promise<RequestResult>;
}
