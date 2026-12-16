import { Injectable, inject, signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";

/**
 * Θέμα (σκούρο/ανοιχτό) και γλώσσα (el/en) σε ΕΝΑ σημείο,
 * ώστε τα κουμπιά να δουλεύουν ίδια από την Αρχική (κινητό) και από το πάνω μενού (desktop).
 */
@Injectable({ providedIn: "root" })
export class Appearance {
  private readonly transloco = inject(TranslocoService);

  public readonly isDark = signal(!document.documentElement.classList.contains("kal-light"));
  public readonly language = signal(this.transloco.getActiveLang() === "en" ? "en" : "el");

  public toggleTheme(): void {
    const dark = !this.isDark();
    this.isDark.set(dark);
    document.documentElement.classList.toggle("kal-light", !dark);
  }

  public toggleLanguage(): void {
    const next = this.language() === "el" ? "en" : "el";
    this.transloco.setActiveLang(next);
    document.documentElement.lang = next;
    this.language.set(next);
  }
}
