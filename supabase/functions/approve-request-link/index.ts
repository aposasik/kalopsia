// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import Stripe from 'npm:stripe@^17';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);

Deno.serve(async (req) => {
  const { requestId, depositCents, serviceName } = await req.json();
  const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKeys['default']);

  const link = await stripe.paymentLinks.create({
    line_items: [
      {
        price_data: {
          currency: 'eur',
          product_data: { name: `Προκαταβολή ${serviceName}` },
          unit_amount: depositCents,
        },
        quantity: 1,
      },
    ],
    metadata: { request_id: requestId },
  });

  await admin.from('requests').update({ status: 'approved' }).eq('id', requestId);

  return new Response(JSON.stringify({ url: link.url }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  });
});
