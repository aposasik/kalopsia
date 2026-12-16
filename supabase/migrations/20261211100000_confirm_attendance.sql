-- «Θα έρθω»: ο πελάτης επιβεβαιώνει το ραντεβού του μετά την υπενθύμιση 48ω/24ω.
-- Όποιος επιβεβαίωσε δεν ξαναπαίρνει υπενθύμιση (send-reminders κοιτά το πεδίο).

alter table public.appointments add column attendance_confirmed_at timestamptz;

-- Ο τύπος επιστροφής αλλάζει (νέα στήλη), άρα drop + create, και ξανά τα δικαιώματα.
drop function public.my_appointments();

create function public.my_appointments()
returns table (
  id uuid, starts_at timestamptz, ends_at timestamptz, status text, deposit_cents int,
  price_cents int, service_name text, stylist_name text, attendance_confirmed_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select a.id, a.starts_at, a.ends_at, a.status, a.deposit_cents, s.price_cents, s.name, st.name,
         a.attendance_confirmed_at
  from public.appointments a
  join public.services s on s.id = a.service_id
  join public.stylists st on st.id = a.stylist_id
  where a.client_id = public.my_client_id()
    and a.status <> 'expired'
  order by a.starts_at desc;
$$;

-- Μόνο δικό του, μόνο επιβεβαιωμένο (πληρωμένο), μόνο στις 48 ώρες πριν την αρχή.
create function public.confirm_my_attendance(p_appointment uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.appointments set attendance_confirmed_at = coalesce(attendance_confirmed_at, now())
  where id = p_appointment
    and client_id = public.my_client_id()
    and status = 'confirmed'
    and starts_at > now()
    and starts_at <= now() + interval '48 hours';
  if not found then
    raise exception 'cannot confirm attendance' using errcode = 'KP014';
  end if;
end;
$$;

revoke execute on function public.my_appointments() from public, anon;
revoke execute on function public.confirm_my_attendance(uuid) from public, anon;
grant execute on function public.my_appointments() to authenticated;
grant execute on function public.confirm_my_attendance(uuid) to authenticated;
