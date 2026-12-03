begin;
select plan(6);

insert into public.services (id, name, price_cents, duration_min, by_request) values
  ('00000000-0000-0000-0000-000000000003', 'Balayage', 9000, 180, true);
insert into public.requests (id, service_id, wish, channel, client_name, client_phone, photo_path, consent_at) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000003', 'Θέλω ξανθές ανταύγειες', 'viber',
   'Άννα Δοκιμή', '6900000001', '11111111-1111-1111-1111-111111111111.jpg', now());

-- ── Οι ρυθμίσεις του βήματος 6 ────────────────────────────────────────────
select results_eq(
  $$ select file_size_limit, allowed_mime_types from storage.buckets where id = 'selfies' $$,
  $$ values (5242880::bigint, array['image/jpeg']) $$,
  'ο κάδος δέχεται μόνο JPEG έως 5 MB');

select ok(
  exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'requests'),
  'τα αιτήματα στέλνονται ζωντανά (Realtime)');

-- ── Συνδεδεμένος που ΔΕΝ είναι ιδιοκτήτης ─────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000bb"}';

select is((select count(*)::int from public.requests), 0, 'δεν βλέπει κανένα αίτημα');

update public.requests set status = 'answered';
reset role;
select is((select status from public.requests), 'new', 'και δεν μπορεί να αλλάξει την κατάσταση');

-- ── Ο ιδιοκτήτης ──────────────────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000aa", "app_metadata": {"role": "owner"}}';

update public.requests set status = 'answered';
select is((select status from public.requests), 'answered', 'ο ιδιοκτήτης σημειώνει «απαντήθηκε»');

delete from public.requests;
select is((select count(*)::int from public.requests), 0, 'και σβήνει το αίτημα (δικαίωμα διαγραφής)');

reset role;
select * from finish();
rollback;