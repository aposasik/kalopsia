/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Διορθώσεις από τον έλεγχο της 16/12/2026 (έρευνα 4Α, επαληθευμένες στον κώδικα)
 * 1. Πότε ακύρωσε ο πελάτης: η επιστροφή μετράει από εκεί, όχι από όταν πατά ο ιδιοκτήτης.
 * 2. Πότε έγινε η επιστροφή: μία φορά μόνο, ποτέ δύο για το ίδιο ραντεβού.
 * 3. «Σβήσε τα στοιχεία μου»: κενό τηλέφωνο αντί για 0000000000, και σβήσιμο των αιτημάτων.
 * 4. Οι υπενθυμίσεις στέλνονται και με email.
 * ═══════════════════════════════════════════════════════════════════════════
 */

alter table public.appointments
  add column cancelled_at timestamptz,  -- πότε ακυρώθηκε (από τον πελάτη ή τον ιδιοκτήτη)
  add column refunded_at timestamptz;   -- πότε έγινε η επιστροφή· γράφεται μία φορά

-- Το τηλέφωνο μένει υποχρεωτικό σε κάθε νέα κράτηση (το ελέγχει η book_appointment).
-- Κενό γίνεται μόνο όταν ο πελάτης σβήσει τα στοιχεία του.
alter table public.appointments alter column client_phone drop not null;

create or replace function public.cancel_my_appointment(p_appointment uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.appointments set status = 'cancelled', cancelled_at = now()
  where id = p_appointment
    and client_id = public.my_client_id()
    and status in ('pending_payment', 'confirmed')
    and starts_at > now();
  if not found then
    raise exception 'cannot cancel' using errcode = 'KP013';
  end if;
end;
$$;

create or replace function public.delete_my_data() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_client uuid := public.my_client_id();
begin
  if v_client is null then
    raise exception 'no client card' using errcode = 'KP010';
  end if;
  update public.appointments
    set client_id = null, client_name = 'Διαγραμμένος', client_phone = null
    where client_id = v_client;
  -- Το αίτημα έχει selfie, τηλέφωνο και ό,τι έγραψε: σβήνεται όλο.
  -- Η φωτογραφία μένει ορφανή και τη σβήνει το cleanup-photos (orphan_selfies).
  delete from public.requests where client_id = v_client;
  delete from public.hair_photos where client_id = v_client;
  delete from public.color_formula_zones
    where formula_id in (select id from public.color_formulas where client_id = v_client);
  delete from public.color_formulas where client_id = v_client;
  delete from public.clients where id = v_client;
end;
$$;

alter table public.notification_log drop constraint notification_log_channel_check;
alter table public.notification_log
  add constraint notification_log_channel_check check (channel in ('push', 'sms', 'email'));
