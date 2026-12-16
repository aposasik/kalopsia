begin;
select plan(9);

-- ═══════════════════════════════════════════════════════════════════════════
-- Οι διορθώσεις του ελέγχου της 16/12: πότε ακύρωσε ο πελάτης, μία επιστροφή μόνο,
-- πλήρες σβήσιμο στοιχείων, και email στις υπενθυμίσεις.
-- ═══════════════════════════════════════════════════════════════════════════
insert into public.services (id, name, price_cents, duration_min) values
  ('00000000-0000-0000-0000-000000000001', 'Κούρεμα', 2000, 30);
insert into public.stylists (id, name) values
  ('00000000-0000-0000-0000-000000000011', 'Μαρία');
insert into public.clients (id, phone, name, email) values
  ('00000000-0000-0000-0000-0000000000c1', '6900000001', 'Άννα Δοκιμή', 'anna@example.com');
insert into public.appointments (id, stylist_id, service_id, starts_at, ends_at, client_name, client_phone, client_id, status) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001',
   '2030-01-08 12:00+02', '2030-01-08 12:30+02', 'Άννα Δοκιμή', '6900000001', '00000000-0000-0000-0000-0000000000c1', 'confirmed');
insert into public.requests (service_id, wish, channel, client_name, client_phone, photo_path, consent_at, client_id) values
  ('00000000-0000-0000-0000-000000000001', 'θέλω ανταύγειες', 'viber', 'Άννα Δοκιμή', '6900000001', 'x.jpg', now(),
   '00000000-0000-0000-0000-0000000000c1');

select has_column('public', 'appointments', 'cancelled_at', 'το ραντεβού κρατά πότε ακυρώθηκε');
select has_column('public', 'appointments', 'refunded_at', 'το ραντεβού κρατά πότε έγινε η επιστροφή');

-- ── Η Άννα ακυρώνει: γράφεται η ώρα της ακύρωσης ───────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f1", "email": "anna@example.com"}';
select public.link_my_client('Άννα Δοκιμή', '6900000001');
select public.cancel_my_appointment('00000000-0000-0000-0000-0000000000a1');
reset role;

select isnt(
  (select cancelled_at from public.appointments where id = '00000000-0000-0000-0000-0000000000a1'), null,
  'η ακύρωση του πελάτη γράφει cancelled_at (από εκεί μετράει η επιστροφή, όχι από όταν πατά ο ιδιοκτήτης)');

-- ── Η επιστροφή σημειώνεται μία φορά μόνο ──────────────────────────────────
update public.appointments set refunded_at = now()
  where id = '00000000-0000-0000-0000-0000000000a1' and refunded_at is null;
update public.appointments set refunded_at = '2000-01-01'
  where id = '00000000-0000-0000-0000-0000000000a1' and refunded_at is null;
select isnt(
  (select refunded_at from public.appointments where id = '00000000-0000-0000-0000-0000000000a1'),
  '2000-01-01'::timestamptz, 'δεύτερη επιστροφή για το ίδιο ραντεβού δεν αλλάζει τίποτα (where refunded_at is null)');

-- ── Υπενθυμίσεις με email ──────────────────────────────────────────────────
select lives_ok(
  $$ insert into public.notification_log (appointment_id, kind, channel)
     values ('00000000-0000-0000-0000-0000000000a1', 'confirm_48h', 'email') $$,
  'οι υπενθυμίσεις δέχονται και email');
select throws_ok(
  $$ insert into public.notification_log (appointment_id, kind, channel)
     values ('00000000-0000-0000-0000-0000000000a1', 'confirm_24h', 'fax') $$,
  '23514', null, 'άγνωστο κανάλι δεν μπαίνει');

-- ── «Σβήσε τα στοιχεία μου» ────────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f1", "email": "anna@example.com"}';
select public.delete_my_data();
reset role;

select is(
  (select client_phone from public.appointments where id = '00000000-0000-0000-0000-0000000000a1'),
  null, 'το τηλέφωνο σβήνεται (κενό), όχι ψεύτικο 0000000000');
select is(
  (select client_name from public.appointments where id = '00000000-0000-0000-0000-0000000000a1'),
  'Διαγραμμένος', 'το όνομα στο ραντεβού γίνεται «Διαγραμμένος»');
select is(
  (select count(*)::int from public.requests where client_name = 'Άννα Δοκιμή'),
  0, 'τα αιτήματά της (με selfie και τηλέφωνο) σβήνονται');

select * from finish();
rollback;
