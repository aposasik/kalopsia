// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Ο κανόνας επιστροφής προκαταβολής σε SQL (48ω+: 100%, 24-48ω: -25%, <24ω: 0):
const REFUND_RULE_SQL = `
select
  case
    when starts_at - now() >= interval '48 hours' then deposit_cents
    when starts_at - now() >= interval '24 hours' then deposit_cents - round(deposit_cents * 0.25)
    else 0
  end as refund_cents
from public.appointments
where id = $1 and status = 'confirmed';
`;

Deno.serve(async (req) => {
  const { appointmentId } = await req.json();
  const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKeys['default']);

  const { data: appointment } = await admin
    .from('appointments')
    .select('id, starts_at, deposit_cents, status')
    .eq('id', appointmentId)
    .eq('status', 'confirmed')
    .single();

  if (!appointment) {
    return new Response('Invalid state', { status: 409 });
  }

  const hoursLeft = (new Date(appointment.starts_at).getTime() - Date.now()) / 3_600_000;
  const deposit = appointment.deposit_cents ?? 0;
  const refundCents =
    hoursLeft >= 48 ? deposit : hoursLeft >= 24 ? deposit - Math.round(deposit * 0.25) : 0;

  await admin.from('appointments').update({ status: 'cancelled' }).eq('id', appointment.id);

  return new Response(
    JSON.stringify({ appointmentId: appointment.id, refundCents, rule: Boolean(REFUND_RULE_SQL) }),
    { headers: { 'Content-Type': 'application/json' }, status: 200 },
  );
});
