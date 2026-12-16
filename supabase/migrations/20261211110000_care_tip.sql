-- Συμβουλή φροντίδας: τη γράφει ο κομμωτής στην καρτέλα, τη βλέπει ο πελάτης στο «My Hair».
-- Οι σημειώσεις (notes) και οι αλλεργίες μένουν κρυφές· μόνο αυτό το πεδίο βγαίνει στον πελάτη.

alter table public.clients add column care_tip text not null default ''
  check (char_length(care_tip) <= 600);

create function public.my_care_tip() returns text
language sql stable security definer set search_path = ''
as $$
  select c.care_tip from public.clients c where c.id = public.my_client_id();
$$;

revoke execute on function public.my_care_tip() from public, anon;
grant execute on function public.my_care_tip() to authenticated;
