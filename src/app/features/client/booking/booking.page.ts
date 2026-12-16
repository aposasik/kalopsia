import { Component, computed, DestroyRef, inject, input, OnInit, signal } from "@angular/core";
import { IonButton } from "@ionic/angular/ion-button";
import { IonContent } from "@ionic/angular/ion-content";
import { IonFooter } from "@ionic/angular/ion-footer";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonInput } from "@ionic/angular/ion-input";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonList } from "@ionic/angular/ion-list";
import { IonModal } from "@ionic/angular/ion-modal";
import { IonNote } from "@ionic/angular/ion-note";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { Router } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { addIcons } from "ionicons";
import {
  arrowBackOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  chevronForwardOutline,
} from "ionicons/icons";

import { BookingFailureReasons, Service, Stylist } from "../../../core/data/salon-gateway";
import { BookingStore, slotsFor } from "./booking.store";
import { formatEuro } from "../../../core/domain/money";
import { SERVICE_CATEGORIES, SERVICE_ICONS, ServiceCategoryId, serviceCategory, serviceIcon } from "../../../core/salon/service-icon";
import { ClientAccountStore } from "../account/client-account.store";

/**
 * Τα φύλλα που ανεβαίνουν πάνω από τον τιμοκατάλογο.
 */
export enum BookingSheets {
  STYLIST = "stylist",
  TIME = "time",
  SUMMARY = "summary",
}

/** Τα ελάχιστα γράμματα ονόματος και ψηφία τηλεφώνου: τα ίδια όρια με τη βάση. */
const MIN_NAME_LENGTH = 2;
const MIN_PHONE_DIGITS = 10;

/**
 * Η οθόνη κράτησης: ο τιμοκατάλογος και τα φύλλα για κομμωτή, ώρα και σύνοψη.
 */
import { DepositPolicyComponent } from "./deposit-policy.component";
import { SALON_TIME_ZONE } from "../../../core/domain/salon-time";
@Component({
  selector: "app-booking",
  providers: [BookingStore],
  imports: [
    DepositPolicyComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonFooter,
    IonButton,
    IonIcon,
    IonModal,
    IonInput,
    TranslocoPipe,
  ],
  templateUrl: "./booking.page.html",
  styleUrl: "./booking.page.scss",
})
export class BookingPage implements OnInit {
  public readonly store = inject(BookingStore);
  /** Το enum, για το template. */
  public readonly BookingSheets = BookingSheets;
  /** Από το ?serviceId=… (το link «Κλείσε ξανά»). */
  public readonly serviceId = input<string>();
  public readonly stylistId = input<string>();
  public readonly step = input<string>();
  /** Από το ?category=… (κάρτα κατηγορίας στην Αρχική). */
  public readonly category = input<string>();
  public readonly categories = SERVICE_CATEGORIES;
  /** Η κατηγορία που φιλτράρει τη λίστα· null = όλες. */
  public readonly pickedCategory = signal<ServiceCategoryId | null>(null);
  /** Οι υπηρεσίες που φαίνονται, ανάλογα με το φίλτρο. */
  public readonly visibleServices = computed(() => {
    const picked = this.pickedCategory();
    const services = this.store.services();
    return picked ? services.filter((service) => serviceCategory(service.name, service.byRequest) === picked) : services;
  });
  public readonly sheet = signal<BookingSheets | null>(null);
  /** ≥992px: το παράθυρο κράτησης ανοίγει στο κέντρο αντί για φύλλο από κάτω. */
  public readonly isDesktop = signal(false);
  public readonly isDone = signal(false);
  public readonly name = signal("");
  public readonly phone = signal("");
  /** Το κλειδί μετάφρασης του μηνύματος λάθους, ή null. */
  public readonly problem = signal<string | null>(null);
  private readonly router = inject(Router);
  private readonly account = inject(ClientAccountStore);

  constructor() {
    const query = window.matchMedia("(min-width: 992px)");
    this.isDesktop.set(query.matches);
    const onChange = (event: MediaQueryListEvent): void => this.isDesktop.set(event.matches);
    query.addEventListener("change", onChange);
    inject(DestroyRef).onDestroy(() => query.removeEventListener("change", onChange));
    addIcons({
      arrowBackOutline,
      checkmarkCircle,
      checkmarkCircleOutline,
      chevronForwardOutline,
      ...SERVICE_ICONS,
    });
  }

  /**
   * Φέρνει το μαγαζί. Αν ο πελάτης είναι συνδεδεμένος, συμπληρώνει μόνο του όνομα και κινητό. Με ?step=time ανοίγει κατευθείαν στις ώρες της υπηρεσίας και του κομμωτή που δόθηκαν· με σκέτο ?serviceId ανοίγει στον κομμωτή.
   */
  public async ngOnInit(): Promise<void> {
    const fromLink = this.categories.find((category) => category.id === this.category());
    this.pickedCategory.set(fromLink?.id ?? null);
    await Promise.all([this.store.load(), this.account.refresh()]);
    const profile = this.account.profile();
    if (profile) {
      this.name.set(profile.name);
      this.phone.set(profile.phone);
    }
    const serviceId = this.serviceId();
    const stylistId = this.stylistId();
    if (this.step() === "time" && serviceId && stylistId) {
      this.preselect(serviceId, stylistId);
    }
    else if (serviceId) {
      // Από τις «Δημοφιλείς» της Αρχικής: η υπηρεσία είναι ήδη διαλεγμένη, πάμε στον κομμωτή.
      const service = this.store.services().find((salonService) => salonService.id === serviceId);
      if (service) {
        this.pickService(service);
      }
    }
  }

  /**
   * Διαλέγει υπηρεσία και κομμωτή από το link και ανοίγει το φύλλο ώρας.
   */
  private preselect(serviceId: string, stylistId: string): void {
    const service = this.store.services().find((salonService) => salonService.id === serviceId);
    const stylist = this.store.stylists().find((salonStylist) => salonStylist.id === stylistId);
    if (service && stylist) {
      this.store.selectService(service);
      void this.store.selectStylist(stylist);
      this.sheet.set(BookingSheets.TIME);
    }
  }

  /**
   * Διαλέγει υπηρεσία. Μεγάλη αλλαγή (byRequest) πάει σε αίτημα με selfie αντί για ώρα.
   */
  public pickService(service: Service): void {
    if (service.byRequest) {
      void this.router.navigate(["/request", service.id]);
      return;
    }
    this.isDone.set(false);
    this.store.selectService(service);
    this.sheet.set(BookingSheets.STYLIST);
  }

  /**
   * Διαλέγει κομμωτή και πάει στις ώρες.
   */
  public pickStylist(stylist: Stylist): void {
    void this.store.selectStylist(stylist);
    this.sheet.set(BookingSheets.TIME);
  }

  /**
   * Ελέγχει αν η μέρα έχει έστω μία ελεύθερη ώρα. Αν όχι, το κουμπί της βγαίνει αχνό.
   */
  public hasSlots(day: Date): boolean {
    const service = this.store.service();
    const stylist = this.store.stylist();
    return (
      !!service &&
      !!stylist &&
      slotsFor(service, this.store.hours(), this.store.busy(), day).length > 0
    );
  }

  /**
   * Ελέγχει όνομα και τηλέφωνο με τα ίδια όρια με τη βάση.
   */
  public canBook(): boolean {
    return this.name().trim().length >= MIN_NAME_LENGTH && this.phone().replace(/\D/g, "").length >= MIN_PHONE_DIGITS;
  }

  /**
   * Στέλνει την κράτηση και δείχνει το αποτέλεσμα.
   */
  public async confirm(): Promise<void> {
    this.problem.set(null);
    const result = await this.store.book(this.name().trim(), this.phone().trim());
    if (result.ok) {
      this.sheet.set(null);
      this.isDone.set(true);
    }
    else if (result.reason === BookingFailureReasons.TAKEN) {
      // Πίσω στις ώρες: η πιασμένη έχει φύγει από τη λίστα
      this.problem.set("booking.taken");
      this.sheet.set(BookingSheets.TIME);
    }
    else {
      this.problem.set(result.reason === BookingFailureReasons.CLOSED ? "booking.closed" : "booking.failed");
    }
  }

  /**
   * Γράφει τα λεπτά ως ευρώ, με τον ελληνικό τρόπο (12,50 €).
   */
  public icon(name: string, byRequest: boolean): string {
    return serviceIcon(name, byRequest);
  }

  public euro(cents: number): string {
    return formatEuro(cents);
  }

  /**
   * Γράφει μια μέρα για το κουμπί της (π.χ. «Τρι 8/1»), σε ώρα Σύρου.
   */
  public dayLabel(day: Date): string {
    return day.toLocaleDateString("el-GR", { weekday: "short", day: "numeric", month: "numeric", timeZone: SALON_TIME_ZONE });
  }

  /**
   * Γράφει μια ώρα έναρξης (24ωρο), σε ώρα Σύρου.
   */
  public timeLabel(slot: Date): string {
    return slot.toLocaleTimeString("el-GR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: SALON_TIME_ZONE });
  }
}
