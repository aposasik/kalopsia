alter table public.appointments
  drop constraint appointments_status_check,
  drop constraint appointments_no_overlap,
  add column hold_expires_at timestamptz,
  add constraint appointments_status_check check (
    status in ('pending_payment', 'confirmed', 'cancelled', 'no_show', 'done', 'expired')),
  add constraint appointments_no_overlap exclude using gist (
    stylist_id with =, tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('pending_payment', 'confirmed', 'done'));