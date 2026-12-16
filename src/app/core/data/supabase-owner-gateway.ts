import { inject, Injectable } from "@angular/core";

import {
  AppointmentStatuses,
  ClientCard,
  ClientDetails,
  ClientSummary,
  ColorFormula,
  FormulaZone,
  HairPhoto,
  HairPhotoKinds,
  OwnerAppointment,
  OwnerGateway,
} from "./owner-gateway";
import { foldGreek } from "../domain/fold-greek";
import { SUPABASE } from "./supabase";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Οι γραμμές όπως έρχονται από τη βάση
 * ═══════════════════════════════════════════════════════════════════════════
 */

interface AppointmentRow {
  id: string;
  stylist_id: string;
  client_id: string | null;
  client_name: string;
  client_phone: string | null; // κενό όταν ο πελάτης έσβησε τα στοιχεία του
  starts_at: string;
  ends_at: string;
  status: AppointmentStatuses;
  services: { name: string } | null;
}

interface ClientRow {
  id: string;
  phone: string;
  name: string;
  email: string | null;
  allergies: string;
  notes: string;
  care_tip: string;
}

interface FormulaZoneRow {
  zone: string;
  shade: string;
  grams: number;
  developer_vol: number;
  minutes: number;
}

interface FormulaRow {
  id: string;
  client_id: string;
  version: number;
  created_at: string;
  color_formula_zones: FormulaZoneRow[] | null;
}

interface HairPhotoRow {
  id: string;
  client_id: string;
  appointment_id: string | null;
  kind: HairPhotoKinds;
  photo_path: string;
  visible_to_client: boolean;
  created_at: string;
}

/** Πόσα δευτερόλεπτα μένει ανοιχτή η διεύθυνση μιας φωτογραφίας. Λίγα: είναι φωτογραφίες πελατών. */
const PHOTO_SECONDS = 300;

/** Οι στήλες ενός ραντεβού, με το όνομα της υπηρεσίας μέσω του foreign key. */
const APPOINTMENT_COLUMNS =
  "id, stylist_id, client_id, client_name, client_phone, starts_at, ends_at, status, services(name)";

/** Πόσους πελάτες φέρνει μια αναζήτηση. */
const CLIENT_SEARCH_LIMIT = 50;

/**
 * Κάνει μια γραμμή ραντεβού μοντέλο της εφαρμογής.
 */
function toAppointment(appointmentRow: AppointmentRow): OwnerAppointment {
  return {
    id: appointmentRow.id,
    status: appointmentRow.status,
    stylistId: appointmentRow.stylist_id,
    clientId: appointmentRow.client_id,
    clientName: appointmentRow.client_name,
    clientPhone: appointmentRow.client_phone ?? "",
    serviceName: appointmentRow.services?.name ?? "",
    start: new Date(appointmentRow.starts_at),
    endsAt: new Date(appointmentRow.ends_at),
  };
}

/**
 * Τα στοιχεία της καρτέλας όπως τα θέλει η βάση: κινητό μόνο ψηφία, email με πεζά ή null.
 */
function toClientColumns(details: ClientDetails): Record<string, string | null> {
  const email = details.email.trim().toLowerCase();
  return {
    name: details.name.trim(),
    phone: details.phone.replace(/\D/g, ""),
    email: email || null,
    allergies: details.allergies.trim(),
    notes: details.notes.trim(),
    care_tip: details.careTip.trim(),
  };
}

/**
 * Βγάζει από την αναζήτηση τους χαρακτήρες που σημαίνουν κάτι στο φίλτρο του PostgREST (κόμμα, παρενθέσεις, %).
 * @param search Ό,τι έγραψε ο ιδιοκτήτης
 */
export function cleanSearch(search: string): string {
  return search.replace(/[,()%*\\]/g, " ").trim();
}

/**
 * Τα δεδομένα του ιδιοκτήτη από το Supabase. Οι κανόνες RLS αφήνουν μόνο τον ιδιοκτήτη να τα διαβάσει.
 */
@Injectable()
export class SupabaseOwnerGateway extends OwnerGateway {
  private readonly db = inject(SUPABASE);

  /**
   * Φέρνει τα ραντεβού ενός διαστήματος· κενό id κομμωτή σημαίνει όλοι.
   */
  public async appointments(stylistId: string, from: Date, to: Date): Promise<OwnerAppointment[]> {
    let appointmentsQuery = this.db
      .from("appointments")
      .select(APPOINTMENT_COLUMNS)
      .gte("starts_at", from.toISOString())
      .lte("starts_at", to.toISOString())
      .neq("status", AppointmentStatuses.EXPIRED);
    if (stylistId) {
      appointmentsQuery = appointmentsQuery.eq("stylist_id", stylistId);
    }
    const { data, error } = await appointmentsQuery.order("starts_at", { ascending: true });
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as AppointmentRow[]).map(toAppointment);
  }

  /**
   * Φέρνει την καρτέλα ενός πελάτη και τα ραντεβού, τα νεότερα πρώτα.
   */
  public async client(id: string): Promise<ClientCard> {
    const { data, error } = await this.db
      .from("clients")
      .select("id, phone, name, email, allergies, notes, care_tip")
      .eq("id", id)
      .single();
    if (error) {
      throw new Error(error.message);
    }
    const clientAppointments = await this.db
      .from("appointments")
      .select(APPOINTMENT_COLUMNS)
      .eq("client_id", id)
      .order("starts_at", { ascending: false });
    if (clientAppointments.error) {
      throw new Error(clientAppointments.error.message);
    }
    const { care_tip: careTip, ...clientRow } = data as unknown as ClientRow;
    return {
      ...clientRow,
      careTip,
      email: clientRow.email ?? "",
      appointments: (clientAppointments.data as unknown as AppointmentRow[]).map(toAppointment),
    };
  }

  /**
   * Φέρνει όλες τις εκδόσεις της συνταγής, τις νεότερες πρώτα, με τις ζώνες τους.
   */
  public async formulas(clientId: string): Promise<ColorFormula[]> {
    const { data, error } = await this.db
      .from("color_formulas")
      .select(
        "id, client_id, version, created_at, color_formula_zones(zone, shade, grams, developer_vol, minutes)",
      )
      .eq("client_id", clientId)
      .order("version", { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as FormulaRow[]).map((formulaRow) => ({
      id: formulaRow.id,
      clientId: formulaRow.client_id,
      version: formulaRow.version,
      createdAt: new Date(formulaRow.created_at),
      zones: (formulaRow.color_formula_zones ?? []).map((zoneRow) => ({
        zone: zoneRow.zone,
        shade: zoneRow.shade,
        grams: Number(zoneRow.grams),
        developerVol: zoneRow.developer_vol,
        minutes: zoneRow.minutes,
      })),
    }));
  }

  /**
   * Αποθηκεύει νέα έκδοση με τη save_formula() της βάσης: έκδοση και ζώνες μαζί, ή τίποτα.
   */
  public async saveFormula(clientId: string, zones: FormulaZone[]): Promise<boolean> {
    const { error } = await this.db.rpc("save_formula", {
      p_client: clientId,
      p_zones: zones.map((formulaZone) => ({
        zone: formulaZone.zone,
        shade: formulaZone.shade,
        grams: formulaZone.grams,
        developer_vol: formulaZone.developerVol,
        minutes: formulaZone.minutes,
      })),
    });
    return !error;
  }

  /**
   * Φέρνει τις φωτογραφίες πριν/μετά, την καθεμία με διεύθυνση που ανοίγει για λίγα λεπτά.
   */
  public async hairPhotos(clientId: string): Promise<HairPhoto[]> {
    const { data, error } = await this.db
      .from("hair_photos")
      .select("id, client_id, appointment_id, kind, photo_path, visible_to_client, created_at")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false });
    if (error) {
      throw new Error(error.message);
    }
    const photoRows = data as unknown as HairPhotoRow[];
    return Promise.all(
      photoRows.map(async (photoRow) => {
        const signedPhoto = await this.db.storage
          .from("hair-photos")
          .createSignedUrl(photoRow.photo_path, PHOTO_SECONDS);
        return {
          id: photoRow.id,
          clientId: photoRow.client_id,
          appointmentId: photoRow.appointment_id,
          kind: photoRow.kind,
          photoPath: photoRow.photo_path,
          url: signedPhoto.data?.signedUrl ?? null,
          isVisibleToClient: photoRow.visible_to_client,
          createdAt: new Date(photoRow.created_at),
        };
      }),
    );
  }

  /**
   * Ψάχνει στη search_text της βάσης (όνομα + κινητό, ήδη χωρίς τόνους), με το κείμενο ισιωμένο με τον ίδιο τρόπο.
   */
  public async clients(search: string): Promise<ClientSummary[]> {
    let clientsQuery = this.db.from("clients").select("id, name, phone");
    const cleanedSearch = foldGreek(cleanSearch(search));
    if (cleanedSearch) {
      clientsQuery = clientsQuery.like("search_text", `%${cleanedSearch}%`);
    }
    const { data, error } = await clientsQuery.order("name", { ascending: true }).limit(CLIENT_SEARCH_LIMIT);
    if (error) {
      throw new Error(error.message);
    }
    return data as ClientSummary[];
  }

  /**
   * Γράφει νέα καρτέλα, με τους ίδιους κανόνες με τη saveClient.
   */
  public async createClient(details: ClientDetails): Promise<string | null> {
    const { data, error } = await this.db.from("clients").insert(toClientColumns(details)).select("id").single();
    return error ? null : (data as { id: string }).id;
  }

  /**
   * Γράφει τα στοιχεία. Το email πάει πάντα με πεζά (έτσι το ελέγχει η βάση) και το κινητό μόνο με ψηφία.
   */
  public async saveClient(clientId: string, details: ClientDetails): Promise<boolean> {
    const { error } = await this.db.from("clients").update(toClientColumns(details)).eq("id", clientId);
    return !error;
  }

  /**
   * Αλλάζει την κατάσταση του ραντεβού.
   */
  public async setAppointmentStatus(appointmentId: string, status: AppointmentStatuses): Promise<boolean> {
    const { error } = await this.db.from("appointments").update({ status }).eq("id", appointmentId);
    return !error;
  }

  /**
   * Ανεβάζει με τυχαίο όνομα (uuid.jpg, όπως ζητά η βάση) και μετά γράφει τη γραμμή.
   */
  public async addHairPhoto(clientId: string, kind: HairPhotoKinds, photo: Blob): Promise<boolean> {
    const photoPath = `${crypto.randomUUID()}.jpg`;
    const upload = await this.db.storage.from("hair-photos").upload(photoPath, photo, { contentType: "image/jpeg" });
    if (upload.error) {
      return false;
    }
    const { error } = await this.db.from("hair_photos").insert({ client_id: clientId, kind, photo_path: photoPath });
    return !error;
  }

  /**
   * Ανοίγει ή κλείνει τη φωτογραφία για τον πελάτη.
   */
  public async setPhotoVisible(photoId: string, isVisible: boolean): Promise<boolean> {
    const { error } = await this.db.from("hair_photos").update({ visible_to_client: isVisible }).eq("id", photoId);
    return !error;
  }
}
