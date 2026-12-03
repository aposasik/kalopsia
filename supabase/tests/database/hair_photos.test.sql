begin;
select plan(4);

insert into public.clients (id, phone, name) values
  ('00000000-0000-0000-0000-0000000000e1', '6900000003', 'Ελένη Δοκιμή');
insert into public.hair_photos (client_id, kind, photo_path) values
  ('00000000-0000-0000-0000-0000000000e1', 'before', '22222222-2222-2222-2222-222222222222.jpg');

select results_eq(
  $$ select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'hair-photos' $$,
  $$ values (false, 5242880::bigint, array['image/jpeg']) $$,
  'ο κάδος hair-photos είναι ιδιωτικός, μόνο JPEG έως 5 MB'
);

select throws_ok(
  $$ insert into public.hair_photos (client_id, kind, photo_path)
     values ('00000000-0000-0000-0000-0000000000e1', 'other', '33333333-3333-3333-3333-333333333333.jpg') $$,
  '23514',
  null,
  'δέχεται μόνο before ή after'
);

set local role anon;
select is((select count(*)::int from public.hair_photos), 0, 'ο επισκέπτης δεν βλέπει φωτογραφίες');
reset role;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000aa", "app_metadata": {"role": "owner"}}';
select is((select count(*)::int from public.hair_photos), 1, 'ο ιδιοκτήτης βλέπει τις φωτογραφίες');
reset role;

select * from finish();
rollback;