import { DatePipe } from "@angular/common";
import { Component, computed, effect, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { addIcons } from "ionicons";
import { calendarOutline } from "ionicons/icons";
import { IonBackButton } from "@ionic/angular/ion-back-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonContent } from "@ionic/angular/ion-content";
import { IonDatetime } from "@ionic/angular/ion-datetime";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonSegment } from "@ionic/angular/ion-segment";
import { IonSegmentButton } from "@ionic/angular/ion-segment-button";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";

import { OwnerAppointment, OwnerGateway } from "../../../core/data/owner-gateway";
import { SalonGateway, Stylist } from "../../../core/data/salon-gateway";
import { STATUS_LABELS } from "../appointment-status-labels";

/**
 * Οι δύο προβολές του ημερολογίου.
 */
export enum CalendarViews {
  DAY = "day",
  WEEK = "week",
}

/** Πόσες μέρες δείχνει η κάθε προβολή. */
const DAYS_IN_VIEW: Record<CalendarViews, number> = {
  [CalendarViews.DAY]: 1,
  [CalendarViews.WEEK]: 7,
};

/** Το μήκος του «YYYY-MM-DD». */
const ISO_DATE_LENGTH = 10;

/**
 * Γράφει μια ημερομηνία ως «YYYY-MM-DD» σε τοπική ώρα (το toISOString θα τη γύριζε σε UTC).
 */
function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
}

/**
 * Το ημερολόγιο του ιδιοκτήτη: επιλογή ημερομηνίας, μέρα/εβδομάδα, επιλογή κομμωτή και τα ραντεβού.
 */
@Component({
  selector: "app-owner-calendar",
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonDatetime,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonIcon,
    RouterLink,
  ],
  templateUrl: "./owner-calendar.page.html",
  styleUrl: "./owner-calendar.page.scss",
})
export class OwnerCalendarPage {
  private readonly owner = inject(OwnerGateway);
  private readonly salon = inject(SalonGateway);

  /** Οι λέξεις των καταστάσεων, για το template. */
  public readonly STATUS_LABELS = STATUS_LABELS;

  /** Ο επιλεγμένος κομμωτής. Κενό id σημαίνει «Όλοι». */
  public readonly stylistId = signal("");
  public readonly stylists = signal<Stylist[]>([]);
  public readonly selectedIso = signal(toIsoDate(new Date()));
  /** Το enum, για το template. */
  public readonly CalendarViews = CalendarViews;
  public readonly view = signal<CalendarViews>(CalendarViews.DAY);
  public readonly appointments = signal<OwnerAppointment[]>([]);

  /** Οι μέρες με ραντεβού βγαίνουν χρωματιστές στην επιλογή ημερομηνίας. */
  public readonly busyDays = computed(() =>
    this.appointments().map((appointment) => ({
      date: toIsoDate(appointment.start),
      textColor: "#ffffff",
      backgroundColor: "var(--ion-color-primary)",
    })),
  );

  constructor() {
    addIcons({ calendarOutline });
    effect(() => {
      const selectedIso = this.selectedIso();
      const view = this.view();
      const stylistId = this.stylistId();
      void this.reload(selectedIso, view, stylistId);
    });
    void this.loadStylists();
  }

  /**
   * Φέρνει τους κομμωτές του μαγαζιού, για την επιλογή πάνω από τη λίστα.
   */
  public async loadStylists(): Promise<void> {
    const salonData = await this.salon.loadSalon();
    this.stylists.set(salonData.stylists);
  }

  /**
   * Διαλέγει κομμωτή ("" = Όλοι).
   */
  public onStylist(value: string | number | undefined): void {
    this.stylistId.set(typeof value === "string" ? value : "");
  }

  /**
   * Διαλέγει προβολή (μέρα ή εβδομάδα).
   */
  public onView(value: string | number | undefined): void {
    this.view.set(value === CalendarViews.WEEK ? CalendarViews.WEEK : CalendarViews.DAY);
  }

  /**
   * Κρατά την ημερομηνία που διαλέχτηκε (μόνο το κομμάτι «YYYY-MM-DD»).
   */
  public onDate(event: CustomEvent<{ value?: string | string[] | null }>): void {
    const pickedValue = event.detail.value;
    if (typeof pickedValue === "string" && pickedValue.length >= ISO_DATE_LENGTH) {
      this.selectedIso.set(pickedValue.slice(0, ISO_DATE_LENGTH));
    }
  }

  /**
   * Φέρνει τα ραντεβού της μέρας ή της εβδομάδας που διαλέχτηκε.
   * @param selectedIso Η πρώτη μέρα, ως «YYYY-MM-DD»
   * @param view Μέρα ή εβδομάδα
   * @param stylistId Ο κομμωτής ("" = Όλοι)
   */
  public async reload(selectedIso: string, view: CalendarViews, stylistId: string): Promise<void> {
    const from = new Date(`${selectedIso}T00:00:00`);
    const to = new Date(from);
    to.setDate(to.getDate() + DAYS_IN_VIEW[view]);
    this.appointments.set(await this.owner.appointments(stylistId, from, to));
  }
}
