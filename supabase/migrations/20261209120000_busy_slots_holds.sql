-- Η λίστα των πιασμένων ωρών έβλεπε μόνο confirmed/done. Ο κανόνας της βάσης (appointments_no_overlap)
-- μετράει ΚΑΙ τις ώρες που κρατιούνται όσο ο πελάτης πληρώνει (pending_payment). Χωρίς αυτό, ο επόμενος
-- πελάτης έβλεπε την ώρα ελεύθερη, τη διάλεγε, και έπαιρνε «την πρόλαβε άλλος».
-- Τώρα οι δύο λίστες είναι ίδιες: ό,τι μπλοκάρει η βάση, το βλέπει και η εφαρμογή.
create or replace function public.busy_slots(p_stylist uuid, p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select a.starts_at, a.ends_at
  from public.appointments a
  where a.stylist_id = p_stylist
    and a.status in ('pending_payment', 'confirmed', 'done')
    and tstzrange(a.starts_at, a.ends_at, '[)') && tstzrange(p_from, p_to, '[)')
  order by a.starts_at;
$$;
