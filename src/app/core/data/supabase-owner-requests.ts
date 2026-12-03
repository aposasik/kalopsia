import { inject, Injectable } from '@angular/core';

import { Channel } from './request-gateway';
import { OwnerRequest, OwnerRequestsGateway, RequestStatus } from './owner-requests';
import { SUPABASE } from './supabase';

// Η γραμμή όπως έρχεται από τη βάση. Το services(name) φέρνει το όνομα της υπηρεσίας μέσω του foreign key.
interface RequestRow {
  id: string;
  wish: string;
  preferred: string;
  channel: Channel;
  client_name: string;
  client_phone: string;
  photo_path: string;
  created_at: string;
  status: RequestStatus;
  services: { name: string } | null;
}

/** Πόσα δευτερόλεπτα ανοίγει η φωτογραφία. Λίγα: είναι πρόσωπο πελάτη. */
const PHOTO_SECONDS = 300;

@Injectable()
export class SupabaseOwnerRequestsGateway extends OwnerRequestsGateway {
  private readonly db = inject(SUPABASE);

  async load(): Promise<OwnerRequest[]> {
    const { data, error } = await this.db
      .from('requests')
      .select(
        'id, wish, preferred, channel, client_name, client_phone, photo_path, created_at, status, services(name)',
      )
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as RequestRow[]).map((row) => ({
      id: row.id,
      serviceName: row.services?.name ?? '',
      wish: row.wish,
      preferred: row.preferred,
      channel: row.channel,
      clientName: row.client_name,
      clientPhone: row.client_phone,
      photoPath: row.photo_path,
      createdAt: new Date(row.created_at),
      status: row.status,
    }));
  }

  async photoUrl(photoPath: string): Promise<string | null> {
    const { data } = await this.db.storage
      .from('selfies')
      .createSignedUrl(photoPath, PHOTO_SECONDS);
    return data?.signedUrl ?? null;
  }

  async setStatus(id: string, status: RequestStatus): Promise<boolean> {
    const { error } = await this.db.from('requests').update({ status }).eq('id', id);
    return !error;
  }

  async remove(request: OwnerRequest): Promise<boolean> {
    // Πρώτα το αρχείο: αν σβηνόταν πρώτα η γραμμή και μετά αποτύγχανε το αρχείο, θα έμενε ορφανή φωτογραφία.
    const file = await this.db.storage.from('selfies').remove([request.photoPath]);
    if (file.error) {
      return false;
    }
    const { error } = await this.db.from('requests').delete().eq('id', request.id);
    return !error;
  }

  watchNew(onNew: () => void): () => void {
    const channel = this.db
      .channel('owner-requests')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, () =>
        onNew(),
      )
      .subscribe();
    return () => void this.db.removeChannel(channel);
  }
}
