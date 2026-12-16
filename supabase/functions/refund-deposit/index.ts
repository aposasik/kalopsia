// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { checkCallerIsOwner, createAdminClient } from "../_shared/auth.ts";
import { withCors } from "../_shared/cors.ts";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Ακύρωση ραντεβού από τον ιδιοκτήτη, με υπολογισμό της επιστροφής
 * Ο κανόνας είναι ο ίδιος με το refund.ts της εφαρμογής (KALOPSIA_POLICY):
 * 48ω+ όλη η προκαταβολή, 24–48ω η προκαταβολή μείον 25%, κάτω από 24ω τίποτα.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/** Πόσα ms έχει μια ώρα. */
const HOUR_MS = 3_600_000;
/** Από τόσες ώρες και πάνω: όλη η προκαταβολή πίσω. */
const FULL_REFUND_HOURS = 48;
/** Από τόσες ώρες και πάνω: μερική επιστροφή. */
const PARTIAL_REFUND_HOURS = 24;
/** Τι μέρος της προκαταβολής κρατά το μαγαζί στη μερική επιστροφή. */
const KEEP_FRACTION = 0.25;
/** Οι καταστάσεις που ακυρώνονται (και αυτές που έχει ήδη ακυρώσει ο πελάτης, για να βγει το ποσό). */
const REFUNDABLE_STATUSES = ["confirmed", "cancelled"];

/**
 * Πόσα λεπτά επιστρέφονται.
 * @param depositCents Η προκαταβολή σε λεπτά
 * @param hoursBefore Πόσες ώρες μένουν μέχρι το ραντεβού
 */
const refundFor = (depositCents: number, hoursBefore: number): number => {
  if (hoursBefore >= FULL_REFUND_HOURS) {
    return depositCents;
  }
  if (hoursBefore >= PARTIAL_REFUND_HOURS) {
    return depositCents - Math.round(depositCents * KEEP_FRACTION);
  }
  return 0;
};

Deno.serve(withCors(async (request) => {
  const admin = createAdminClient();
  const caller = await checkCallerIsOwner(request, admin);
  if (!caller.isAllowed) {
    return caller.response;
  }

  const { appointmentId } = await request.json();
  const { data: appointment } = await admin
    .from("appointments")
    .select("id, starts_at, deposit_cents, status, cancelled_at, refunded_at")
    .eq("id", appointmentId)
    .in("status", REFUNDABLE_STATUSES)
    .single();
  if (!appointment) {
    return new Response("Invalid state", { status: 409 });
  }

  if (appointment.refunded_at) {
    return new Response("Already refunded", { status: 409 });
  }

  // Αν ακύρωσε ο πελάτης, μετράει η δική του ώρα ακύρωσης· αλλιώς ακυρώνει τώρα ο ιδιοκτήτης.
  const cancelledAt = appointment.cancelled_at ?? new Date().toISOString();
  const hoursBefore = (new Date(appointment.starts_at).getTime() - new Date(cancelledAt).getTime()) / HOUR_MS;
  const refundCents = refundFor(appointment.deposit_cents ?? 0, hoursBefore);

  // «refunded_at is null»: αν πατηθεί δύο φορές μαζί, μόνο η πρώτη γράφει γραμμή.
  const { data: marked } = await admin
    .from("appointments")
    .update({ status: "cancelled", cancelled_at: cancelledAt, refunded_at: new Date().toISOString() })
    .eq("id", appointment.id)
    .is("refunded_at", null)
    .select("id");
  if (!marked?.length) {
    return new Response("Already refunded", { status: 409 });
  }

  // Η πραγματική επιστροφή στην κάρτα γίνεται από τον πάροχο πληρωμών, όταν διαλέξουμε (Stripe / Viva).
  return Response.json({ appointmentId: appointment.id, refundCents });
}));
