import { Injectable } from '@angular/core';

import { OwnerRequest, OwnerRequestsGateway, RequestStatus } from './owner-requests';

/** Demo: ένα αίτημα στη μνήμη, χωρίς φωτογραφία. */
@Injectable()
export class DemoOwnerRequestsGateway extends OwnerRequestsGateway {
  private requests: OwnerRequest[] = [
    {
      id: 'demo-1',
      serviceName: 'Balayage',
      wish: 'Θέλω ξανθές ανταύγειες, όχι πολύ έντονες',
      preferred: 'Πέμπτη πρωί',
      channel: 'viber',
      clientName: 'Άννα Δοκιμή',
      clientPhone: '6900000001',
      photoPath: '11111111-1111-1111-1111-111111111111.jpg',
      createdAt: new Date(),
      status: 'new',
    },
  ];

  async load(): Promise<OwnerRequest[]> {
    return [...this.requests];
  }

  async photoUrl(): Promise<string | null> {
    return null;
  }

  async setStatus(id: string, status: RequestStatus): Promise<boolean> {
    this.requests = this.requests.map((request) => (request.id === id ? { ...request, status } : request));
    return true;
  }

  async remove(request: OwnerRequest): Promise<boolean> {
    this.requests = this.requests.filter((item) => item.id !== request.id);
    return true;
  }

  watchNew(): () => void {
    return () => undefined; // στο demo δεν έρχονται νέα αιτήματα
  }
}