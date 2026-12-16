-- Ολοκλήρωση (3/12): διορθώσεις ασφαλείας που βρέθηκαν στον έλεγχο.

-- 1. Το notification_log ήταν ανοιχτό σε όλους μέσω του API (χωρίς RLS).
--    Τώρα το διαβάζει μόνο ο ιδιοκτήτης· γράφει μόνο ο server (μυστικό κλειδί).
alter table public.notification_log enable row level security;
revoke all on public.notification_log from anon, authenticated;
grant select on public.notification_log to authenticated;
create policy notification_log_owner_read on public.notification_log for select to authenticated
  using (public.is_owner());

-- 2. Η έγκριση αιτήματος με link πληρωμής γράφει 'approved'.
alter table public.requests drop constraint requests_status_check;
alter table public.requests add constraint requests_status_check
  check (status in ('new', 'answered', 'declined', 'approved'));

-- 3. Η σελίδα επιστροφής από την πληρωμή μαθαίνει ΜΟΝΟ την κατάσταση ενός ραντεβού (ούτε όνομα ούτε τηλέφωνο).
--    Το id είναι τυχαίο uuid, οπότε κανείς δεν μαντεύει άλλο ραντεβού.
create function public.appointment_status(p_appointment uuid) returns text
language sql stable security definer set search_path = ''
as $$
  select status from public.appointments where id = p_appointment;
$$;
revoke execute on function public.appointment_status(uuid) from public;
grant execute on function public.appointment_status(uuid) to anon, authenticated;
