begin;
select plan(7);

-- ═══════════════════════════════════════════════════════════════════════════
-- «Θα έρθω»: η Άννα έχει ένα ραντεβού αύριο, ένα σε 5 μέρες και ένα ακυρωμένο αύριο·
-- η Βάσω ένα αύριο. Μόνο το δικό της, ενεργό, μέσα στις 48 ώρες επιβεβαιώνεται.
-- ═══════════════════════════════════════════════════════════════════════════
insert into public.services (id, name, price_cents, duration_min) values
  ('00000000-0000-0000-0000-000000000001', 'Κούρεμα', 2000, 30);
insert into public.stylists (id, name) values
  ('00000000-0000-0000-0000-000000000011', 'Μαρία');
insert into public.clients (id, phone, name, email) values
  ('00000000-0000-0000-0000-0000000000c1', '6900000001', 'Άννα Δοκιμή', 'anna@example.com'),
  ('00000000-0000-0000-0000-0000000000c2', '6900000002', 'Βάσω Δοκιμή', 'vaso@example.com');
insert into public.appointments (id, stylist_id, service_id, starts_at, ends_at, client_name, client_phone, client_id, status) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   now() + interval '1 day', now() + interval '1 day 30 minutes', 'Άννα Δοκιμή', '6900000001', '00000000-0000-0000-0000-0000000000c1', 'confirmed'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   now() + interval '5 days', now() + interval '5 days 30 minutes', 'Άννα Δοκιμή', '6900000001', '00000000-0000-0000-0000-0000000000c1', 'confirmed'),
  ('00000000-0000-0000-0000-0000000000a3', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   now() + interval '1 day 2 hours', now() + interval '1 day 2 hours 30 minutes', 'Βάσω Δοκιμή', '6900000002', '00000000-0000-0000-0000-0000000000c2', 'confirmed'),
  ('00000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   now() + interval '1 day 4 hours', now() + interval '1 day 4 hours 30 minutes', 'Άννα Δοκιμή', '6900000001', '00000000-0000-0000-0000-0000000000c1', 'cancelled');

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f1", "email": "anna@example.com"}';
select is(public.link_my_client('Άννα Δοκιμή', '6900000001'), '00000000-0000-0000-0000-0000000000c1'::uuid, 'ο λογαριασμός της Άννας δένεται με την καρτέλα της');

select throws_ok(
  $$ select public.confirm_my_attendance('00000000-0000-0000-0000-0000000000a3') $$,
  'KP014', null, 'δεν επιβεβαιώνει ραντεβού άλλου πελάτη');
select throws_ok(
  $$ select public.confirm_my_attendance('00000000-0000-0000-0000-0000000000a2') $$,
  'KP014', null, 'σε 5 μέρες: είναι νωρίς (πάνω από 48 ώρες)');
select throws_ok(
  $$ select public.confirm_my_attendance('00000000-0000-0000-0000-0000000000a4') $$,
  'KP014', null, 'ακυρωμένο ραντεβού δεν επιβεβαιώνεται');
select lives_ok(
  $$ select public.confirm_my_attendance('00000000-0000-0000-0000-0000000000a1') $$,
  'το δικό της ραντεβού αύριο επιβεβαιώνεται');
select isnt(
  (select attendance_confirmed_at from public.my_appointments() where id = '00000000-0000-0000-0000-0000000000a1'),
  null, 'η my_appointments() δείχνει πότε επιβεβαίωσε');
reset role;

set local role anon;
select throws_ok(
  $$ select public.confirm_my_attendance('00000000-0000-0000-0000-0000000000a1') $$,
  '42501', null, 'ο επισκέπτης δεν καλεί τη συνάρτηση');
reset role;

select * from finish();
rollback;
