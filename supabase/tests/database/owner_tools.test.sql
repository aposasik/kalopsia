begin;
select plan(6);

insert into public.clients (id, phone, name) values
  ('00000000-0000-0000-0000-0000000000d1', '6900000002', 'Μαρία Δοκιμή');
insert into public.color_formulas (client_id, version) values
  ('00000000-0000-0000-0000-0000000000d1', 1);

-- ── save_formula: όλα ή τίποτα ─────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000aa", "app_metadata": {"role": "owner"}}';

select is(
  public.save_formula('00000000-0000-0000-0000-0000000000d1',
    '[{"zone":"ρίζα","shade":"7.1","grams":40,"developer_vol":20,"minutes":35},
      {"zone":"μήκη","shade":"8.3","grams":60,"developer_vol":10,"minutes":30}]'),
  2, 'η νέα έκδοση παίρνει τον επόμενο αριθμό');
select is(
  (select count(*)::int from public.color_formula_zones z
     join public.color_formulas f on f.id = z.formula_id
   where f.client_id = '00000000-0000-0000-0000-0000000000d1' and f.version = 2),
  2, 'γράφτηκαν και οι δύο ζώνες');
select throws_ok(
  $$ select public.save_formula('00000000-0000-0000-0000-0000000000d1',
       '[{"zone":"ρίζα","shade":"7.1","grams":0,"developer_vol":20,"minutes":35}]') $$,
  '23514', null, 'ζώνη με 0 γραμμάρια απορρίπτεται');
select is(
  (select max(version) from public.color_formulas where client_id = '00000000-0000-0000-0000-0000000000d1'),
  2, 'και ΔΕΝ έμεινε μισή έκδοση v3 χωρίς ζώνες');
reset role;

-- ── Μόνο ο ιδιοκτήτης ──────────────────────────────────────────────────────
set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f9", "email": "client@example.com"}';
select throws_ok(
  $$ select public.save_formula('00000000-0000-0000-0000-0000000000d1', '[]') $$,
  '42501', null, 'πελάτης δεν γράφει συνταγή');
select throws_ok(
  $$ select * from public.orphan_hair_photos() $$,
  '42501', null, 'τον καθαρισμό τον καλεί μόνο ο server');
reset role;

select * from finish();
rollback;
