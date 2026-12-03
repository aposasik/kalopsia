/**
 * Το συμβόλαιο της σύνδεσης του ιδιοκτήτη. Η σελίδα σύνδεσης και ο φύλακας (guard) ξέρουν μόνο αυτό.
 * Ποιος απαντά (demo ή Supabase) ορίζεται στο main.ts, όπως και στα άλλα gateways.
 */
export abstract class AuthGateway {
  /** Στέλνει κωδικό 6 ψηφίων στο email. false αν το email δεν είναι λογαριασμός του μαγαζιού. */
  abstract sendCode(email: string): Promise<boolean>;
  /** Ελέγχει τον κωδικό. true μόνο αν είναι σωστός ΚΑΙ ο λογαριασμός είναι ιδιοκτήτης. */
  abstract verifyCode(email: string, code: string): Promise<boolean>;
  /** Είναι συνδεδεμένος ιδιοκτήτης αυτή τη στιγμή; */
  abstract isOwner(): Promise<boolean>;
  abstract signOut(): Promise<void>;
}
