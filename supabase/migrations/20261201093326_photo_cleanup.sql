alter table public.requests add column if not exists photo_deleted_at timestamptz;

create or replace function public.orphan_selfies()
returns table (name text)
language sql
security definer
set search_path = ''
as $$
  -- Ορφανές: φωτογραφίες πάνω από 1 ώρα χωρίς αίτημα που να δείχνει σε αυτές
  select o.name
  from storage.objects o
  left join public.requests r on r.photo_path = o.name
  where o.bucket_id = 'selfies'
    and r.id is null
    and o.created_at < now() - interval '1 hour'
  limit 1000;
$$;

revoke all on function public.orphan_selfies() from public, anon, authenticated;