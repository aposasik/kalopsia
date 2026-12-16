import { inject, Injectable } from "@angular/core";

import {
  ClientAppointment,
  ClientAppointmentStatuses,
  ClientGateway,
  ClientHairPhoto,
  ClientProfile,
  LinkFailureReasons,
  LinkResult,
} from "./client-gateway";
import { SUPABASE } from "./supabase";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Οι γραμμές όπως έρχονται από τις συναρτήσεις my_* της βάσης
 * ═══════════════════════════════════════════════════════════════════════════
 */

interface AppointmentRow {
  id: string;
  starts_at: string;
  ends_at: string;
  status: ClientAppointmentStatuses;
  deposit_cents: number;
  price_cents: number;
  service_name: string;
  stylist_name: string;
  attendance_confirmed_at: string | null;
}

interface HairPhotoRow {
  id: string;
  kind: "before" | "after";
  photo_path: string;
  created_at: string;
}

/** Ο κωδικός λάθους της link_my_client όταν το κινητό είναι ξένης καρτέλας. */
const PHONE_TAKEN_CODE = "KP011";

/** Πόσα δευτερόλεπτα μένει ανοιχτό το link μιας φωτογραφίας. */
const PHOTO_SECONDS = 300;

/**
 * Ο πελάτης στο Supabase. Δεν διαβάζει ποτέ πίνακες: μόνο τις συναρτήσεις my_*,
 * που φιλτράρουν με τον λογαριασμό του (auth.uid()).
 */
@Injectable()
export class SupabaseClientGateway extends ClientGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Στέλνει τον κωδικό. Εδώ, αντίθετα με τον ιδιοκτήτη, νέο email γίνεται νέος λογαριασμός.
   */
  public async sendCode(email: string): Promise<boolean> {
    const { error } = await this.db.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    return !error;
  }

  /**
   * Ελέγχει τον κωδικό.
   */
  public async verifyCode(email: string, code: string): Promise<boolean> {
    const { error } = await this.db.auth.verifyOtp({ email, token: code, type: "email" });
    return !error;
  }

  /**
   * Το email της αποθηκευμένης σύνδεσης.
   */
  public async signedInEmail(): Promise<string | null> {
    const { data } = await this.db.auth.getSession();
    return data.session?.user.email ?? null;
  }

  /**
   * Αποσυνδέει και ξεχνά τη συνεδρία.
   */
  public async signOut(): Promise<void> {
    await this.db.auth.signOut();
  }

  /**
   * Η καρτέλα από τη my_profile(): μία γραμμή ή καμία.
   */
  public async profile(): Promise<ClientProfile | null> {
    const { data, error } = await this.db.rpc("my_profile");
    if (error) {
      return null;
    }
    const profileRows = data as ClientProfile[];
    return profileRows[0] ?? null;
  }

  /**
   * Δένει με τη link_my_client() και μετά ξαναδιαβάζει την καρτέλα.
   */
  public async linkProfile(name: string, phone: string): Promise<LinkResult> {
    const { error } = await this.db.rpc("link_my_client", { p_name: name, p_phone: phone });
    if (error) {
      const reason = error.code === PHONE_TAKEN_CODE ? LinkFailureReasons.PHONE_TAKEN : LinkFailureReasons.FAILED;
      return { ok: false, reason };
    }
    const linkedProfile = await this.profile();
    return linkedProfile ? { ok: true, profile: linkedProfile } : { ok: false, reason: LinkFailureReasons.FAILED };
  }

  /**
   * Τα ραντεβού από τη my_appointments(), σε camelCase και με Date.
   */
  public async appointments(): Promise<ClientAppointment[]> {
    const { data, error } = await this.db.rpc("my_appointments");
    if (error) {
      throw new Error(error.message);
    }
    return (data as AppointmentRow[]).map((appointmentRow) => ({
      id: appointmentRow.id,
      start: new Date(appointmentRow.starts_at),
      endsAt: new Date(appointmentRow.ends_at),
      status: appointmentRow.status,
      depositCents: appointmentRow.deposit_cents,
      priceCents: appointmentRow.price_cents,
      serviceName: appointmentRow.service_name,
      stylistName: appointmentRow.stylist_name,
      attendanceConfirmedAt: appointmentRow.attendance_confirmed_at ? new Date(appointmentRow.attendance_confirmed_at) : null,
    }));
  }

  /**
   * Ακύρωση με την cancel_my_appointment(). Η βάση ελέγχει ότι είναι δικό του και μελλοντικό.
   */
  public async cancel(appointmentId: string): Promise<boolean> {
    const { error } = await this.db.rpc("cancel_my_appointment", { p_appointment: appointmentId });
    return !error;
  }

  /**
   * «Θα έρθω» με την confirm_my_attendance(). Η βάση ελέγχει ότι είναι δικό του και μέσα στις 48 ώρες.
   */
  public async confirmAttendance(appointmentId: string): Promise<boolean> {
    const { error } = await this.db.rpc("confirm_my_attendance", { p_appointment: appointmentId });
    return !error;
  }

  /**
   * Η συμβουλή φροντίδας από τη my_care_tip(). Κενό αν δεν υπάρχει.
   */
  public async careTip(): Promise<string> {
    const { data, error } = await this.db.rpc("my_care_tip");
    return error ? "" : ((data as string | null) ?? "");
  }

  /**
   * Οι ορατές φωτογραφίες, η καθεμία με προσωρινό link.
   */
  public async hairPhotos(): Promise<ClientHairPhoto[]> {
    const { data, error } = await this.db.rpc("my_hair_photos");
    if (error) {
      throw new Error(error.message);
    }
    return Promise.all(
      (data as HairPhotoRow[]).map(async (photoRow) => {
        const signedPhoto = await this.db.storage.from("hair-photos").createSignedUrl(photoRow.photo_path, PHOTO_SECONDS);
        return {
          id: photoRow.id,
          kind: photoRow.kind,
          url: signedPhoto.data?.signedUrl ?? null,
          createdAt: new Date(photoRow.created_at),
        };
      }),
    );
  }

  /**
   * Σβήνει τα στοιχεία με τη delete_my_data() και αποσυνδέει.
   */
  public async deleteMyData(): Promise<boolean> {
    const { error } = await this.db.rpc("delete_my_data");
    if (error) {
      return false;
    }
    await this.signOut();
    return true;
  }
}
