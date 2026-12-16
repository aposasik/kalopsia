-- ═══════════════════════════════════════════════════════════════════════════
-- Λογαριασμοί πελατών: σύνδεση με κωδικό στο email, όπως ο ιδιοκτήτης.
--
-- Η ιδέα: ο πελάτης ΔΕΝ διαβάζει ποτέ απευθείας τους πίνακες clients/appointments/hair_photos
-- (εκεί είναι και οι σημειώσεις του ιδιοκτήτη). Παίρνει μόνο ό,τι του δίνουν οι συναρτήσεις my_*,
-- που φιλτράρουν με auth.uid() και επιστρέφουν συγκεκριμένες στήλες.
-- ═══════════════════════════════════════════════════════════════════════════

-- Ποιος λογαριασμός (auth.users.id) είναι αυτή η καρτέλα. Χωρίς foreign key: ο πίνακας auth.users
-- είναι του Supabase και η καρτέλα πρέπει να μένει ακόμα κι αν σβηστεί ο λογαριασμός.
alter table public.clients
  add column user_id uuid unique,
  add column email text unique check (email is null or email = lower(email));

-- Ο ιδιοκτήτης αποφασίζει ποιες φωτογραφίες βλέπει ο πελάτης στο «Τα μαλλιά μου».
alter table public.hair_photos add column visible_to_client boolean not null default false;

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Ποια καρτέλα είμαι
 * ═══════════════════════════════════════════════════════════════════════════
 */

-- Η καρτέλα του συνδεδεμένου πελάτη, ή null. security definer: ο πελάτης δεν έχει δικαίωμα στον πίνακα.
create function public.my_client_id() returns uuid
language sql stable security definer set search_path = ''
as $$
  select id from public.clients where user_id = auth.uid() and auth.uid() is not null;
$$;

-- Το email του λογαριασμού, από το token. Πεζά, για να συγκρίνεται με το clients.email.
create function public.my_email() returns text
language sql stable
as $$
  select lower(auth.jwt() ->> 'email');
$$;

-- Τα στοιχεία που βλέπει ο πελάτης για τον εαυτό του. ΟΧΙ αλλεργίες/σημειώσεις.
create function public.my_profile()
returns table (id uuid, name text, phone text, email text)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.name, c.phone, c.email from public.clients c where c.user_id = auth.uid();
$$;

-- Δένει τον λογαριασμό με μια καρτέλα πελάτη.
--   • Αν το κινητό δεν υπάρχει: νέα καρτέλα.
--   • Αν υπάρχει καρτέλα με αυτό το κινητό: δένεται ΜΟΝΟ αν ο ιδιοκτήτης έχει γράψει εκεί το ίδιο email.
--     Αλλιώς όποιος ξέρει ένα κινητό θα έβλεπε τις φωτογραφίες ξένου πελάτη. (KP011)
--   • Αν ο λογαριασμός έχει ήδη καρτέλα: αλλάζει μόνο το όνομα.
create function public.link_my_client(p_name text, p_phone text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_email text := public.my_email();
  v_phone text := regexp_replace(p_phone, '[^0-9]', '', 'g');
  v_existing public.clients;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = 'KP010';
  end if;
  if length(trim(p_name)) < 2 then
    raise exception 'name too short' using errcode = 'KP012';
  end if;

  select id into v_id from public.clients where user_id = v_user;
  if found then
    update public.clients set name = trim(p_name) where id = v_id;
    return v_id;
  end if;

  select * into v_existing from public.clients where phone = v_phone;
  if found then
    if v_existing.user_id is not null or v_existing.email is distinct from v_email then
      raise exception 'phone belongs to another client' using errcode = 'KP011';
    end if;
    update public.clients set user_id = v_user where id = v_existing.id;
    return v_existing.id;
  end if;

  insert into public.clients (phone, name, email, user_id)
  values (v_phone, trim(p_name), v_email, v_user)
  returning id into v_id;
  return v_id;
end;
$$;

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Τα δικά μου ραντεβού και φωτογραφίες
 * ═══════════════════════════════════════════════════════════════════════════
 */

create function public.my_appointments()
returns table (
  id uuid, starts_at timestamptz, ends_at timestamptz, status text, deposit_cents int,
  price_cents int, service_name text, stylist_name text
)
language sql stable security definer set search_path = ''
as $$
  select a.id, a.starts_at, a.ends_at, a.status, a.deposit_cents, s.price_cents, s.name, st.name
  from public.appointments a
  join public.services s on s.id = a.service_id
  join public.stylists st on st.id = a.stylist_id
  where a.client_id = public.my_client_id()
    and a.status <> 'expired'
  order by a.starts_at desc;
$$;

-- Ακύρωση από τον πελάτη: μόνο δικό του, μόνο μελλοντικό, μόνο ενεργό.
-- Την επιστροφή χρημάτων την κάνει ο ιδιοκτήτης (Edge Function refund-deposit), με τον κανόνα του μαγαζιού.
create function public.cancel_my_appointment(p_appointment uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.appointments set status = 'cancelled'
  where id = p_appointment
    and client_id = public.my_client_id()
    and status in ('pending_payment', 'confirmed')
    and starts_at > now();
  if not found then
    raise exception 'cannot cancel' using errcode = 'KP013';
  end if;
end;
$$;

create function public.my_hair_photos()
returns table (id uuid, kind text, photo_path text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select h.id, h.kind, h.photo_path, h.created_at
  from public.hair_photos h
  where h.client_id = public.my_client_id() and h.visible_to_client
  order by h.created_at desc;
$$;

-- Για να φτιάξει ο πελάτης προσωρινό link (createSignedUrl) μόνο στις δικές του, ορατές φωτογραφίες.
create policy hair_photos_storage_client on storage.objects for select to authenticated
  using (
    bucket_id = 'hair-photos'
    and name in (select photo_path from public.my_hair_photos())
  );

-- «Σβήσε τα στοιχεία μου» (GDPR). Τα ραντεβού μένουν για τα βιβλία του μαγαζιού, αλλά χωρίς όνομα/κινητό.
-- Τα αρχεία των φωτογραφιών στο Storage δεν σβήνονται από SQL: τα μαζεύει ο καθαρισμός του ιδιοκτήτη.
create function public.delete_my_data() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_client uuid := public.my_client_id();
begin
  if v_client is null then
    raise exception 'no client card' using errcode = 'KP010';
  end if;
  update public.appointments
    set client_id = null, client_name = 'Διαγραμμένος', client_phone = '0000000000'
    where client_id = v_client;
  update public.requests set client_id = null where client_id = v_client;
  delete from public.hair_photos where client_id = v_client;
  delete from public.color_formula_zones
    where formula_id in (select id from public.color_formulas where client_id = v_client);
  delete from public.color_formulas where client_id = v_client;
  delete from public.clients where id = v_client;
end;
$$;

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Η κράτηση γράφει και την καρτέλα, αν ο πελάτης είναι συνδεδεμένος
 * ═══════════════════════════════════════════════════════════════════════════
 */

create or replace function public.book_appointment(p_service uuid, p_stylist uuid, p_starts_at timestamptz, p_name text, p_phone text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_service public.services;
  v_local timestamp := p_starts_at at time zone 'Europe/Athens';
  v_hours public.opening_hours;
  v_id uuid;
begin
  select * into v_service from public.services where id = p_service and active;
  if not found then
    raise exception 'unknown service' using errcode = 'KP001';
  end if;
  if not exists (select 1 from public.stylists where id = p_stylist and active) then
    raise exception 'unknown stylist' using errcode = 'KP001';
  end if;
  if p_starts_at <= now() then
    raise exception 'in the past' using errcode = 'KP002';
  end if;

  select * into v_hours from public.opening_hours where weekday = extract(dow from v_local);
  if not found
     or v_local::time < v_hours.open_time
     or v_local::time + make_interval(mins => v_service.duration_min) > v_hours.close_time then
    raise exception 'outside opening hours' using errcode = 'KP003';
  end if;

  insert into public.appointments (stylist_id, service_id, starts_at, ends_at, client_name, client_phone, deposit_cents, client_id)
  values (
    p_stylist, p_service, p_starts_at,
    p_starts_at + make_interval(mins => v_service.duration_min),
    p_name, p_phone,
    round(v_service.price_cents * v_service.deposit_rate),
    public.my_client_id()                    -- null για επισκέπτη χωρίς λογαριασμό
  )
  returning id into v_id;
  return v_id;
end;
$$;

-- Κάθε νέα συνάρτηση: πρώτα κανείς, μετά ρητά ποιος. Το Supabase δίνει αυτόματα δικαίωμα και στο anon,
-- γι' αυτό το παίρνουμε πίσω ρητά από το anon στις συναρτήσεις που είναι μόνο για συνδεδεμένους.
revoke execute on function public.my_client_id() from public;
revoke execute on function public.my_profile() from public, anon;
revoke execute on function public.link_my_client(text, text) from public, anon;
revoke execute on function public.my_appointments() from public, anon;
revoke execute on function public.cancel_my_appointment(uuid) from public, anon;
revoke execute on function public.my_hair_photos() from public, anon;
revoke execute on function public.delete_my_data() from public, anon;
grant execute on function public.my_client_id() to anon, authenticated;
grant execute on function public.my_profile() to authenticated;
grant execute on function public.link_my_client(text, text) to authenticated;
grant execute on function public.my_appointments() to authenticated;
grant execute on function public.cancel_my_appointment(uuid) to authenticated;
grant execute on function public.my_hair_photos() to authenticated;
grant execute on function public.delete_my_data() to authenticated;
