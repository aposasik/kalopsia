import { DatePipe } from "@angular/common";
import { Component, effect, inject, input, signal } from "@angular/core";
import { IonButton } from "@ionic/angular/ion-button";
import { IonCard } from "@ionic/angular/ion-card";
import { IonCardContent } from "@ionic/angular/ion-card-content";
import { IonCardHeader } from "@ionic/angular/ion-card-header";
import { IonCardTitle } from "@ionic/angular/ion-card-title";
import { IonCol } from "@ionic/angular/ion-col";
import { IonGrid } from "@ionic/angular/ion-grid";
import { IonIcon } from "@ionic/angular/ion-icon";
import { IonItem } from "@ionic/angular/ion-item";
import { IonLabel } from "@ionic/angular/ion-label";
import { IonRow } from "@ionic/angular/ion-row";
import { IonToggle } from "@ionic/angular/ion-toggle";
import { addIcons } from "ionicons";
import { cameraOutline, eyeOutline, eyeOffOutline } from "ionicons/icons";

import { HairPhoto, HairPhotoKinds, OwnerGateway } from "../../../core/data/owner-gateway";
import { CameraFacings, PhotoSource } from "../../../shared/photo/photo-source";

@Component({
  selector: "app-client-photos",
  imports: [
    DatePipe,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonItem,
    IonLabel,
    IonToggle,
    IonIcon,
  ],
  template: `
    <ion-card class="kal-card">
      <ion-card-header class="photo-section-header">
        <ion-card-title class="kal-serif">Φωτογραφίες</ion-card-title>
        <div class="header-actions">
          <ion-button size="small" class="kal-btn-primary" (click)="add(HairPhotoKinds.BEFORE)">
            <ion-icon slot="start" name="camera-outline"></ion-icon>
            + Πριν
          </ion-button>
          <ion-button size="small" class="kal-btn-primary" (click)="add(HairPhotoKinds.AFTER)">
            <ion-icon slot="start" name="camera-outline"></ion-icon>
            + Μετά
          </ion-button>
        </div>
      </ion-card-header>
      <ion-card-content>
        @if (problem(); as message) {
          <div class="kal-banner kal-banner--danger" role="alert">
            <span>{{ message }}</span>
          </div>
        }
        
        <ion-grid class="owner-photos-grid">
          <ion-row>
            @for (photo of photos(); track photo.id) {
              <ion-col size="6" class="photo-col">
                <div class="photo-card-inner">
                  <div class="img-wrapper">
                    @if (photo.url) {
                      <img [src]="photo.url" [alt]="kindLabel(photo.kind)" />
                    }
                    <span class="kind-tag" [class.before-tag]="photo.kind === HairPhotoKinds.BEFORE">
                      {{ kindLabel(photo.kind) }}
                    </span>
                  </div>
                  
                  <div class="photo-meta">
                    <span class="photo-date kal-num">{{ photo.createdAt | date: "d/M/yyyy" }}</span>
                    <ion-item lines="none" class="toggle-item">
                      <ion-icon slot="start" [name]="photo.isVisibleToClient ? 'eye-outline' : 'eye-off-outline'" class="eye-icon"></ion-icon>
                      <ion-toggle
                        [checked]="photo.isVisibleToClient"
                        (ionChange)="setVisible(photo, $event.detail.checked)"
                      >
                        <span class="toggle-lbl">Πελάτης</span>
                      </ion-toggle>
                    </ion-item>
                  </div>
                </div>
              </ion-col>
            } @empty {
              <div class="empty-photos">
                <p>Καμία φωτογραφία. Χρησιμοποίησε τα κουμπιά για προσθήκη.</p>
              </div>
            }
          </ion-row>
        </ion-grid>
      </ion-card-content>
    </ion-card>
  `,
  styles: `
    .photo-section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding-bottom: 12px;
    }
    .header-actions {
      display: flex;
      gap: 8px;
    }
    .owner-photos-grid {
      padding: 0;
    }
    .photo-col {
      padding: 6px;
    }
    .photo-card-inner {
      background: var(--kal-surface-subtle);
      border: 1px solid var(--ion-border-color);
      border-radius: var(--kal-radius-md);
      overflow: hidden;
    }
    .img-wrapper {
      position: relative;
      width: 100%;
      aspect-ratio: 3 / 4;
      background: var(--kal-surface-subtle);
    }
    .img-wrapper img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .kind-tag {
      position: absolute;
      top: 8px;
      left: 8px;
      font-size: 0.6875rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: var(--kal-radius-pill);
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
      &.before-tag {
        background: var(--kal-sage-text);
        color: #fff;
      }
    }
    .photo-meta {
      padding: 8px 10px;
    }
    .photo-date {
      display: block;
      font-size: 0.72rem;
      color: var(--kal-text-muted);
      margin-bottom: 4px;
    }
    .toggle-item {
      --background: transparent;
      --min-height: 28px;
      --padding-start: 0;
      --inner-padding-end: 0;
      font-size: 0.75rem;
    }
    .eye-icon {
      font-size: 14px;
      color: var(--kal-sage-text);
      margin-inline-end: 4px;
    }
    .toggle-lbl {
      font-size: 0.75rem;
      color: var(--ion-text-color);
      font-weight: 500;
    }
    .empty-photos {
      width: 100%;
      padding: 24px 12px;
      text-align: center;
      color: var(--kal-text-muted);
      font-size: 0.85rem;
    }
  `,
})
export class ClientPhotosComponent {
  private readonly owner = inject(OwnerGateway);
  private readonly photoSource = inject(PhotoSource);

  public readonly clientId = input.required<string>();
  public readonly HairPhotoKinds = HairPhotoKinds;
  public readonly photos = signal<HairPhoto[]>([]);
  public readonly problem = signal<string | null>(null);

  constructor() {
    addIcons({ cameraOutline, eyeOutline, eyeOffOutline });
    effect(() => void this.load(this.clientId()));
  }

  public async load(clientId: string): Promise<void> {
    this.photos.set(await this.owner.hairPhotos(clientId));
  }

  public kindLabel(kind: HairPhotoKinds): string {
    return kind === HairPhotoKinds.BEFORE ? "Πριν" : "Μετά";
  }

  public async add(kind: HairPhotoKinds): Promise<void> {
    this.problem.set(null);
    const photo = await this.photoSource.take(CameraFacings.BACK);
    if (!photo) {
      return;
    }
    if (await this.owner.addHairPhoto(this.clientId(), kind, photo)) {
      await this.load(this.clientId());
    }
    else {
      this.problem.set("Η φωτογραφία δεν ανέβηκε. Δοκίμασε ξανά.");
    }
  }

  public async setVisible(photo: HairPhoto, isVisible: boolean): Promise<void> {
    if (!(await this.owner.setPhotoVisible(photo.id, isVisible))) {
      this.problem.set("Δεν αποθηκεύτηκε. Δοκίμασε ξανά.");
      await this.load(this.clientId());
    }
  }
}
