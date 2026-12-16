import { Injectable } from "@angular/core";

import { RequestFailureReasons, RequestGateway, RequestResult, SelfieRequest } from "./request-gateway";

/**
 * Demo: κρατά τα αιτήματα στη μνήμη. Η φωτογραφία δεν φεύγει ποτέ από τη συσκευή.
 */
@Injectable()
export class DemoRequestGateway extends RequestGateway {
  public readonly sent: { request: SelfieRequest; photoBytes: number }[] = [];

  /**
   * Κρατά το αίτημα στη μνήμη. Όπως η βάση: χωρίς συγκατάθεση δεν αποθηκεύεται τίποτα.
   */
  public async send(request: SelfieRequest, photo: Blob): Promise<RequestResult> {
    if (!request.consent) {
      return { ok: false, reason: RequestFailureReasons.FAILED };
    }
    this.sent.push({ request, photoBytes: photo.size });
    return { ok: true };
  }
}
