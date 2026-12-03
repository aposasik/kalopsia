// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import Stripe from 'npm:stripe@^17';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);

Deno.serve(async (req) => {
  const body = await req.text(); // ακατέργαστο: η υπογραφή είναι πάνω σε αυτό
  try {
    const event = await stripe.webhooks.constructEventAsync(
      body,
      req.headers.get('Stripe-Signature')!,
      Deno.env.get('STRIPE_WEBHOOK_SIGNING_SECRET')!,
      undefined,
      Stripe.createSubtleCryptoProvider(),
    );

    if (event.type === 'checkout.session.completed') {
      const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!);
      const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKeys['default']);
      const appointmentId = event.data.object.metadata?.appointment_id;

      if (appointmentId) {
        const { error } = await admin
          .from('payments')
          .insert({ provider_event_id: event.id, appointment_id: appointmentId });
        if (!error) {
          await admin.from('appointments').update({ status: 'confirmed' }).eq('id', appointmentId);
        }
      }
    }

    return new Response('ok', { status: 200 });
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }
});
