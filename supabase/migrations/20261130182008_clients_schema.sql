create table public.clients (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique check (phone ~ '^[0-9]{10,15}$'),  -- μόνο ψηφία
  name text not null,
  allergies text not null default '',
  notes text not null default ''
);
alter table public.clients enable row level security;
create policy clients_owner on public.clients for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

alter table public.appointments add column client_id uuid references public.clients (id);
alter table public.requests add column client_id uuid references public.clients (id);