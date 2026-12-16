/**
 * Η σύνδεση του ιδιοκτήτη. Η σελίδα σύνδεσης και ο φύλακας (guard) ξέρουν μόνο αυτό.
 * Ποιος απαντά (demo ή Supabase) ορίζεται στο main.ts, όπως και στα άλλα gateways.
 */
export abstract class AuthGateway {
  /**
   * Στέλνει κωδικό 6 ψηφίων στο email.
   * @param email Το email του λογαριασμού
   * @returns false αν το email δεν είναι λογαριασμός του μαγαζιού
   */
  public abstract sendCode(email: string): Promise<boolean>;

  /**
   * Ελέγχει τον κωδικό.
   * @param email Το email όπου στάλθηκε ο κωδικός
   * @param code Τα 6 ψηφία
   * @returns true μόνο αν ο κωδικός είναι σωστός ΚΑΙ ο λογαριασμός είναι ιδιοκτήτης
   */
  public abstract verifyCode(email: string, code: string): Promise<boolean>;

  /**
   * Ελέγχει αν ο συνδεδεμένος είναι ιδιοκτήτης αυτή τη στιγμή.
   */
  public abstract isOwner(): Promise<boolean>;

  /**
   * Αποσυνδέει.
   */
  public abstract signOut(): Promise<void>;
}
