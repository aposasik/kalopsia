-- ═══════════════════════════════════════════════════════════════════════════
-- Εργαλεία του ιδιοκτήτη
-- ═══════════════════════════════════════════════════════════════════════════

-- Οι φωτογραφίες μαλλιών που δεν τις δείχνει πια καμία γραμμή (π.χ. μετά από «Σβήσε τα στοιχεία μου»).
-- Τις σβήνει η Edge Function cleanup-photos.
create function public.orphan_hair_photos()
returns table (name text)
language sql
security definer
set search_path = ''
as $$
  select o.name
  from storage.objects o
  left join public.hair_photos h on h.photo_path = o.name
  where o.bucket_id = 'hair-photos'
    and h.id is null
    and o.created_at < now() - interval '1 hour'
  limit 1000;
$$;
revoke all on function public.orphan_hair_photos() from public, anon, authenticated;

-- Νέα έκδοση συνταγής βαφής ΣΕ ΜΙΑ συναλλαγή: ή γράφονται η έκδοση και όλες οι ζώνες, ή τίποτα.
-- Πριν, η εφαρμογή έκανε δύο ξεχωριστά insert: αν έπεφτε το δεύτερο, έμενε έκδοση χωρίς ζώνες.
-- p_zones: [{"zone":"ρίζα","shade":"7.1","grams":40,"developer_vol":20,"minutes":35}, ...]
create function public.save_formula(p_client uuid, p_zones jsonb) returns int
language plpgsql security invoker set search_path = ''
as $$
declare
  v_version int;
  v_formula uuid;
begin
  if not public.is_owner() then
    raise exception 'only the owner' using errcode = '42501';
  end if;

  select coalesce(max(version), 0) + 1 into v_version
  from public.color_formulas where client_id = p_client;

  insert into public.color_formulas (client_id, version)
  values (p_client, v_version)
  returning id into v_formula;

  insert into public.color_formula_zones (formula_id, zone, shade, grams, developer_vol, minutes)
  select v_formula, z.zone, z.shade, z.grams, z.developer_vol, z.minutes
  from jsonb_to_recordset(coalesce(p_zones, '[]'::jsonb))
    as z (zone text, shade text, grams numeric, developer_vol int, minutes int);

  return v_version;
end;
$$;
revoke execute on function public.save_formula(uuid, jsonb) from public, anon;
grant execute on function public.save_formula(uuid, jsonb) to authenticated;
