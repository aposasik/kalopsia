import { computed, inject } from "@angular/core";
import { patchState, signalStore, withComputed, withMethods, withState } from "@ngrx/signals";

import {
  ClientAppointment,
  ClientAppointmentStatuses,
  ClientGateway,
  ClientHairPhoto,
  ClientProfile,
  LinkResult,
} from "../../../core/data/client-gateway";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Ο λογαριασμός του πελάτη: κοινός για τις καρτέλες Ραντεβού, Τα μαλλιά μου, Προφίλ
 * ═══════════════════════════════════════════════════════════════════════════
 */

/**
 * Πού βρίσκεται ο πελάτης στη σύνδεση.
 */
export enum AccountStages {
  /** Δεν ξέρουμε ακόμα (διαβάζεται η αποθηκευμένη σύνδεση). */
  LOADING = "loading",
  /** Δεν είναι συνδεδεμένος. */
  SIGNED_OUT = "signed_out",
  /** Συνδέθηκε, αλλά δεν έχει δώσει όνομα και κινητό. */
  NEEDS_PROFILE = "needs_profile",
  /** Έτοιμος: έχει καρτέλα. */
  READY = "ready",
}

interface AccountState {
  stage: AccountStages;
  email: string | null;
  profile: ClientProfile | null;
  appointments: ClientAppointment[];
  photos: ClientHairPhoto[];
  careTip: string;
}

const initialState: AccountState = {
  stage: AccountStages.LOADING,
  email: null,
  profile: null,
  appointments: [],
  photos: [],
  careTip: "",
};

/**
 * Είναι το ραντεβού ενεργό και μελλοντικό; Μόνο τότε ακυρώνεται.
 * @param appointment Το ραντεβού
 * @param now Η τωρινή στιγμή
 */
export function canCancel(appointment: ClientAppointment, now: Date): boolean {
  const isActive =
    appointment.status === ClientAppointmentStatuses.CONFIRMED ||
    appointment.status === ClientAppointmentStatuses.PENDING_PAYMENT;
  return isActive && appointment.start.getTime() > now.getTime();
}

/**
 * Το store του λογαριασμού. providedIn root: ένα για όλη την εφαρμογή, ώστε οι καρτέλες να βλέπουν το ίδιο.
 */
export const ClientAccountStore = signalStore(
  { providedIn: "root" },
  withState(initialState),
  withComputed((store) => ({
    /** Τα μελλοντικά ραντεβού, το πιο κοντινό πρώτο. */
    upcoming: computed(() =>
      store
        .appointments()
        .filter((appointment) => appointment.start.getTime() > Date.now())
        .sort((first, second) => first.start.getTime() - second.start.getTime()),
    ),
    /** Τα περασμένα, το πιο πρόσφατο πρώτο. */
    past: computed(() => store.appointments().filter((appointment) => appointment.start.getTime() <= Date.now())),
  })),
  withMethods((store, gateway = inject(ClientGateway)) => {
    /**
     * Φέρνει ραντεβού και φωτογραφίες, όταν υπάρχει καρτέλα.
     */
    async function loadData(): Promise<void> {
      const [appointments, photos, careTip] = await Promise.all([
        gateway.appointments(),
        gateway.hairPhotos(),
        gateway.careTip(),
      ]);
      patchState(store, { appointments, photos, careTip });
    }

    /**
     * Διαβάζει σύνδεση και καρτέλα και αποφασίζει το στάδιο.
     */
    async function refresh(): Promise<void> {
      const email = await gateway.signedInEmail();
      if (!email) {
        patchState(store, { ...initialState, stage: AccountStages.SIGNED_OUT });
        return;
      }
      const profile = await gateway.profile();
      patchState(store, { email, profile, stage: profile ? AccountStages.READY : AccountStages.NEEDS_PROFILE });
      if (profile) {
        await loadData();
      }
    }

    return {
      refresh,

      /**
       * Στέλνει κωδικό στο email.
       * @param email Το email
       */
      sendCode(email: string): Promise<boolean> {
        return gateway.sendCode(email.trim());
      },

      /**
       * Ελέγχει τον κωδικό και, αν είναι σωστός, φορτώνει τον λογαριασμό.
       * @param email Το email
       * @param code Τα 6 ψηφία
       */
      async verifyCode(email: string, code: string): Promise<boolean> {
        const isCorrect = await gateway.verifyCode(email.trim(), code.trim());
        if (isCorrect) {
          await refresh();
        }
        return isCorrect;
      },

      /**
       * Δένει όνομα και κινητό και φορτώνει τα δεδομένα.
       * @param name Το όνομα
       * @param phone Το κινητό
       */
      async saveProfile(name: string, phone: string): Promise<LinkResult> {
        const result = await gateway.linkProfile(name, phone);
        if (result.ok) {
          patchState(store, { profile: result.profile, stage: AccountStages.READY });
          await loadData();
        }
        return result;
      },

      /**
       * Ακυρώνει και ξαναφορτώνει τα ραντεβού.
       * @param appointmentId Το ραντεβού
       */
      async cancel(appointmentId: string): Promise<boolean> {
        const isCancelled = await gateway.cancel(appointmentId);
        if (isCancelled) {
          patchState(store, { appointments: await gateway.appointments() });
        }
        return isCancelled;
      },

      /**
       * «Θα έρθω» και ξαναφορτώνει τα ραντεβού.
       * @param appointmentId Το ραντεβού
       */
      async confirmAttendance(appointmentId: string): Promise<boolean> {
        const isConfirmed = await gateway.confirmAttendance(appointmentId);
        if (isConfirmed) {
          patchState(store, { appointments: await gateway.appointments() });
        }
        return isConfirmed;
      },

      /**
       * Αποσυνδέει.
       */
      async signOut(): Promise<void> {
        await gateway.signOut();
        patchState(store, { ...initialState, stage: AccountStages.SIGNED_OUT });
      },

      /**
       * Σβήνει τα στοιχεία (GDPR) και επιστρέφει στην αρχή.
       */
      async deleteMyData(): Promise<boolean> {
        const isDeleted = await gateway.deleteMyData();
        if (isDeleted) {
          patchState(store, { ...initialState, stage: AccountStages.SIGNED_OUT });
        }
        return isDeleted;
      },
    };
  }),
);
