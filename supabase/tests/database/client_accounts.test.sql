begin;
select plan(14);

-- ═══════════════════════════════════════════════════════════════════════════
-- Δεδομένα: η Άννα έχει καρτέλα από τον ιδιοκτήτη (με email), η Βάσω έχει καρτέλα χωρίς email.
-- ═══════════════════════════════════════════════════════════════════════════
insert into public.services (id, name, price_cents, duration_min) values
  ('00000000-0000-0000-0000-000000000001', 'Κούρεμα', 2000, 30);
insert into public.stylists (id, name) values
  ('00000000-0000-0000-0000-000000000011', 'Μαρία');
insert into public.clients (id, phone, name, email, notes) values
  ('00000000-0000-0000-0000-0000000000c1', '6900000001', 'Άννα Δοκιμή', 'anna@example.com', 'μυστική σημείωση'),
  ('00000000-0000-0000-0000-0000000000c2', '6900000002', 'Βάσω Δοκιμή', null, '');
insert into public.appointments (id, stylist_id, service_id, starts_at, ends_at, client_name, client_phone, client_id) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   '2030-01-08 12:00+02', '2030-01-08 12:30+02', 'Άννα Δοκιμή', '6900000001', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   '2020-01-07 12:00+02', '2020-01-07 12:30+02', 'Άννα Δοκιμή', '6900000001', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000a3', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   '2030-01-09 12:00+02', '2030-01-09 12:30+02', 'Βάσω Δοκιμή', '6900000002', '00000000-0000-0000-0000-0000000000c2');
insert into public.hair_photos (client_id, kind, photo_path, visible_to_client) values
  ('00000000-0000-0000-0000-0000000000c1', 'before', '11111111-1111-1111-1111-111111111111.jpg', true),
  ('00000000-0000-0000-0000-0000000000c1', 'after', '22222222-2222-2222-2222-222222222222.jpg', false);

-- ── Ο λογαριασμός της Άννας ────────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f1", "email": "Anna@Example.com"}';

select is(public.my_client_id(), null, 'πριν δέσει, ο λογαριασμός δεν έχει καρτέλα');
select is(
  public.link_my_client('Άννα Δοκιμή', '690 000 0001'),
  '00000000-0000-0000-0000-0000000000c1'::uuid,
  'ίδιο κινητό ΚΑΙ ίδιο email με την καρτέλα: δένεται (κενά και κεφαλαία δεν πειράζουν)');
select is((select count(*)::int from public.my_appointments()), 2, 'η Άννα βλέπει τα 2 δικά της ραντεβού, όχι της Βάσως');
select is((select count(*)::int from public.my_hair_photos()), 1, 'βλέπει μόνο τις φωτογραφίες που ο ιδιοκτήτης έκανε ορατές');
select is((select count(*)::int from public.clients), 0, 'τον πίνακα clients (με τις σημειώσεις) δεν τον διαβάζει απευθείας');
select is((select count(*)::int from public.appointments), 0, 'ούτε τον πίνακα appointments');

select throws_ok(
  $$ select public.cancel_my_appointment('00000000-0000-0000-0000-0000000000a3') $$,
  'KP013', null, 'δεν ακυρώνει ραντεβού άλλου πελάτη');
select throws_ok(
  $$ select public.cancel_my_appointment('00000000-0000-0000-0000-0000000000a2') $$,
  'KP013', null, 'δεν ακυρώνει ραντεβού που πέρασε');
select lives_ok(
  $$ select public.cancel_my_appointment('00000000-0000-0000-0000-0000000000a1') $$,
  'ακυρώνει το δικό της μελλοντικό ραντεβού');
reset role;

select is(
  (select status from public.appointments where id = '00000000-0000-0000-0000-0000000000a1'),
  'cancelled', 'το ραντεβού έγινε cancelled');

-- ── Κάποιος που ξέρει το κινητό της Βάσως ──────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f2", "email": "stranger@example.com"}';
select throws_ok(
  $$ select public.link_my_client('Ξένος', '6900000002') $$,
  'KP011', null, 'κινητό ξένης καρτέλας χωρίς το ίδιο email: δεν δένεται');
select isnt(
  public.link_my_client('Νέος Πελάτης', '6900000099'), null,
  'καινούργιο κινητό: φτιάχνεται νέα καρτέλα');
reset role;

-- ── Ο επισκέπτης ───────────────────────────────────────────────────────────
set local role anon;
select throws_ok(
  $$ select * from public.my_appointments() $$,
  '42501', null, 'ο επισκέπτης δεν καλεί τις συναρτήσεις του πελάτη');
reset role;

-- ── «Σβήσε τα στοιχεία μου» ────────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f1", "email": "anna@example.com"}';
select public.delete_my_data();
reset role;
select results_eq(
  $$ select (select count(*)::int from public.clients where id = '00000000-0000-0000-0000-0000000000c1'),
            (select count(*)::int from public.hair_photos where client_id = '00000000-0000-0000-0000-0000000000c1'),
            (select count(*)::int from public.appointments where client_name = 'Άννα Δοκιμή') $$,
  $$ values (0, 0, 0) $$,
  'η καρτέλα και οι φωτογραφίες σβήστηκαν, τα ραντεβού έμειναν χωρίς όνομα');

select * from finish();
rollback;
