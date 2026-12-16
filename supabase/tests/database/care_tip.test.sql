begin;
select plan(4);

-- Η Άννα έχει συμβουλή φροντίδας και κρυφή σημείωση· η Βάσω άλλη συμβουλή.
insert into public.clients (id, phone, name, email, notes, care_tip) values
  ('00000000-0000-0000-0000-0000000000c1', '6900000001', 'Άννα Δοκιμή', 'anna@example.com', 'μυστική σημείωση', 'Σαμπουάν χωρίς θειικά για 2 εβδομάδες.'),
  ('00000000-0000-0000-0000-0000000000c2', '6900000002', 'Βάσω Δοκιμή', 'vaso@example.com', '', 'Μάσκα μία φορά την εβδομάδα.');

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "00000000-0000-0000-0000-0000000000f1", "email": "anna@example.com"}';
select is(public.my_care_tip(), null, 'πριν δέσει ο λογαριασμός, δεν βλέπει καμία συμβουλή');
select is(public.link_my_client('Άννα Δοκιμή', '6900000001'), '00000000-0000-0000-0000-0000000000c1'::uuid, 'δένεται με την καρτέλα της');
select is(public.my_care_tip(), 'Σαμπουάν χωρίς θειικά για 2 εβδομάδες.', 'βλέπει μόνο τη δική της συμβουλή');
reset role;

set local role anon;
select throws_ok($$ select public.my_care_tip() $$, '42501', null, 'ο επισκέπτης δεν καλεί τη συνάρτηση');
reset role;

select * from finish();
rollback;
