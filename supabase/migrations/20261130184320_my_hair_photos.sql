insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hair-photos', 'hair-photos', false, 5242880, array['image/jpeg']);

create table public.hair_photos (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id),
  appointment_id uuid references public.appointments (id),
  kind text not null check (kind in ('before', 'after')),
  photo_path text not null check (photo_path ~ '^[0-9a-f-]{36}\.jpg$'),
  created_at timestamptz not null default now()
);

alter table public.hair_photos enable row level security;
create policy hair_photos_owner on public.hair_photos for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

create policy hair_photos_storage_owner on storage.objects for all to authenticated
  using (bucket_id = 'hair-photos' and public.is_owner())
  with check (bucket_id = 'hair-photos' and public.is_owner());