import { Injectable } from "@angular/core";

import { ApprovedRequest, OwnerRequest, OwnerRequestsGateway, RequestStatuses } from "./owner-requests";
import { ReplyChannels } from "./request-gateway";

/**
 * Demo: ένα αίτημα στη μνήμη, χωρίς φωτογραφία.
 */
@Injectable()
export class DemoOwnerRequestsGateway extends OwnerRequestsGateway {
  private requests: OwnerRequest[] = [
    {
      id: "demo-1",
      serviceName: "Balayage",
      wish: "Θέλω ξανθές ανταύγειες, όχι πολύ έντονες",
      preferred: "Πέμπτη πρωί",
      channel: ReplyChannels.VIBER,
      clientName: "Άννα Δοκιμή",
      clientPhone: "6900000001",
      photoPath: "11111111-1111-1111-1111-111111111111.jpg",
      createdAt: new Date(),
      status: RequestStatuses.NEW,
    },
  ];

  /**
   * Δίνει αντίγραφο των αιτημάτων της μνήμης.
   */
  public async load(): Promise<OwnerRequest[]> {
    return [...this.requests];
  }

  /**
   * Το demo δείχνει μια έτοιμη εικόνα μαλλιών, για να φαίνεται πώς μοιάζει ένα αίτημα.
   */
  public async photoUrl(): Promise<string | null> {
    return "assets/img/balayage.jpg";
  }

  /**
   * Αλλάζει την κατάσταση στη μνήμη.
   */
  public async setStatus(id: string, status: RequestStatuses): Promise<boolean> {
    this.requests = this.requests.map((request) => (request.id === id ? { ...request, status } : request));
    return true;
  }

  /**
   * Εγκρίνει στη μνήμη με ψεύτικο link (30% των 90 € του Balayage του demo).
   */
  public async approve(id: string): Promise<ApprovedRequest | null> {
    await this.setStatus(id, RequestStatuses.APPROVED);
    return { url: `https://example.com/demo-pay/${id}`, depositCents: 2700 };
  }

  /**
   * Σβήνει το αίτημα από τη μνήμη.
   */
  public async remove(request: OwnerRequest): Promise<boolean> {
    this.requests = this.requests.filter((item) => item.id !== request.id);
    return true;
  }

  /**
   * Στο demo δεν έρχονται νέα αιτήματα.
   */
  public watchNew(): () => void {
    return () => undefined;
  }
}