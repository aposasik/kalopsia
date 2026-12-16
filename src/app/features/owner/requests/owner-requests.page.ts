import { DatePipe } from "@angular/common";
import { Component, computed, inject, OnDestroy, OnInit, signal } from "@angular/core";
import { AppLauncher } from "@capacitor/app-launcher";
import { addIcons } from "ionicons";
import {
  calendarOutline,
  chatbubbleEllipsesOutline,
  checkmarkCircleOutline,
  checkmarkOutline,
  imageOutline,
  linkOutline,
  sparklesOutline,
} from "ionicons/icons";
import { IonBackButton } from "@ionic/angular/ion-back-button";
import { IonButton } from "@ionic/angular/ion-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";

import {
  OwnerRequest,
  OwnerRequestsGateway,
  RequestStatuses,
} from "../../../core/data/owner-requests";
import { formatEuro } from "../../../core/domain/money";
import { replyUrl } from "../../../shared/reply/reply-url";

/**
 * Τα αιτήματα με selfie: η φωτογραφία, τι θέλει ο πελάτης, απάντηση με ένα πάτημα.
 */
@Component({
  selector: "app-owner-requests",
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonIcon,
    IonButton,
  ],
  templateUrl: "./owner-requests.page.html",
  styleUrl: "./owner-requests.page.scss",
})
export class OwnerRequestsPage implements OnInit, OnDestroy {
  private readonly gateway = inject(OwnerRequestsGateway);

  /** Το enum, για το template. */
  public readonly RequestStatuses = RequestStatuses;
  public readonly requests = signal<OwnerRequest[]>([]);
  /** Πόσα περιμένουν απάντηση. */
  public readonly newCount = computed(
    () => this.requests().filter((request) => request.status === RequestStatuses.NEW).length,
  );
  /** id αιτήματος → διεύθυνση φωτογραφίας (ισχύει λίγα λεπτά). */
  public readonly photoUrls = signal<Record<string, string>>({});
  public readonly problem = signal<string | null>(null);
  /** id αιτήματος → το link προκαταβολής που βγήκε με την έγκριση (για να ξανασταλεί). */
  public readonly paymentLinks = signal<Record<string, string>>({});
  /**
   * Γράφει τα εικονίδια της σελίδας.
   */
  constructor() {
    addIcons({
      calendarOutline,
      chatbubbleEllipsesOutline,
      checkmarkCircleOutline,
      checkmarkOutline,
      imageOutline,
      linkOutline,
      sparklesOutline,
    });
  }

  private stopWatching: () => void = () => undefined;


  /**
   * Φέρνει τα αιτήματα και τα ξαναφέρνει όποτε έρθει νέο.
   */
  public ngOnInit(): void {
    void this.reload();
    this.stopWatching = this.gateway.watchNew(() => void this.reload());
  }

  /**
   * Σταματά την παρακολούθηση· αλλιώς η σύνδεση Realtime μένει ανοιχτή μετά τη σελίδα.
   */
  public ngOnDestroy(): void {
    this.stopWatching();
  }

  /**
   * Φέρνει τα αιτήματα και τις διευθύνσεις των φωτογραφιών τους (όλες μαζί, όχι τη μία μετά την άλλη).
   */
  public async reload(): Promise<void> {
    try {
      const requests = await this.gateway.load();
      this.requests.set(requests);
      const photoAddresses = await Promise.all(
        requests.map((request) => this.gateway.photoUrl(request.photoPath)),
      );
      const photoUrls: Record<string, string> = {};
      requests.forEach((request, requestIndex) => {
        const photoAddress = photoAddresses[requestIndex];
        if (photoAddress) {
          photoUrls[request.id] = photoAddress;
        }
      });
      this.photoUrls.set(photoUrls);
    }
    catch {
      this.problem.set("Τα αιτήματα δεν φορτώθηκαν. Δοκίμασε ξανά.");
    }
  }

  /**
   * Ανοίγει Viber, WhatsApp ή τηλέφωνο με έτοιμο μήνυμα.
   */
  public async reply(request: OwnerRequest): Promise<void> {
    const message = `Γεια σας ${request.clientName}, από την Kalopsia για το αίτημά σας (${request.serviceName}).`;
    await AppLauncher.openUrl({ url: replyUrl(request.channel, request.clientPhone, message) });
  }

  /**
   * Αποθηκεύει νέα κατάσταση και τη δείχνει.
   */
  public async mark(request: OwnerRequest, status: RequestStatuses): Promise<void> {
    if (await this.gateway.setStatus(request.id, status)) {
      this.requests.update((requests) =>
        requests.map((listedRequest) => (listedRequest.id === request.id ? { ...listedRequest, status } : listedRequest)),
      );
    }
  }

  /**
   * Εγκρίνεται μόνο αίτημα που δεν έχει κλείσει (νέο ή απαντημένο).
   * @param request Το αίτημα
   */
  public canApprove(request: OwnerRequest): boolean {
    return request.status === RequestStatuses.NEW || request.status === RequestStatuses.ANSWERED;
  }

  /**
   * Εγκρίνει, κρατά το link και ανοίγει αμέσως το μήνυμα προς τον πελάτη με το link μέσα.
   * @param request Το αίτημα
   */
  public async approve(request: OwnerRequest): Promise<void> {
    this.problem.set(null);
    const approved = await this.gateway.approve(request.id);
    if (!approved) {
      this.problem.set("Η έγκριση δεν έγινε. Δοκίμασε ξανά.");
      return;
    }
    this.requests.update((requests) =>
      requests.map((listedRequest) =>
        listedRequest.id === request.id ? { ...listedRequest, status: RequestStatuses.APPROVED } : listedRequest,
      ),
    );
    if (!approved.url) {
      this.problem.set("Εγκρίθηκε, αλλά δεν βγήκε link: δεν έχουν στηθεί ακόμα οι πληρωμές.");
      return;
    }
    const paymentUrl = approved.url;
    this.paymentLinks.update((links) => ({ ...links, [request.id]: paymentUrl }));
    await this.sendPaymentLink(request, paymentUrl, approved.depositCents);
  }

  /**
   * Στέλνει το link με το κανάλι που διάλεξε ο πελάτης.
   * @param request Το αίτημα
   * @param paymentUrl Το link πληρωμής
   * @param depositCents Η προκαταβολή, αν την ξέρουμε
   */
  public async sendPaymentLink(request: OwnerRequest, paymentUrl: string, depositCents?: number): Promise<void> {
    const amount = depositCents === undefined ? "" : ` (${formatEuro(depositCents)})`;
    const message =
      `Γεια σας ${request.clientName}, εγκρίναμε το αίτημά σας για ${request.serviceName}. ` +
      `Για να κλείσει το ραντεβού, η προκαταβολή${amount} πληρώνεται εδώ: ${paymentUrl}`;
    await AppLauncher.openUrl({ url: replyUrl(request.channel, request.clientPhone, message) });
  }

  /**
   * Σβήνει το αίτημα και τη φωτογραφία του.
   */
  public async remove(request: OwnerRequest): Promise<void> {
    if (await this.gateway.remove(request)) {
      this.requests.update((requests) => requests.filter((listedRequest) => listedRequest.id !== request.id));
    }
    else {
      this.problem.set("Η διαγραφή δεν έγινε. Δοκίμασε ξανά.");
    }
  }
}
