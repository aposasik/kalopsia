import { formatDate } from "@angular/common";
import { inject, LOCALE_ID, Pipe, PipeTransform } from "@angular/core";

import { salonOffset } from "../domain/salon-time";

/**
 * Σαν το «| date», αλλά πάντα σε ώρα Σύρου: ο τουρίστας βλέπει την ώρα του μαγαζιού, όχι του κινητού του.
 * Το DatePipe δέχεται μόνο σταθερή διαφορά («+0200»), οπότε τη βρίσκουμε για κάθε ημερομηνία (θερινή/χειμερινή).
 *
 * Χρήση: {{ appointment.start | salonDate: "EEEE d/M · HH:mm" }}
 */
@Pipe({ name: "salonDate" })
export class SalonDatePipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  public transform(value: Date | string | null | undefined, format: string): string {
    if (value === null || value === undefined) {
      return "";
    }
    const moment = new Date(value);
    return formatDate(moment, format, this.locale, salonOffset(moment));
  }
}
