create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  provider_event_id text not null unique,
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;

alter table public.payments
  add column fiscal_mark text,          -- ΜΑΡΚ της ΑΑΔΕ
  add column fiscal_provider text,      -- π.χ. 'viva'
  add column fiscal_issued_at timestamptz;