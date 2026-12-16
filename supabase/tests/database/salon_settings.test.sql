begin;
select plan(6);

insert into public.clients (id, phone, name) values
  ('00000000-0000-0000-0000-0000000000e1', '6900000003', 'Βάσω Παπαδοπούλου');

-- ── Αναζήτηση χωρίς τόνους ────────────────────────────────────────────────
select is(
  (select search_text from public.clients where id = '00000000-0000-0000-0000-0000000000e1'),
  'βασω παπαδοπουλου 6900000003', 'η βάση γράφει μόνη της το κείμενο αναζήτησης');
select ok(
  exists (select 1 from public.clients where search_text like '%' || public.fold_greek('ΒΑΣΩ') || '%'),
  'κεφαλαία χωρίς τόνους βρίσκουν τη «Βάσω»');

-- ── Ωράριο ─────────────────────────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000aa", "app_metadata": {"role": "owner"}}';
select lives_ok(
  $$ select public.save_opening_hours('[{"weekday":1,"open_time":"09:00","close_time":"17:00"},
                                       {"weekday":3,"open_time":"10:00","close_time":"20:00"}]') $$,
  'ο ιδιοκτήτης αλλάζει το ωράριο');
select is(
  (select array_agg(weekday order by weekday) from public.opening_hours),
  array[1, 3]::smallint[], 'οι άλλες μέρες έγιναν κλειστές');
select throws_ok(
  $$ select public.save_opening_hours('[{"weekday":2,"open_time":"18:00","close_time":"10:00"}]') $$,
  '23514', null, 'κλείσιμο πριν το άνοιγμα απορρίπτεται');
reset role;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f9", "email": "client@example.com"}';
select throws_ok(
  $$ select public.save_opening_hours('[]') $$,
  '42501', null, 'πελάτης δεν αλλάζει ωράριο');
reset role;

select * from finish();
rollback;
