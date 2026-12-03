create function public.expire_stale_holds() returns int
language sql security definer set search_path = ''
as $$
  with gone as (
    update public.appointments set status = 'expired'
    where status = 'pending_payment' and hold_expires_at < now()
    returning 1
  )
  select count(*)::int from gone;
$$;