import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

@Injectable({ providedIn: 'root' })
export class PushNotificationsService {
  private readonly router = inject(Router);
  readonly token = signal<string | null>(null);

  async enable(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }

    await PushNotifications.addListener('registration', (token) => this.saveToken(token.value));
    await PushNotifications.addListener('pushNotificationActionPerformed', (action) =>
      this.router.navigateByUrl(action.notification.data?.route ?? '/home'),
    );

    let permission = await PushNotifications.checkPermissions();
    if (permission.receive === 'prompt') {
      permission = await PushNotifications.requestPermissions();
    }
    if (permission.receive === 'granted') {
      await PushNotifications.register();
      return true;
    }
    return false;
  }

  private saveToken(token: string): void {
    this.token.set(token);
  }
}
