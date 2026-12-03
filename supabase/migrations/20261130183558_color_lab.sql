create table public.color_formulas (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id),
  version int not null check (version > 0),
  created_at timestamptz not null default now(),
  unique (client_id, version)              -- μία v3 ανά πελάτη
);
create table public.color_formula_zones (
  formula_id uuid not null references public.color_formulas (id),
  zone text not null,                       -- 'ρίζα', 'μήκη', 'άκρες'
  shade text not null,                      -- π.χ. '7.1'
  grams numeric(6,1) not null check (grams > 0),
  developer_vol int not null,               -- οξειδωτικό: 10, 20, 30 vol
  minutes int not null check (minutes > 0)
);
alter table public.color_formulas enable row level security;
create policy color_formulas_owner on public.color_formulas for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

alter table public.color_formula_zones enable row level security;
create policy color_formula_zones_owner on public.color_formula_zones for all to authenticated
  using (public.is_owner()) with check (public.is_owner());