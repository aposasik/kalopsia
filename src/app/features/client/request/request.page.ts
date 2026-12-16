import { Component, computed, inject, input, OnDestroy, signal } from "@angular/core";
import { IonBackButton } from "@ionic/angular/ion-back-button";
import { IonButton } from "@ionic/angular/ion-button";
import { IonButtons } from "@ionic/angular/ion-buttons";
import { IonCheckbox } from "@ionic/angular/ion-checkbox";
import { IonContent } from "@ionic/angular/ion-content";
import { IonHeader } from "@ionic/angular/ion-header";
import { IonInput } from "@ionic/angular/ion-input";
import { IonItem } from "@ionic/angular/ion-item";
import { IonList } from "@ionic/angular/ion-list";
import { IonSelect } from "@ionic/angular/ion-select";
import { IonSelectOption } from "@ionic/angular/ion-select-option";
import { IonTextarea } from "@ionic/angular/ion-textarea";
import { IonTitle } from "@ionic/angular/ion-title";
import { IonToolbar } from "@ionic/angular/ion-toolbar";
import { TranslocoPipe } from "@jsverse/transloco";

import { ReplyChannels, RequestFailureReasons, RequestGateway } from "../../../core/data/request-gateway";
import { shrink } from "../../../shared/photo/fit";
import { PhotoOrigins, PhotoSource } from "../../../shared/photo/photo-source";

/**
 * Σε ποιο σημείο είναι η φόρμα του αιτήματος.
 */
export enum RequestFormStates {
  IDLE = "idle",
  SENDING = "sending",
  SENT = "sent",
}

/** Τα ελάχιστα μήκη: τα ίδια όρια με τη βάση. */
const MIN_WISH_LENGTH = 5;
const MIN_NAME_LENGTH = 2;
const MIN_PHONE_DIGITS = 10;

/**
 * Αίτημα με selfie, για υπηρεσία που δεν κλείνεται αμέσως (π.χ. balayage).
 */
@Component({
  selector: "app-request",
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonTextarea,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonCheckbox,
    IonButton,
    TranslocoPipe,
  ],
  templateUrl: "./request.page.html",
  styleUrl: "./request.page.scss",
})
export class RequestPage implements OnDestroy {
  private readonly gateway = inject(RequestGateway);
  private readonly photos = inject(PhotoSource);

  /** Τα enum, για το template. */
  public readonly PhotoOrigins = PhotoOrigins;
  public readonly ReplyChannels = ReplyChannels;
  public readonly RequestFormStates = RequestFormStates;

  /** Το id της υπηρεσίας, από τη διεύθυνση /request/:serviceId. */
  public readonly serviceId = input.required<string>();

  public readonly wish = signal("");
  public readonly preferred = signal("");
  public readonly channel = signal<ReplyChannels>(ReplyChannels.VIBER);
  public readonly name = signal("");
  public readonly phone = signal("");
  public readonly hasConsent = signal(false);
  public readonly photo = signal<Blob | null>(null);
  /** Η διεύθυνση της προεπισκόπησης. Ζει μόνο στη μνήμη του browser. */
  public readonly preview = signal<string | null>(null);
  public readonly state = signal<RequestFormStates>(RequestFormStates.IDLE);
  public readonly problem = signal<string | null>(null);

  /** Όλα τα υποχρεωτικά: τι θέλει, φωτογραφία, όνομα, κινητό και συγκατάθεση. */
  public readonly canSend = computed(
    () =>
      this.wish().trim().length >= MIN_WISH_LENGTH &&
      !!this.photo() &&
      this.name().trim().length >= MIN_NAME_LENGTH &&
      this.phone().replace(/\D/g, "").length >= MIN_PHONE_DIGITS &&
      this.hasConsent() &&
      this.state() === RequestFormStates.IDLE,
  );

  /**
   * Βγάζει φωτογραφία με την κάμερα ή διαλέγει από τη συλλογή, και τη μικραίνει.
   * @param origin Κάμερα ή συλλογή
   */
  public async addPhoto(origin: PhotoOrigins): Promise<void> {
    const pickedPhoto = origin === PhotoOrigins.CAMERA ? await this.photos.take() : await this.photos.choose();
    if (!pickedPhoto) {
      // Ο χρήστης το ακύρωσε
      return;
    }
    this.setPhoto(await this.shrinkPhoto(pickedPhoto));
  }

  /**
   * Βγάζει τη φωτογραφία που διαλέχτηκε.
   */
  public removePhoto(): void {
    this.setPhoto(null);
  }

  /**
   * Στέλνει το αίτημα με τη φωτογραφία.
   */
  public async send(): Promise<void> {
    const photo = this.photo();
    if (!this.canSend() || !photo) {
      return;
    }
    this.state.set(RequestFormStates.SENDING);
    this.problem.set(null);
    const result = await this.gateway.send(
      {
        serviceId: this.serviceId(),
        wish: this.wish().trim(),
        preferred: this.preferred().trim(),
        channel: this.channel(),
        name: this.name().trim(),
        phone: this.phone().trim(),
        consent: this.hasConsent(),
      },
      photo,
    );
    if (result.ok) {
      this.setPhoto(null);
      this.state.set(RequestFormStates.SENT);
    }
    else {
      this.problem.set(result.reason === RequestFailureReasons.UPLOAD ? "request.uploadFailed" : "request.failed");
      this.state.set(RequestFormStates.IDLE);
    }
  }

  /**
   * Ελευθερώνει τη μνήμη της προεπισκόπησης όταν κλείνει η σελίδα.
   */
  public ngOnDestroy(): void {
    this.setPhoto(null);
  }

  /**
   * Ξεχωριστή μέθοδος για να την αντικαθιστά το τεστ: το jsdom δεν έχει canvas.
   */
  protected shrinkPhoto(photo: Blob): Promise<Blob> {
    return shrink(photo);
  }

  /**
   * Κρατά τη φωτογραφία και φτιάχνει την προεπισκόπηση· ελευθερώνει τη μνήμη της παλιάς.
   */
  private setPhoto(photo: Blob | null): void {
    const oldPreview = this.preview();
    if (oldPreview) {
      URL.revokeObjectURL(oldPreview);
    }
    this.photo.set(photo);
    this.preview.set(photo ? URL.createObjectURL(photo) : null);
  }
}
