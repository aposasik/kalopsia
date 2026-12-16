begin;
select plan(6);

insert into public.services (id, name, price_cents, duration_min) values
  ('00000000-0000-0000-0000-000000000001', 'Κούρεμα', 2000, 30);
insert into public.stylists (id, name) values
  ('00000000-0000-0000-0000-0000000000a1', 'Μαρία');
insert into public.appointments (id, stylist_id, service_id, starts_at, ends_at, client_name, client_phone) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001',
   '2030-01-08 10:00+02', '2030-01-08 10:30+02', 'Άννα Δοκιμή', '6900000001');
insert into public.notification_log (appointment_id, kind, channel) values
  ('00000000-0000-0000-0000-0000000000e1', 'confirm_48h', 'sms');

-- ── Το notification_log είναι κλειστό ──────────────────────────────────────
set local role anon;
select throws_ok($$ select count(*) from public.notification_log $$, '42501', null,
  'ο επισκέπτης δεν διαβάζει το log των υπενθυμίσεων');
reset role;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000bb"}';
select is((select count(*)::int from public.notification_log), 0, 'συνδεδεμένος πελάτης δεν βλέπει καμία υπενθύμιση');
select throws_ok($$ insert into public.notification_log (appointment_id, kind, channel)
                    values ('00000000-0000-0000-0000-0000000000e1', 'care', 'sms') $$, '42501', null,
  'και δεν μπορεί να γράψει');
reset role;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000aa", "app_metadata": {"role": "owner"}}';
select is((select count(*)::int from public.notification_log), 1, 'ο ιδιοκτήτης βλέπει το log');
reset role;

-- ── Εγκεκριμένα αιτήματα και η κατάσταση ενός ραντεβού ───────────────────
select lives_ok($$ insert into public.requests (service_id, wish, channel, client_name, client_phone, photo_path, consent_at, status)
                   values ('00000000-0000-0000-0000-000000000001', 'Ανταύγειες', 'viber', 'Άννα Δοκιμή', '6900000001',
                           '22222222-2222-2222-2222-222222222222.jpg', now(), 'approved') $$,
  'ένα αίτημα μπορεί να εγκριθεί');

set local role anon;
select is(public.appointment_status('00000000-0000-0000-0000-0000000000e1'), 'confirmed',
  'η σελίδα πληρωμής μαθαίνει μόνο την κατάσταση');
reset role;

select * from finish();
rollback;
