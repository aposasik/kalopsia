import { Injectable } from "@angular/core";

import { AuthGateway } from "./auth-gateway";

/**
 * Demo: όποιο email, κωδικός 123456. Η σύνδεση ζει στη μνήμη και χάνεται με το F5.
 */
@Injectable()
export class DemoAuthGateway extends AuthGateway {
  public static readonly CODE = "123456";
  private isSignedIn = false;

  /**
   * Δέχεται κάθε διεύθυνση με @.
   */
  public async sendCode(email: string): Promise<boolean> {
    return email.includes("@");
  }

  /**
   * Δέχεται μόνο τον κωδικό του demo.
   */
  public async verifyCode(_email: string, code: string): Promise<boolean> {
    this.isSignedIn = code === DemoAuthGateway.CODE;
    return this.isSignedIn;
  }

  /**
   * Ιδιοκτήτης στο demo είναι όποιος έδωσε τον κωδικό.
   */
  public async isOwner(): Promise<boolean> {
    return this.isSignedIn;
  }

  /**
   * Ξεχνά τη σύνδεση.
   */
  public async signOut(): Promise<void> {
    this.isSignedIn = false;
  }
}