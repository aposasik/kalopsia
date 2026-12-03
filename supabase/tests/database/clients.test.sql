begin;
select plan(3);

insert into public.clients (phone, name) values ('6900000001', 'Άννα Δοκιμή');

set local role anon;
select is((select count(*)::int from public.clients), 0, 'ο επισκέπτης δεν βλέπει πελάτες');
reset role;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000aa", "app_metadata": {"role": "owner"}}';
select is((select count(*)::int from public.clients), 1, 'ο ιδιοκτήτης βλέπει τους πελάτες');
reset role;

select throws_ok(
  $$ insert into public.clients (phone, name) values ('6900000001', 'Δεύτερος Πελάτης') $$,
  '23505',
  null,
  'δύο πελάτες με ίδιο κινητό απορρίπτονται'
);

select * from finish();
rollback;