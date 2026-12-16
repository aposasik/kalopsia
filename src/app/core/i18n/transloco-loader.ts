// src/app/core/i18n/transloco-loader.ts
import { Observable } from "rxjs";
import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Translation, TranslocoLoader } from "@jsverse/transloco";

/**
 * Μπαίνει στο τέλος της διεύθυνσης (…/el.json?v=2). Ο server στέλνει πλέον τις μεταφράσεις
 * με «no-cache», άρα φτάνουν πάντα φρέσκες· το ?v= χρειάστηκε μία φορά, για όσους browsers
 * είχαν κρατήσει την παλιά έκδοση για 7 μέρες.
 */
const TRANSLATIONS_VERSION = 2;

/**
 * Φέρνει τις μεταφράσεις από το assets/i18n/<γλώσσα>.json.
 */
@Injectable({ providedIn: "root" })
export class TranslocoHttpLoader implements TranslocoLoader {
  private readonly http = inject(HttpClient);

  /**
   * Φέρνει τις μεταφράσεις μιας γλώσσας.
   */
  public getTranslation(lang: string): Observable<Translation> {
    return this.http.get<Translation>(`./assets/i18n/${lang}.json?v=${TRANSLATIONS_VERSION}`);
  }
}