// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import Stripe from "npm:stripe@^17";

import { checkCallerIsOwner, createAdminClient } from "../_shared/auth.ts";
import { withCors } from "../_shared/cors.ts";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * «Έγκριση & link προκαταβολής» για ένα αίτημα με selfie
 * Μόνο ο ιδιοκτήτης. Το ποσό το βγάζει από τη βάση (τιμή × ποσοστό προκαταβολής),
 * ΠΟΤΕ από αυτό που στέλνει η εφαρμογή: αλλιώς θα μπορούσε να σταλεί link του 1 λεπτού.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/** Οι καταστάσεις από τις οποίες ένα αίτημα μπορεί να εγκριθεί. */
const APPROVABLE_STATUSES = ["new", "answered"];

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "");

Deno.serve(withCors(async (request) => {
  const admin = createAdminClient();
  const caller = await checkCallerIsOwner(request, admin);
  if (!caller.isAllowed) {
    return caller.response;
  }

  const { requestId } = await request.json();
  const { data: clientRequest } = await admin
    .from("requests")
    .select("id, status, services(name, price_cents, deposit_rate)")
    .eq("id", requestId)
    .single();
  if (!clientRequest || !APPROVABLE_STATUSES.includes(clientRequest.status) || !clientRequest.services) {
    return new Response("Invalid state", { status: 409 });
  }

  // Πρώτα «κλειδώνει» το αίτημα: γράφει approved ΜΟΝΟ αν είναι ακόμα new/answered.
  // Αν δύο πατήσουν ταυτόχρονα, η βάση αφήνει μόνο τον έναν να αλλάξει τη γραμμή· ο άλλος παίρνει 409.
  const { data: claimedRows } = await admin
    .from("requests")
    .update({ status: "approved" })
    .eq("id", clientRequest.id)
    .in("status", APPROVABLE_STATUSES)
    .select("id");
  if (!claimedRows || claimedRows.length !== 1) {
    return new Response("Invalid state", { status: 409 });
  }

  const service = clientRequest.services;
  const depositCents = Math.round(service.price_cents * service.deposit_rate);
  try {
    // Το idempotencyKey: αν το ίδιο αίτημα ξανασταλεί στο Stripe (π.χ. retry δικτύου), δεν φτιάχνει δεύτερο link.
    const paymentLink = await stripe.paymentLinks.create({
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: { name: `Προκαταβολή ${service.name}` },
            unit_amount: depositCents,
          },
          quantity: 1,
        },
      ],
      metadata: { request_id: clientRequest.id },
    }, { idempotencyKey: `approve-${clientRequest.id}-${depositCents}` });
    return Response.json({ url: paymentLink.url, depositCents });
  } catch (stripeError) {
    // Το Stripe απέτυχε: το αίτημα γυρνά εκεί που ήταν, για να μπορεί ο ιδιοκτήτης να ξαναπατήσει.
    console.error("approve-request-link: Stripe failed", stripeError);
    await admin.from("requests").update({ status: clientRequest.status }).eq("id", clientRequest.id);
    return new Response("Payment provider error", { status: 502 });
  }
}));
