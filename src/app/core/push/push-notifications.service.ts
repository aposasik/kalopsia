import { inject, Injectable, signal } from "@angular/core";
import { Router } from "@angular/router";
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";

/**
 * Οι ειδοποιήσεις (push) του κινητού: άδεια, κωδικός συσκευής και άνοιγμα της σελίδας μιας ειδοποίησης.
 */
@Injectable({ providedIn: "root" })
export class PushNotificationsService {
  private readonly router = inject(Router);
  public readonly token = signal<string | null>(null);

  /**
   * Ζητά άδεια και καταχωρεί τη συσκευή (μόνο στο κινητό).
   * @returns true αν επιτρέπονται οι ειδοποιήσεις
   */
  public async enable(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }

    await PushNotifications.addListener("registration", (token) => this.saveToken(token.value));
    await PushNotifications.addListener("pushNotificationActionPerformed", (action) =>
      this.router.navigateByUrl(action.notification.data?.route ?? "/home"),
    );

    let permission = await PushNotifications.checkPermissions();
    if (permission.receive === "prompt") {
      permission = await PushNotifications.requestPermissions();
    }
    if (permission.receive === "granted") {
      await PushNotifications.register();
      return true;
    }
    return false;
  }

  /**
   * Κρατά τον κωδικό της συσκευής. TODO: να γράφεται στη βάση (device_tokens) για τις υπενθυμίσεις.
   */
  private saveToken(token: string): void {
    this.token.set(token);
  }
}
