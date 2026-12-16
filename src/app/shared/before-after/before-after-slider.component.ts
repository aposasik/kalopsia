import { Component, computed, input, signal } from "@angular/core";

/** Ο δρομέας ξεκινά από τη μέση. */
const START_POSITION = 50;

/**
 * Δύο φωτογραφίες η μία πάνω στην άλλη· ο δρομέας δείχνει περισσότερο το «πριν» ή το «μετά».
 */
@Component({
  selector: "app-before-after-slider",
  template: `
    <div class="frame">
      <img class="photo" [src]="after()" alt="Μετά" />
      <img class="photo before" [src]="before()" [style.clip-path]="clip()" alt="Πριν" />
      <div class="divider" [style.left.%]="position()"></div>
    </div>
    <input
      class="slider"
      type="range"
      min="0"
      max="100"
      aria-label="Σύγκριση πριν και μετά"
      [value]="position()"
      (input)="onSlide($event)"
    />
  `,
  styles: `
    .frame {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      border-radius: 12px;
      background: #1a1a1a;
    }
    .photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .divider {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #ffffff;
      pointer-events: none;
    }
    .slider {
      width: 100%;
      margin-top: 8px;
    }
  `,
})
export class BeforeAfterSliderComponent {
  /** Η προσωρινή (signed) διεύθυνση της φωτογραφίας «πριν». */
  public readonly before = input.required<string>();
  /** Η προσωρινή (signed) διεύθυνση της φωτογραφίας «μετά». */
  public readonly after = input.required<string>();
  /** 0 = όλο «μετά», 100 = όλο «πριν». */
  public readonly position = signal(START_POSITION);
  public readonly clip = computed(() => `inset(0 ${100 - this.position()}% 0 0)`);

  /**
   * Ακολουθεί τον δρομέα.
   */
  public onSlide(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.position.set(Number.isFinite(value) ? value : START_POSITION);
  }
}
