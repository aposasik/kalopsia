import { inject, Injectable } from "@angular/core";

import { AuthGateway } from "./auth-gateway";
import { SUPABASE } from "./supabase";

/** Ο ρόλος του ιδιοκτήτη, στο app_metadata (μόνο ο server μπορεί να τον αλλάξει). */
const OWNER_ROLE = "owner";

/**
 * Η σύνδεση του ιδιοκτήτη με κωδικό στο email (Supabase Auth OTP).
 */
@Injectable()
export class SupabaseAuthGateway extends AuthGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Στέλνει τον κωδικό. shouldCreateUser: false → άγνωστο email ΔΕΝ γίνεται νέος λογαριασμός.
   */
  public async sendCode(email: string): Promise<boolean> {
    const { error } = await this.db.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    return !error;
  }

  /**
   * Ελέγχει τον κωδικό και μετά ότι ο λογαριασμός είναι ιδιοκτήτης.
   */
  public async verifyCode(email: string, code: string): Promise<boolean> {
    const { error } = await this.db.auth.verifyOtp({ email, token: code, type: "email" });
    return !error && (await this.isOwner());
  }

  /**
   * Ο ίδιος έλεγχος με την is_owner() της βάσης. Εδώ είναι μόνο για την οθόνη: την ασφάλεια την κάνει η βάση.
   */
  public async isOwner(): Promise<boolean> {
    const { data } = await this.db.auth.getSession();
    return data.session?.user.app_metadata?.["role"] === OWNER_ROLE;
  }

  /**
   * Αποσυνδέει και ξεχνά τη συνεδρία.
   */
  public async signOut(): Promise<void> {
    await this.db.auth.signOut();
  }
}