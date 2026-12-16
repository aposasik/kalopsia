// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { createAdminClient } from "../_shared/auth.ts";
import { withCors } from "../_shared/cors.ts";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Η σελίδα πληρωμής της προκαταβολής για μια κράτηση
 * Την καλεί ο πελάτης (και χωρίς λογαριασμό), άρα δεν έχει έλεγχο ιδιοκτήτη.
 * Δεν αλλάζει τίποτα στη βάση: μόνο διαβάζει το ποσό του ραντεβού και φτιάχνει link.
 * ═══════════════════════════════════════════════════════════════════════════
 */

Deno.serve(withCors(async (request) => {
  const admin = createAdminClient();
  const { appointmentId } = await request.json();

  const { data: appointment } = await admin
    .from("appointments")
    .select("id, deposit_cents, status")
    .eq("id", appointmentId)
    .single();
  if (appointment?.status !== "pending_payment") {
    return new Response("Invalid state", { status: 409 });
  }

  // Εδώ θα φτιάχνεται το link του παρόχου πληρωμών (Stripe / Viva), όταν διαλέξουμε.
  return Response.json({ appointmentId: appointment.id, url: null });
}));
