import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

@Injectable({ providedIn: 'root' })
export class DeepLinkService {
  private readonly router = inject(Router);

  async init(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const launch = await App.getLaunchUrl();
    if (launch?.url) this.open(launch.url);
    await App.addListener('appUrlOpen', ({ url }) => this.open(url));
  }

  private open(raw: string): void {
    try {
      const url = new URL(raw);
      if (url.pathname.startsWith('/home') || url.pathname.startsWith('/appointments')) {
        void this.router.navigateByUrl(url.pathname + url.search);
      }
    } catch {
      // Αγνοούμε άκυρο link
    }
  }
}
