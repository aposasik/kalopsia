import { Injectable } from "@angular/core";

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

const MILLISECONDS_IN_MINUTE = 60_000;

/** Η διάρκεια του ραντεβού του demo. */
const DEMO_APPOINTMENT_MINUTES = 90;

/**
 * Demo: δύο πελάτες, ένα ραντεβού σήμερα και μία συνταγή βαφής, όλα στη μνήμη.
 * Οι φωτογραφίες κρατιούνται ως διευθύνσεις blob: που ζουν μέχρι το F5.
 */
@Injectable()
export class DemoOwnerGateway extends OwnerGateway {
  private demoClients: (ClientDetails & { id: string })[] = [
    {
      id: "client-1",
      name: "Άννα Δοκιμή",
      phone: "6900000001",
      email: "anna@example.com",
      allergies: "",
      notes: "Προτιμά ζεστούς τόνους",
      careTip: "Σαμπουάν χωρίς θειικά τις πρώτες 2 εβδομάδες και μάσκα μία φορά την εβδομάδα.",
    },
    { id: "client-2", name: "Βάσω Δοκιμή", phone: "6900000002", email: "", allergies: "PPD", notes: "", careTip: "" },
  ];

  private demoAppointments: OwnerAppointment[] = [
    {
      id: "appt-1",
      status: AppointmentStatuses.CONFIRMED,
      stylistId: "dimitrianos",
      clientId: "client-1",
      clientName: "Άννα Δοκιμή",
      clientPhone: "6900000001",
      serviceName: "Balayage / Babylights",
      start: new Date(),
      endsAt: new Date(Date.now() + DEMO_APPOINTMENT_MINUTES * MILLISECONDS_IN_MINUTE),
    },
  ];

  private demoFormulas: ColorFormula[] = [
    {
      id: "formula-1",
      clientId: "client-1",
      version: 1,
      createdAt: new Date(),
      zones: [{ zone: "ρίζα", shade: "7.1", grams: 40, developerVol: 20, minutes: 35 }],
    },
  ];

  private demoPhotos: HairPhoto[] = [];

  /**
   * Φιλτράρει τα ραντεβού του demo ανά κομμωτή (κενό = όλοι) και διάστημα.
   */
  public async appointments(stylistId: string, from: Date, to: Date): Promise<OwnerAppointment[]> {
    return this.demoAppointments.filter(
      (appointment) =>
        (!stylistId || appointment.stylistId === stylistId) &&
        appointment.start >= from &&
        appointment.start <= to,
    );
  }

  /**
   * Δίνει την καρτέλα πελάτη του demo, με τα ραντεβού του.
   */
  public async client(id: string): Promise<ClientCard> {
    const demoClient = this.demoClients.find((candidate) => candidate.id === id) ?? this.demoClients[0];
    return {
      ...demoClient,
      appointments: this.demoAppointments.filter((appointment) => appointment.clientId === demoClient.id),
    };
  }

  /**
   * Δίνει τις συνταγές του πελάτη στο demo.
   */
  public async formulas(clientId: string): Promise<ColorFormula[]> {
    return this.demoFormulas.filter((formula) => formula.clientId === clientId);
  }

  /**
   * Προσθέτει νέα έκδοση στη μνήμη.
   */
  public async saveFormula(clientId: string, zones: FormulaZone[]): Promise<boolean> {
    const previousFormulas = this.demoFormulas.filter((formula) => formula.clientId === clientId);
    const version = previousFormulas.reduce((highestVersion, formula) => Math.max(highestVersion, formula.version), 0) + 1;
    this.demoFormulas = [
      ...this.demoFormulas,
      { id: `formula-${version}`, clientId, version, createdAt: new Date(), zones },
    ];
    return true;
  }

  /**
   * Οι φωτογραφίες που ανέβηκαν σε αυτή τη συνεδρία, οι νεότερες πρώτα.
   */
  public async hairPhotos(clientId: string): Promise<HairPhoto[]> {
    return this.demoPhotos.filter((photo) => photo.clientId === clientId);
  }

  /**
   * Ψάχνει σε όνομα ή κινητό, χωρίς διάκριση πεζών/κεφαλαίων.
   */
  public async clients(search: string): Promise<ClientSummary[]> {
    const foldedSearch = foldGreek(search.trim());
    return this.demoClients
      .filter((demoClient) => foldGreek(`${demoClient.name} ${demoClient.phone}`).includes(foldedSearch))
      .map(({ id, name, phone }) => ({ id, name, phone }))
      .sort((first, second) => first.name.localeCompare(second.name, "el"));
  }

  /**
   * Ανοίγει νέα καρτέλα στη μνήμη. Αρνείται κινητό που υπάρχει ήδη.
   */
  public async createClient(details: ClientDetails): Promise<string | null> {
    const phone = details.phone.replace(/\D/g, "");
    if (this.demoClients.some((demoClient) => demoClient.phone === phone)) {
      return null;
    }
    const id = crypto.randomUUID();
    this.demoClients = [...this.demoClients, { ...details, id, phone, email: details.email.trim().toLowerCase() }];
    return id;
  }

  /**
   * Αλλάζει την καρτέλα στη μνήμη. Αρνείται κινητό που έχει άλλη καρτέλα, όπως και η βάση.
   */
  public async saveClient(clientId: string, details: ClientDetails): Promise<boolean> {
    const phone = details.phone.replace(/\D/g, "");
    const isPhoneTaken = this.demoClients.some((demoClient) => demoClient.id !== clientId && demoClient.phone === phone);
    if (isPhoneTaken) {
      return false;
    }
    this.demoClients = this.demoClients.map((demoClient) =>
      demoClient.id === clientId
        ? { ...demoClient, ...details, phone, email: details.email.trim().toLowerCase() }
        : demoClient,
    );
    return true;
  }

  /**
   * Αλλάζει την κατάσταση στη μνήμη.
   */
  public async setAppointmentStatus(appointmentId: string, status: AppointmentStatuses): Promise<boolean> {
    this.demoAppointments = this.demoAppointments.map((appointment) =>
      appointment.id === appointmentId ? { ...appointment, status } : appointment,
    );
    return true;
  }

  /**
   * Κρατά τη φωτογραφία ως blob: διεύθυνση, κρυφή από τον πελάτη.
   */
  public async addHairPhoto(clientId: string, kind: HairPhotoKinds, photo: Blob): Promise<boolean> {
    const id = crypto.randomUUID();
    this.demoPhotos = [
      {
        id,
        clientId,
        appointmentId: null,
        kind,
        photoPath: `${id}.jpg`,
        url: URL.createObjectURL(photo),
        isVisibleToClient: false,
        createdAt: new Date(),
      },
      ...this.demoPhotos,
    ];
    return true;
  }

  /**
   * Ανοίγει ή κλείνει τη φωτογραφία για τον πελάτη.
   */
  public async setPhotoVisible(photoId: string, isVisible: boolean): Promise<boolean> {
    this.demoPhotos = this.demoPhotos.map((photo) =>
      photo.id === photoId ? { ...photo, isVisibleToClient: isVisible } : photo,
    );
    return true;
  }
}
