begin;
select plan(2);

-- Μια ώρα που «κρατιέται» όσο ο πελάτης πληρώνει (pending_payment) είναι πιασμένη για τον κανόνα της βάσης
-- (appointments_no_overlap). Άρα πρέπει να φαίνεται πιασμένη και στη λίστα που βλέπει ο επόμενος πελάτης.
insert into public.services (id, name, price_cents, duration_min) values
  ('00000000-0000-0000-0000-000000000101', 'Κούρεμα', 2000, 30);
insert into public.stylists (id, name) values
  ('00000000-0000-0000-0000-000000000111', 'Μαρία');
insert into public.appointments (stylist_id, service_id, starts_at, ends_at, client_name, client_phone, status, hold_expires_at)
values ('00000000-0000-0000-0000-000000000111', '00000000-0000-0000-0000-000000000101',
        '2030-01-08 12:00+02', '2030-01-08 12:30+02', 'Άννα', '6900000001', 'pending_payment', '2030-01-08 11:00+02');

select results_eq(
  $$ select to_char(starts_at at time zone 'Europe/Athens', 'HH24:MI')
     from public.busy_slots('00000000-0000-0000-0000-000000000111', '2030-01-08 00:00+02', '2030-01-09 00:00+02') $$,
  $$ values ('12:00') $$,
  'η ώρα που κρατιέται για πληρωμή φαίνεται πιασμένη');

-- Μια ώρα που έληξε (expired) ή ακυρώθηκε δεν μετράει.
update public.appointments set status = 'expired' where client_name = 'Άννα';
select is_empty(
  $$ select 1 from public.busy_slots('00000000-0000-0000-0000-000000000111', '2030-01-08 00:00+02', '2030-01-09 00:00+02') $$,
  'η ώρα που έληξε ελευθερώνεται');

select * from finish();
rollback;
