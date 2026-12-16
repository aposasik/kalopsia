import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

/** Οι διαδρομές της εφαρμογής που επιτρέπεται να ανοίξει ένα link απ' έξω (SMS, email). */
const ALLOWED_LINK_PATHS = ["/home", "/appointments", "/payment-return"];

/**
 * Ανοίγει τη σωστή σελίδα όταν η εφαρμογή ξεκινά από link (Universal Links / App Links).
 */
@Injectable({ providedIn: "root" })
export class DeepLinkService {
  private readonly router = inject(Router);

  /**
   * Ακούει για links, μόνο στο κινητό (στον browser αυτό το κάνει η γραμμή διευθύνσεων).
   */
  public async init(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const launchLink = await App.getLaunchUrl();
    if (launchLink?.url) this.open(launchLink.url);
    await App.addListener("appUrlOpen", ({ url }) => this.open(url));
  }

  /**
   * Ανοίγει τη σελίδα ενός link, μόνο αν είναι μία από τις επιτρεπτές διαδρομές.
   * @param linkAddress Η πλήρης διεύθυνση του link
   */
  private open(linkAddress: string): void {
    try {
      const url = new URL(linkAddress);
      const isAllowedPath = ALLOWED_LINK_PATHS.some((allowedPath) => url.pathname.startsWith(allowedPath));
      if (isAllowedPath) {
        void this.router.navigateByUrl(url.pathname + url.search);
      }
    }
    catch {
      // Άκυρο link αγνοείται
    }
  }
}
