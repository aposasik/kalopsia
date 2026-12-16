import { Injectable } from "@angular/core";

import {
  ClientAppointment,
  ClientAppointmentStatuses,
  ClientGateway,
  ClientHairPhoto,
  ClientProfile,
  LinkFailureReasons,
  LinkResult,
} from "./client-gateway";
import { SERVICES, STYLISTS } from "./demo-salon";
import { isInAttendanceWindow } from "../domain/attendance";

/** Πόσα ms έχει μια μέρα. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** Πόσα ms έχει ένα λεπτό. */
const MINUTE_MS = 60 * 1000;

/** Στο demo αυτό το κινητό «ανήκει σε άλλη καρτέλα», για να φαίνεται και το μήνυμα λάθους. */
export const DEMO_TAKEN_PHONE = "6900000000";

/**
 * Φτιάχνει ένα ραντεβού του demo, τόσες μέρες από σήμερα, στις 12:00.
 * @param id Το id του ραντεβού
 * @param daysFromToday Αρνητικό = στο παρελθόν
 * @param status Η κατάσταση
 */
function demoAppointment(id: string, daysFromToday: number, status: ClientAppointmentStatuses): ClientAppointment {
  const [cut] = SERVICES;
  const [maria] = STYLISTS;
  const start = new Date(Date.now() + daysFromToday * DAY_MS);
  start.setHours(12, 0, 0, 0);
  return {
    id,
    start,
    endsAt: new Date(start.getTime() + cut.durationMin * MINUTE_MS),
    status,
    depositCents: Math.round(cut.priceCents * cut.depositRate),
    priceCents: cut.priceCents,
    serviceName: cut.name,
    stylistName: maria.name,
    attendanceConfirmedAt: null,
  };
}

/**
 * Demo: όποιο email, κωδικός 123456. Όλα ζουν στη μνήμη και χάνονται με το F5.
 */
@Injectable()
export class DemoClientGateway extends ClientGateway {
  public static readonly CODE = "123456";
  private email: string | null = null;
  private savedProfile: ClientProfile | null = null;
  private savedAppointments: ClientAppointment[] = [
    demoAppointment("demo-tomorrow", 1, ClientAppointmentStatuses.CONFIRMED),
    demoAppointment("demo-next", 3, ClientAppointmentStatuses.CONFIRMED),
    demoAppointment("demo-past", -30, ClientAppointmentStatuses.DONE),
  ];

  /**
   * Δέχεται κάθε διεύθυνση με @.
   */
  public async sendCode(email: string): Promise<boolean> {
    return email.includes("@");
  }

  /**
   * Δέχεται μόνο τον κωδικό του demo.
   */
  public async verifyCode(email: string, code: string): Promise<boolean> {
    const isCorrect = code === DemoClientGateway.CODE;
    this.email = isCorrect ? email : null;
    return isCorrect;
  }

  /**
   * Το email που έδωσε στη σύνδεση.
   */
  public async signedInEmail(): Promise<string | null> {
    return this.email;
  }

  /**
   * Ξεχνά τη σύνδεση (όχι την καρτέλα, όπως και στη βάση).
   */
  public async signOut(): Promise<void> {
    this.email = null;
  }

  /**
   * Η καρτέλα, μόνο όσο είναι συνδεδεμένος.
   */
  public async profile(): Promise<ClientProfile | null> {
    return this.email ? this.savedProfile : null;
  }

  /**
   * Κρατά όνομα και κινητό (μόνο ψηφία), εκτός από το «κινητό άλλης καρτέλας».
   */
  public async linkProfile(name: string, phone: string): Promise<LinkResult> {
    const digits = phone.replace(/\D/g, "");
    if (!this.email) {
      return { ok: false, reason: LinkFailureReasons.FAILED };
    }
    if (digits === DEMO_TAKEN_PHONE) {
      return { ok: false, reason: LinkFailureReasons.PHONE_TAKEN };
    }
    this.savedProfile = { id: "demo-client", name: name.trim(), phone: digits, email: this.email };
    return { ok: true, profile: this.savedProfile };
  }

  /**
   * Δύο ραντεβού: ένα σε 3 μέρες και ένα πριν από έναν μήνα.
   */
  public async appointments(): Promise<ClientAppointment[]> {
    return this.savedProfile && this.email ? this.savedAppointments : [];
  }

  /**
   * Ακυρώνει, με τους ίδιους κανόνες με τη βάση: δικό του, μελλοντικό, ενεργό.
   */
  public async cancel(appointmentId: string): Promise<boolean> {
    const appointment = this.savedAppointments.find((candidate) => candidate.id === appointmentId);
    const isActive =
      appointment?.status === ClientAppointmentStatuses.CONFIRMED ||
      appointment?.status === ClientAppointmentStatuses.PENDING_PAYMENT;
    if (!appointment || !isActive || appointment.start.getTime() <= Date.now()) {
      return false;
    }
    this.savedAppointments = this.savedAppointments.map((candidate) =>
      candidate.id === appointmentId ? { ...candidate, status: ClientAppointmentStatuses.CANCELLED } : candidate,
    );
    return true;
  }

  /**
   * «Θα έρθω», με τους ίδιους κανόνες με τη βάση: επιβεβαιωμένο και μέσα στις 48 ώρες.
   */
  public async confirmAttendance(appointmentId: string): Promise<boolean> {
    const appointment = this.savedAppointments.find((candidate) => candidate.id === appointmentId);
    if (
      !appointment ||
      appointment.status !== ClientAppointmentStatuses.CONFIRMED ||
      !isInAttendanceWindow(appointment.start, new Date())
    ) {
      return false;
    }
    this.savedAppointments = this.savedAppointments.map((candidate) =>
      candidate.id === appointmentId ? { ...candidate, attendanceConfirmedAt: candidate.attendanceConfirmedAt ?? new Date() } : candidate,
    );
    return true;
  }

  /**
   * Η συμβουλή φροντίδας του demo, μόνο για συνδεδεμένο πελάτη με καρτέλα.
   */
  public async careTip(): Promise<string> {
    return this.savedProfile && this.email
      ? "Σαμπουάν χωρίς θειικά τις πρώτες 2 εβδομάδες και μάσκα μία φορά την εβδομάδα."
      : "";
  }

  /**
   * Στο demo δεν υπάρχουν αληθινές φωτογραφίες: δύο κάρτες χωρίς εικόνα.
   */
  public async hairPhotos(): Promise<ClientHairPhoto[]> {
    if (!this.savedProfile || !this.email) {
      return [];
    }
    const visitDay = this.savedAppointments[1].start;
    return [
      { id: "demo-before", kind: "before", url: "assets/img/cat-care.jpg", createdAt: visitDay },
      { id: "demo-after", kind: "after", url: "assets/img/cat-color.jpg", createdAt: visitDay },
    ];
  }

  /**
   * Σβήνει την καρτέλα και αποσυνδέει.
   */
  public async deleteMyData(): Promise<boolean> {
    this.savedProfile = null;
    this.savedAppointments = [];
    this.email = null;
    return true;
  }
}
