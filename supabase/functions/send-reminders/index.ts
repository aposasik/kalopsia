// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { createClient } from 'jsr:@supabase/supabase-js@2';

/** Ένα τμήμα SMS με ελληνικά (UCS-2) χωρά έως 70 χαρακτήρες. */
export function fitsOneSms(text: string): boolean {
  return text.length <= 70;
}
// "Kalopsia: Ραντεβού αύριο 11:00. Επιβεβαίωση: https://kal.gr/c/9a" = 64 ✓

Deno.serve(async () => {
  const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKeys['default']);

  const now = Date.now();
  const in48h = new Date(now + 48 * 3_600_000).toISOString();

  const { data: appointments } = await admin
    .from('appointments')
    .select('id, starts_at')
    .eq('status', 'confirmed')
    .gte('starts_at', new Date(now).toISOString())
    .lte('starts_at', in48h);

  let sent = 0;

  for (const appt of appointments ?? []) {
    const hoursLeft = (new Date(appt.starts_at).getTime() - now) / 3_600_000;
    const kind = hoursLeft <= 24 ? 'confirm_24h' : 'confirm_48h';
    const message = `Kalopsia: Ραντεβού σε ${Math.round(hoursLeft)}ω. kalopsia.gr/appointments`;

    if (!fitsOneSms(message)) continue;

    // Γράφουμε πρώτα στο notification_log: αν υπάρχει ήδη (unique), δεν ξαναστέλνουμε
    const { error } = await admin
      .from('notification_log')
      .insert({ appointment_id: appt.id, kind, channel: 'sms' });

    if (!error) {
      sent++;
    }
  }

  return new Response(JSON.stringify({ sent }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  });
});
