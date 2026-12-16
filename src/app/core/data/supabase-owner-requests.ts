import { inject, Injectable } from "@angular/core";

import { ApprovedRequest, OwnerRequest, OwnerRequestsGateway, RequestStatuses } from "./owner-requests";
import { ReplyChannels } from "./request-gateway";
import { SUPABASE } from "./supabase";

/**
 * Η γραμμή όπως έρχεται από τη βάση. Το services(name) φέρνει το όνομα της υπηρεσίας μέσω του foreign key.
 */
interface RequestRow {
  id: string;
  wish: string;
  preferred: string;
  channel: ReplyChannels;
  client_name: string;
  client_phone: string;
  photo_path: string;
  created_at: string;
  status: RequestStatuses;
  services: { name: string } | null;
}

/** Πόσα δευτερόλεπτα ανοίγει η φωτογραφία. Λίγα: είναι πρόσωπο πελάτη. */
const PHOTO_SECONDS = 300;

/**
 * Τα αιτήματα με selfie, από το Supabase, για τον ιδιοκτήτη.
 */
@Injectable()
export class SupabaseOwnerRequestsGateway extends OwnerRequestsGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Φέρνει όλα τα αιτήματα, τα νεότερα πρώτα.
   */
  public async load(): Promise<OwnerRequest[]> {
    const { data, error } = await this.db
      .from("requests")
      .select(
        "id, wish, preferred, channel, client_name, client_phone, photo_path, created_at, status, services(name)",
      )
      .order("created_at", { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as RequestRow[]).map((requestRow) => ({
      id: requestRow.id,
      serviceName: requestRow.services?.name ?? "",
      wish: requestRow.wish,
      preferred: requestRow.preferred,
      channel: requestRow.channel,
      clientName: requestRow.client_name,
      clientPhone: requestRow.client_phone,
      photoPath: requestRow.photo_path,
      createdAt: new Date(requestRow.created_at),
      status: requestRow.status,
    }));
  }

  /**
   * Φτιάχνει προσωρινή διεύθυνση για τη selfie.
   */
  public async photoUrl(photoPath: string): Promise<string | null> {
    const { data } = await this.db.storage
      .from("selfies")
      .createSignedUrl(photoPath, PHOTO_SECONDS);
    return data?.signedUrl ?? null;
  }

  /**
   * Αποθηκεύει τη νέα κατάσταση ενός αιτήματος.
   */
  public async setStatus(id: string, status: RequestStatuses): Promise<boolean> {
    const { error } = await this.db.from("requests").update({ status }).eq("id", id);
    return !error;
  }

  /**
   * Καλεί την Edge Function approve-request-link. Το supabase-js στέλνει μόνο του το token του ιδιοκτήτη,
   * και η function ελέγχει ότι είναι όντως ο ιδιοκτήτης.
   */
  public async approve(id: string): Promise<ApprovedRequest | null> {
    const { data, error } = await this.db.functions.invoke<ApprovedRequest>("approve-request-link", {
      body: { requestId: id },
    });
    return error || !data ? null : data;
  }

  /**
   * Πρώτα σβήνει τη φωτογραφία: αν έφευγε πρώτα η γραμμή και μετά αποτύγχανε το αρχείο, θα έμενε ορφανή φωτογραφία.
   */
  public async remove(request: OwnerRequest): Promise<boolean> {
    const removedFile = await this.db.storage.from("selfies").remove([request.photoPath]);
    if (removedFile.error) {
      return false;
    }
    const { error } = await this.db.from("requests").delete().eq("id", request.id);
    return !error;
  }

  /**
   * Ακούει τις νέες γραμμές του πίνακα requests (Realtime).
   */
  public watchNew(onNew: () => void): () => void {
    const realtimeChannel = this.db
      .channel("owner-requests")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "requests" }, () =>
        onNew(),
      )
      .subscribe();
    return () => void this.db.removeChannel(realtimeChannel);
  }
}
