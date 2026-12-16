/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Η ώρα του μαγαζιού: πάντα ώρα Ελλάδας, όπου κι αν είναι το κινητό
 * Ένας τουρίστας με κινητό σε ώρα Λονδίνου πρέπει να δει «10:00» για το ραντεβού
 * των 10:00 στη Σύρο, και να κλείσει τις 10:00 της Σύρου. Η βάση ελέγχει κι αυτή
 * σε Europe/Athens (book_appointment).
 * ═══════════════════════════════════════════════════════════════════════════
 */

export const SALON_TIME_ZONE = "Europe/Athens";

const MS_IN_MINUTE = 60_000;

/** Τα κομμάτια μιας στιγμής όπως τα δείχνει το ρολόι του μαγαζιού. */
export interface SalonParts {
  year: number;
  /** 0 = Ιανουάριος, όπως στο Date. */
  monthIndex: number;
  day: number;
  /** 0 = Κυριακή, όπως το getDay() και η στήλη weekday του ωραρίου. */
  weekday: number;
  hour: number;
  minute: number;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const salonFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: SALON_TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

/**
 * Τι δείχνει το ρολόι της Σύρου μια στιγμή.
 * @param moment Η στιγμή
 */
export function salonParts(moment: Date): SalonParts {
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    salonFormatter.formatToParts(moment).find((formatPart) => formatPart.type === type)?.value ?? "";
  return {
    year: Number(part("year")),
    monthIndex: Number(part("month")) - 1,
    day: Number(part("day")),
    weekday: WEEKDAYS.indexOf(part("weekday")),
    hour: Number(part("hour")),
    minute: Number(part("minute")),
  };
}

/**
 * Πόσα λεπτά μπροστά από το UTC είναι η Σύρος εκείνη τη στιγμή (120 τον χειμώνα, 180 το καλοκαίρι).
 * @param moment Η στιγμή
 */
function offsetMinutes(moment: Date): number {
  const parts = salonParts(moment);
  const asIfUtc = Date.UTC(parts.year, parts.monthIndex, parts.day, parts.hour, parts.minute);
  const wholeMinute = Math.floor(moment.getTime() / MS_IN_MINUTE) * MS_IN_MINUTE;
  return (asIfUtc - wholeMinute) / MS_IN_MINUTE;
}

/**
 * Η στιγμή που το ρολόι της Σύρου δείχνει αυτή την ημερομηνία και ώρα. Σαν το new Date(...), αλλά σε ώρα Ελλάδας.
 * Μέρες και μήνες που ξεπερνούν (π.χ. 32 Δεκεμβρίου) περνούν στον επόμενο μήνα, όπως στο Date.
 */
export function salonWallTime(year: number, monthIndex: number, day: number, hour: number, minute: number): Date {
  const asIfUtc = Date.UTC(year, monthIndex, day, hour, minute);
  const firstGuess = asIfUtc - offsetMinutes(new Date(asIfUtc)) * MS_IN_MINUTE;
  // Δεύτερο πέρασμα για τις μέρες που αλλάζει η ώρα (θερινή/χειμερινή).
  return new Date(asIfUtc - offsetMinutes(new Date(firstGuess)) * MS_IN_MINUTE);
}

/**
 * Η διαφορά από το UTC σε μορφή που δέχεται το DatePipe της Angular («+0200» ή «+0300»).
 * Το DatePipe δεν ξέρει «Europe/Athens», μόνο σταθερή διαφορά, γι' αυτό τη βρίσκουμε για κάθε στιγμή.
 * @param moment Η στιγμή που θα δείξουμε
 */
export function salonOffset(moment: Date): string {
  const minutes = offsetMinutes(moment);
  const sign = minutes >= 0 ? "+" : "-";
  const hours = String(Math.floor(Math.abs(minutes) / 60)).padStart(2, "0");
  const restMinutes = String(Math.abs(minutes) % 60).padStart(2, "0");
  return `${sign}${hours}${restMinutes}`;
}
