// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const { appointmentId } = await req.json();
  const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKeys['default']);

  const { data: appointment } = await admin
    .from('appointments')
    .select('id, deposit_cents, status')
    .eq('id', appointmentId)
    .single();

  if (appointment?.status !== 'pending_payment') {
    return new Response('Invalid state', { status: 409 });
  }

  // Adapter πληρωμής (Stripe / Viva): εδώ θα δημιουργείται το link πληρωμής
  return new Response(JSON.stringify({ appointmentId: appointment.id, url: null }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  });
});
