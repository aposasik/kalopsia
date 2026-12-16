import { Injectable } from "@angular/core";
import { PreloadingStrategy, Route } from "@angular/router";
import { Observable, of } from "rxjs";

/** Το Save-Data του browser (Chrome/Android): ο χρήστης ζήτησε λιγότερα δεδομένα. Το Safari δεν το έχει. */
interface ConnectionWithSaveData {
  saveData?: boolean;
}

/**
 * Ποιες σελίδες κατεβαίνουν από πριν, στο παρασκήνιο, για να ανοίγουν αμέσως.
 * Το PreloadAllModules τις κατέβαζε ΟΛΕΣ, και τις σελίδες του ιδιοκτήτη, σε κάθε πελάτη με 4G.
 * Εδώ: μόνο όσες δεν έχουν «data: { preload: false }», και καμία όταν το κινητό εξοικονομεί δεδομένα.
 */
@Injectable({ providedIn: "root" })
export class ClientPagesPreloading implements PreloadingStrategy {
  public preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (route.data?.["preload"] === false || this.savesData()) {
      return of(null);
    }
    return load();
  }

  private savesData(): boolean {
    const connection = (navigator as Navigator & { connection?: ConnectionWithSaveData }).connection;
    return connection?.saveData === true;
  }
}
