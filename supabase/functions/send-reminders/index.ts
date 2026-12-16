// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { checkCallerHasSecretKey, createAdminClient } from "../_shared/auth.ts";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Υπενθυμίσεις 48ω και 24ω πριν από κάθε επιβεβαιωμένο ραντεβού
 * Την καλεί μόνο το ρολόι της βάσης (pg_cron) με το μυστικό κλειδί. Κανείς άλλος.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/** Ένα τμήμα SMS με ελληνικά (UCS-2) χωρά έως 70 χαρακτήρες. */
const SMS_MAX_CHARACTERS = 70;
/** Πόσα ms έχει μια ώρα. */
const HOUR_MS = 3_600_000;
/** Πόσο μπροστά κοιτάμε. */
const LOOKAHEAD_HOURS = 48;
/** Κάτω από τόσες ώρες, η υπενθύμιση είναι η «24ω». */
const LAST_REMINDER_HOURS = 24;

/**
 * Χωρά το μήνυμα σε ένα SMS;
 * @param text Το κείμενο
 */
export function fitsOneSms(text: string): boolean {
  return text.length <= SMS_MAX_CHARACTERS;
}

Deno.serve(async (request) => {
  const caller = checkCallerHasSecretKey(request);
  if (!caller.isAllowed) {
    return caller.response;
  }
  const admin = createAdminClient();

  const now = Date.now();
  const { data: appointments } = await admin
    .from("appointments")
    .select("id, starts_at")
    .eq("status", "confirmed")
    .is("attendance_confirmed_at", null) // όποιος πάτησε «Θα έρθω» δεν ξαναπαίρνει μήνυμα
    .gte("starts_at", new Date(now).toISOString())
    .lte("starts_at", new Date(now + LOOKAHEAD_HOURS * HOUR_MS).toISOString());

  let sentCount = 0;
  for (const appointment of appointments ?? []) {
    const hoursLeft = (new Date(appointment.starts_at).getTime() - now) / HOUR_MS;
    const kind = hoursLeft <= LAST_REMINDER_HOURS ? "confirm_24h" : "confirm_48h";
    const message = `Kalopsia: Ραντεβού σε ${Math.round(hoursLeft)}ω. kalopsia.gr/appointments`;
    if (!fitsOneSms(message)) {
      continue;
    }
    // Πρώτα στο notification_log: αν υπάρχει ήδη (unique), δεν ξαναστέλνεται.
    const { error } = await admin
      .from("notification_log")
      .insert({ appointment_id: appointment.id, kind, channel: "sms" });
    if (!error) {
      sentCount++;
    }
  }

  return Response.json({ sent: sentCount });
});
