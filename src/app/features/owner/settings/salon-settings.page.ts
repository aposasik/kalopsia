import { Component, inject, OnInit, signal } from "@angular/core";
import { addIcons } from "ionicons";
import { addOutline, cutOutline, sparklesOutline } from "ionicons/icons";
import { IonBackButton } from "@ionic/angular/ion-back-button";
import { IonButton } from "@ionic/angular/ion-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonInput } from "@ionic/angular/ion-input";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonSegment } from "@ionic/angular/ion-segment";
import { IonSegmentButton } from "@ionic/angular/ion-segment-button";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToggle } from "@ionic/angular/ion-toggle";
import { IonToolbar } from "@ionic/angular/ion-toolbar";

import { OpeningHours } from "../../../core/data/salon-gateway";
import {
  SalonSettingsGateway,
  ServiceSettings,
  StylistSettings,
} from "../../../core/data/salon-settings-gateway";
import { parseEuroToCents } from "../../../core/domain/money";

/**
 * Οι τρεις καρτέλες της σελίδας.
 */
export enum SettingsTabs {
  SERVICES = "services",
  STYLISTS = "stylists",
  HOURS = "hours",
}

/**
 * Μία μέρα στη φόρμα του ωραρίου: και οι κλειστές μέρες έχουν γραμμή, για να ανοίξουν με ένα πάτημα.
 */
export interface WeekDayRow {
  weekday: number;
  dayName: string;
  isOpen: boolean;
  open: string;
  close: string;
}

/** Οι μέρες με τη σειρά που τις σκέφτεται το μαγαζί (Δευτέρα πρώτη). weekday όπως το getDay(): 0 = Κυριακή. */
const WEEK_DAYS: { weekday: number; dayName: string }[] = [
  { weekday: 1, dayName: "Δευτέρα" },
  { weekday: 2, dayName: "Τρίτη" },
  { weekday: 3, dayName: "Τετάρτη" },
  { weekday: 4, dayName: "Πέμπτη" },
  { weekday: 5, dayName: "Παρασκευή" },
  { weekday: 6, dayName: "Σάββατο" },
  { weekday: 0, dayName: "Κυριακή" },
];

/** Οι ώρες που προτείνονται όταν ανοίγει μια κλειστή μέρα. */
const DEFAULT_OPEN = "10:00";
const DEFAULT_CLOSE = "18:00";

/** Οι τιμές μιας νέας υπηρεσίας. */
const NEW_SERVICE_MINUTES = 30;
const NEW_SERVICE_DEPOSIT_RATE = 0.3;

const PERCENT = 100;

/**
 * Φτιάχνει τις 7 γραμμές της φόρμας από τις ανοιχτές μέρες της βάσης.
 * @param hours Οι ανοιχτές μέρες
 */
export function toWeekRows(hours: OpeningHours[]): WeekDayRow[] {
  return WEEK_DAYS.map(({ weekday, dayName }) => {
    const openDay = hours.find((savedDay) => savedDay.weekday === weekday);
    return {
      weekday,
      dayName,
      isOpen: !!openDay,
      open: openDay?.open ?? DEFAULT_OPEN,
      close: openDay?.close ?? DEFAULT_CLOSE,
    };
  });
}

/**
 * Κρατά μόνο τις ανοιχτές μέρες, όπως τις θέλει η βάση.
 * @param rows Οι 7 γραμμές της φόρμας
 */
export function toOpeningHours(rows: WeekDayRow[]): OpeningHours[] {
  return rows.filter((row) => row.isOpen).map(({ weekday, open, close }) => ({ weekday, open, close }));
}

/**
 * Ο ιδιοκτήτης αλλάζει τιμοκατάλογο, κομμωτές και ωράριο. Τίποτα δεν σβήνεται: κρύβεται (διακόπτης «Ενεργή»).
 */
@Component({
  selector: "app-salon-settings",
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonIcon,
    IonInput,
    IonToggle,
    IonButton,
  ],
  templateUrl: "./salon-settings.page.html",
  styleUrl: "./salon-settings.page.scss",
})
export class SalonSettingsPage implements OnInit {
  private readonly settingsGateway = inject(SalonSettingsGateway);

  /** Το enum, για το template. */
  public readonly SettingsTabs = SettingsTabs;
  public readonly PERCENT = PERCENT;
  public readonly tab = signal(SettingsTabs.SERVICES);
  public readonly services = signal<ServiceSettings[]>([]);
  public readonly stylists = signal<StylistSettings[]>([]);
  public readonly week = signal<WeekDayRow[]>([]);
  /** Το μήνυμα κάτω από την καρτέλα (αποθηκεύτηκε / τι πήγε στραβά). */
  public readonly message = signal<string | null>(null);

  /**
   * Γράφει τα εικονίδια που χρησιμοποιεί η σελίδα.
   */
  constructor() {
    addIcons({ addOutline, cutOutline, sparklesOutline });
  }

  /**
   * Φέρνει τις ρυθμίσεις.
   */
  public ngOnInit(): void {
    void this.reload();
  }

  /**
   * Ξαναφέρνει όλες τις ρυθμίσεις από τη βάση (σβήνει ό,τι δεν αποθηκεύτηκε).
   */
  public async reload(): Promise<void> {
    const settings = await this.settingsGateway.load();
    this.services.set(settings.services);
    this.stylists.set(settings.stylists);
    this.week.set(toWeekRows(settings.hours));
  }

  /**
   * Αλλάζει καρτέλα και σβήνει το παλιό μήνυμα.
   * @param tab Η νέα καρτέλα
   */
  public showTab(tab: SettingsTabs): void {
    this.tab.set(tab);
    this.message.set(null);
  }

  /*
   * ═══════════════════════════════════════════════════════════════════════════
   * Υπηρεσίες
   * ═══════════════════════════════════════════════════════════════════════════
   */

  /**
   * Αλλάζει ένα πεδίο μιας υπηρεσίας στη φόρμα (όχι ακόμα στη βάση).
   * @param serviceIndex Ποια υπηρεσία
   * @param changes Τα πεδία που άλλαξαν
   */
  public editService(serviceIndex: number, changes: Partial<ServiceSettings>): void {
    this.services.update((services) =>
      services.map((service, index) => (index === serviceIndex ? { ...service, ...changes } : service)),
    );
  }

  /**
   * Η τιμή γράφεται σε ευρώ· κρατιέται σε λεπτά. Λάθος τιμή γίνεται -1, για να τη σταματήσει η «Αποθήκευση».
   * @param serviceIndex Ποια υπηρεσία
   * @param euroText Ό,τι γράφτηκε
   */
  public editPrice(serviceIndex: number, euroText: string | null | undefined): void {
    this.editService(serviceIndex, { priceCents: parseEuroToCents(euroText ?? "") ?? -1 });
  }

  /**
   * Προσθέτει κενή υπηρεσία στο τέλος.
   */
  public addService(): void {
    this.services.update((services) => [
      ...services,
      {
        id: "",
        name: "",
        priceCents: 0,
        durationMin: NEW_SERVICE_MINUTES,
        depositRate: NEW_SERVICE_DEPOSIT_RATE,
        byRequest: false,
        isActive: true,
      },
    ]);
  }

  /**
   * Ελέγχει και αποθηκεύει μία υπηρεσία.
   * @param service Η υπηρεσία
   */
  public async saveService(service: ServiceSettings): Promise<void> {
    const problem = checkService(service);
    if (problem) {
      this.message.set(problem);
      return;
    }
    const isSaved = await this.settingsGateway.saveService(service);
    this.message.set(isSaved ? `Αποθηκεύτηκε: ${service.name}` : "Δεν αποθηκεύτηκε. Δοκίμασε ξανά.");
    if (isSaved) {
      await this.reload();
    }
  }

  /*
   * ═══════════════════════════════════════════════════════════════════════════
   * Κομμωτές
   * ═══════════════════════════════════════════════════════════════════════════
   */

  /**
   * Αλλάζει έναν κομμωτή στη φόρμα.
   * @param stylistIndex Ποιος
   * @param changes Τα πεδία που άλλαξαν
   */
  public editStylist(stylistIndex: number, changes: Partial<StylistSettings>): void {
    this.stylists.update((stylists) =>
      stylists.map((stylist, index) => (index === stylistIndex ? { ...stylist, ...changes } : stylist)),
    );
  }

  /**
   * Προσθέτει κενό κομμωτή στο τέλος.
   */
  public addStylist(): void {
    this.stylists.update((stylists) => [...stylists, { id: "", name: "", isActive: true }]);
  }

  /**
   * Αποθηκεύει έναν κομμωτή.
   * @param stylist Ο κομμωτής
   */
  public async saveStylist(stylist: StylistSettings): Promise<void> {
    if (!stylist.name.trim()) {
      this.message.set("Γράψε όνομα.");
      return;
    }
    const isSaved = await this.settingsGateway.saveStylist(stylist);
    this.message.set(isSaved ? `Αποθηκεύτηκε: ${stylist.name}` : "Δεν αποθηκεύτηκε. Δοκίμασε ξανά.");
    if (isSaved) {
      await this.reload();
    }
  }

  /*
   * ═══════════════════════════════════════════════════════════════════════════
   * Ωράριο
   * ═══════════════════════════════════════════════════════════════════════════
   */

  /**
   * Αλλάζει μία μέρα στη φόρμα.
   * @param weekday Η μέρα (0 = Κυριακή)
   * @param changes Τα πεδία που άλλαξαν
   */
  public editDay(weekday: number, changes: Partial<WeekDayRow>): void {
    this.week.update((rows) => rows.map((row) => (row.weekday === weekday ? { ...row, ...changes } : row)));
  }

  /**
   * Αποθηκεύει όλη την εβδομάδα μαζί.
   */
  public async saveHours(): Promise<void> {
    const wrongDay = this.week().find((row) => row.isOpen && row.close <= row.open);
    if (wrongDay) {
      this.message.set(`${wrongDay.dayName}: το κλείσιμο πρέπει να είναι μετά το άνοιγμα.`);
      return;
    }
    const isSaved = await this.settingsGateway.saveHours(toOpeningHours(this.week()));
    this.message.set(isSaved ? "Το ωράριο αποθηκεύτηκε." : "Δεν αποθηκεύτηκε. Δοκίμασε ξανά.");
  }
}

/**
 * Ό,τι θα αρνιόταν η βάση, το λέμε πριν φύγει.
 * @param service Η υπηρεσία
 * @returns Το πρόβλημα με λέξεις, ή null αν είναι εντάξει
 */
export function checkService(service: ServiceSettings): string | null {
  if (!service.name.trim()) {
    return "Γράψε όνομα υπηρεσίας.";
  }
  if (service.priceCents < 0) {
    return `${service.name}: η τιμή δεν είναι σωστή.`;
  }
  if (!Number.isInteger(service.durationMin) || service.durationMin <= 0) {
    return `${service.name}: η διάρκεια πρέπει να είναι λεπτά, πάνω από 0.`;
  }
  if (service.depositRate < 0 || service.depositRate > 1) {
    return `${service.name}: η προκαταβολή είναι από 0 έως 100%.`;
  }
  return null;
}
