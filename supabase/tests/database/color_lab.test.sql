begin;
select plan(3);

insert into public.clients (id, phone, name) values
  ('00000000-0000-0000-0000-0000000000d1', '6900000002', 'Μαρία Δοκιμή');

insert into public.color_formulas (id, client_id, version) values
  ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000d1', 1),
  ('00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-0000000000d1', 2);

select is(
  (select count(*)::int from public.color_formulas where client_id = '00000000-0000-0000-0000-0000000000d1'),
  2,
  'η v2 δεν σβήνει την v1'
);

select throws_ok(
  $$ insert into public.color_formulas (client_id, version) values ('00000000-0000-0000-0000-0000000000d1', 1) $$,
  '23505',
  null,
  'δύο φόρμουλες με ίδια έκδοση στον ίδιο πελάτη απορρίπτονται'
);

set local role anon;
select is((select count(*)::int from public.color_formulas), 0, 'ο επισκέπτης δεν βλέπει φόρμουλες');
reset role;

select * from finish();
rollback;