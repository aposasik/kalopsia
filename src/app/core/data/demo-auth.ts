import { Injectable } from '@angular/core';

import { AuthGateway } from './auth-gateway';

/** Demo: όποιο email, κωδικός 123456. Η σύνδεση ζει στη μνήμη και χάνεται με το F5. */
@Injectable()
export class DemoAuthGateway extends AuthGateway {
  static readonly CODE = '123456';
  private signedIn = false;

  async sendCode(email: string): Promise<boolean> {
    return email.includes('@');
  }

  async verifyCode(_email: string, code: string): Promise<boolean> {
    this.signedIn = code === DemoAuthGateway.CODE;
    return this.signedIn;
  }

  async isOwner(): Promise<boolean> {
    return this.signedIn;
  }

  async signOut(): Promise<void> {
    this.signedIn = false;
  }
}