/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Ρυθμίσεις μαγαζιού και αναζήτηση πελατών χωρίς τόνους
 * ═══════════════════════════════════════════════════════════════════════════
 */

-- Κάνει ένα κείμενο «ίσιο» για αναζήτηση: πεζά, χωρίς τόνους/διαλυτικά, ς = σ.
-- Έτσι το «βασω» βρίσκει τη «Βάσω». immutable: επιτρέπεται σε generated column.
create function public.fold_greek(p_text text) returns text
language sql immutable parallel safe
set search_path = ''
as $$
  select translate(lower(p_text), 'άέήίόύώϊϋΐΰς', 'αεηιουωιυιυσ')
$$;

-- Η στήλη που ψάχνει ο ιδιοκτήτης: όνομα + κινητό, ήδη «ισιωμένα».
-- Τη γράφει η ίδια η βάση σε κάθε αλλαγή (generated), δεν ξεχνιέται ποτέ.
alter table public.clients
  add column search_text text generated always as (public.fold_greek(name) || ' ' || phone) stored;

-- ── Ωράριο: όλη η εβδομάδα μαζί ───────────────────────────────────────────
-- Οι μέρες που δεν στέλνονται γίνονται κλειστές. Όλα ή τίποτα (μία συναλλαγή):
-- ένα λάθος ωράριο (κλείσιμο πριν το άνοιγμα) δεν αφήνει το μαγαζί μισοκλεισμένο.
create function public.save_opening_hours(p_hours jsonb) returns void
language plpgsql security invoker
set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'only the owner changes the hours' using errcode = '42501';
  end if;
  delete from public.opening_hours where true;
  insert into public.opening_hours (weekday, open_time, close_time)
  select hours.weekday, hours.open_time, hours.close_time
  from jsonb_to_recordset(p_hours) as hours(weekday smallint, open_time time, close_time time);
end;
$$;

revoke execute on function public.save_opening_hours(jsonb) from public, anon;
grant execute on function public.save_opening_hours(jsonb) to authenticated;
