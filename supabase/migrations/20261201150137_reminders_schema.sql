create table public.notification_log (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments (id),
  kind text not null check (kind in ('confirm_48h', 'confirm_24h', 'care')),
  channel text not null check (channel in ('push', 'sms')),
  sent_at timestamptz not null default now(),
  unique (appointment_id, kind)        -- ποτέ δύο φορές το ίδιο
);