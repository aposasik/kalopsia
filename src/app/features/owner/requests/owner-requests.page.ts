import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { AppLauncher } from '@capacitor/app-launcher';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import {
  OwnerRequest,
  OwnerRequestsGateway,
  RequestStatus,
} from '../../../core/data/owner-requests';
import { replyUrl } from '../../../shared/reply/reply-url';

/** Τα αιτήματα με selfie: φωτογραφία, τι θέλει ο πελάτης, απάντηση με ένα πάτημα. */
@Component({
  selector: 'app-owner-requests',
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
  ],
  templateUrl: './owner-requests.page.html',
  styleUrl: './owner-requests.page.scss',
})
export class OwnerRequestsPage implements OnInit, OnDestroy {
  private readonly gateway = inject(OwnerRequestsGateway);

  readonly requests = signal<OwnerRequest[]>([]);
  /** id αιτήματος → διεύθυνση φωτογραφίας (ισχύει λίγα λεπτά). */
  readonly photoUrls = signal<Record<string, string>>({});
  readonly problem = signal<string | null>(null);
  private stopWatching: () => void = () => undefined;

  ngOnInit(): void {
    void this.reload();
    this.stopWatching = this.gateway.watchNew(() => void this.reload());
  }

  ngOnDestroy(): void {
    this.stopWatching(); // αλλιώς η σύνδεση Realtime μένει ανοιχτή μετά τη σελίδα
  }

  async reload(): Promise<void> {
    try {
      const requests = await this.gateway.load();
      this.requests.set(requests);
      const urls: Record<string, string> = {};
      for (const request of requests) {
        const url = await this.gateway.photoUrl(request.photoPath);
        if (url) {
          urls[request.id] = url;
        }
      }
      this.photoUrls.set(urls);
    } catch {
      this.problem.set('Τα αιτήματα δεν φορτώθηκαν. Δοκίμασε ξανά.');
    }
  }

  async reply(request: OwnerRequest): Promise<void> {
    const message = `Γεια σας ${request.clientName}, από την Kalopsia για το αίτημά σας (${request.serviceName}).`;
    await AppLauncher.openUrl({ url: replyUrl(request.channel, request.clientPhone, message) });
  }

  async mark(request: OwnerRequest, status: RequestStatus): Promise<void> {
    if (await this.gateway.setStatus(request.id, status)) {
      this.requests.update((list) =>
        list.map((item) => (item.id === request.id ? { ...item, status } : item)),
      );
    }
  }

  async remove(request: OwnerRequest): Promise<void> {
    if (await this.gateway.remove(request)) {
      this.requests.update((list) => list.filter((item) => item.id !== request.id));
    } else {
      this.problem.set('Η διαγραφή δεν έγινε. Δοκίμασε ξανά.');
    }
  }
}
