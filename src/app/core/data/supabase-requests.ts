import { inject, Injectable } from "@angular/core";

import { RequestFailureReasons, RequestGateway, RequestResult, SelfieRequest } from "./request-gateway";
import { SUPABASE } from "./supabase";

/**
 * Στέλνει τα αιτήματα με selfie στο Supabase.
 */
@Injectable()
export class SupabaseRequestGateway extends RequestGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Πρώτα ανεβάζει τη φωτογραφία, με τυχαίο όνομα που δεν λέει τίποτα για τον πελάτη,
   * και μετά αποθηκεύει το αίτημα που δείχνει σε αυτήν.
   */
  public async send(request: SelfieRequest, photo: Blob): Promise<RequestResult> {
    const photoPath = `${crypto.randomUUID()}.jpg`;
    const upload = await this.db.storage
      .from("selfies")
      .upload(photoPath, photo, { contentType: "image/jpeg" });
    if (upload.error) {
      return { ok: false, reason: RequestFailureReasons.UPLOAD };
    }
    const { error } = await this.db.rpc("create_request", {
      p_service: request.serviceId,
      p_wish: request.wish,
      p_preferred: request.preferred,
      p_channel: request.channel,
      p_name: request.name,
      p_phone: request.phone,
      p_photo_path: photoPath,
      p_consent: request.consent,
    });
    return error ? { ok: false, reason: RequestFailureReasons.FAILED } : { ok: true };
  }
}
