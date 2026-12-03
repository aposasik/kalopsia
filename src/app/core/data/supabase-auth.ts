import { inject, Injectable } from '@angular/core';

import { AuthGateway } from './auth-gateway';
import { SUPABASE } from './supabase';

@Injectable()
export class SupabaseAuthGateway extends AuthGateway {
  private readonly db = inject(SUPABASE);

  async sendCode(email: string): Promise<boolean> {
    // shouldCreateUser: false → άγνωστο email ΔΕΝ γίνεται νέος λογαριασμός.
    const { error } = await this.db.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    return !error;
  }

  async verifyCode(email: string, code: string): Promise<boolean> {
    const { error } = await this.db.auth.verifyOtp({ email, token: code, type: 'email' });
    return !error && (await this.isOwner());
  }

  async isOwner(): Promise<boolean> {
    const { data } = await this.db.auth.getSession();
    // Ο ίδιος έλεγχος με την is_owner() της βάσης. Εδώ είναι μόνο για την οθόνη: την ασφάλεια την κάνει η βάση.
    return data.session?.user.app_metadata?.['role'] === 'owner';
  }

  async signOut(): Promise<void> {
    await this.db.auth.signOut();
  }
}