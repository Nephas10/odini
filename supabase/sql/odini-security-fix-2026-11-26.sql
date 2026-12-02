-- ODINI security fix (26 Nov 2026)
--
-- What this does
--   1. Listings: adds rules so hosts can edit and delete only their own
--      listings, and customers can still see listings they booked even if
--      unpublished. Then switches security ON.
--   2. Listing details (events, stays, activities, services): anyone can read
--      details of a listing they're allowed to see; only that listing's host
--      can add, change or delete them. Then switches security ON.
--   3. Venues: switches security ON with no rules (the app doesn't use it,
--      so only the server can touch it).
--   4. Images: removes the rule that let anyone read, change or delete rows
--      (the app doesn't use it).
--   5. Profiles: users can still edit their own name, phone, avatar etc., but
--      can no longer set role, business_name or host_since themselves. Those
--      only change through become_host().
--
-- Runs as one transaction: if any line fails, nothing changes.
-- Booking, payment and notification functions are "security definer" or run
-- with the server key, so they are not affected by these rules.

begin;

-- Helper: has the logged-in user booked this listing?
-- Runs with owner rights so the listings rule and the bookings rule don't
-- check each other in a loop. Kept in a private schema the API doesn't expose.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.has_booked_listing(p_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.bookings b
    where b.listing_id = p_listing_id
      and b.user_id = (select auth.uid())
  );
$$;

revoke all on function private.has_booked_listing(uuid) from public;
grant execute on function private.has_booked_listing(uuid) to authenticated;


-- 1. LISTINGS -----------------------------------------------------------------
-- Existing rules kept: listings_host_insert, listings_host_read_own,
-- listings_read_published.

create policy listings_host_update
  on public.listings for update
  to authenticated
  using (host_id = (select auth.uid()))
  with check (host_id = (select auth.uid()));

create policy listings_host_delete
  on public.listings for delete
  to authenticated
  using (host_id = (select auth.uid()));

create policy listings_read_booked
  on public.listings for select
  to authenticated
  using (private.has_booked_listing(id));

alter table public.listings enable row level security;


-- 2. LISTING DETAILS ----------------------------------------------------------
-- Same four rules on each details table. "Can see the listing" reuses the
-- listings rules above, so details follow the listing automatically.

do $$
declare
  t text;
begin
  foreach t in array array['events', 'stays', 'activities', 'services'] loop

    -- Read: anyone who can see the parent listing
    execute format($p$
      create policy %1$s_read
        on public.%1$I for select
        to anon, authenticated
        using (exists (
          select 1 from public.listings l
          where l.id = %1$I.listing_id
        ))
    $p$, t);

    -- Add: only the parent listing's host
    execute format($p$
      create policy %1$s_host_insert
        on public.%1$I for insert
        to authenticated
        with check (exists (
          select 1 from public.listings l
          where l.id = %1$I.listing_id
            and l.host_id = (select auth.uid())
        ))
    $p$, t);

    -- Change: only the parent listing's host
    execute format($p$
      create policy %1$s_host_update
        on public.%1$I for update
        to authenticated
        using (exists (
          select 1 from public.listings l
          where l.id = %1$I.listing_id
            and l.host_id = (select auth.uid())
        ))
        with check (exists (
          select 1 from public.listings l
          where l.id = %1$I.listing_id
            and l.host_id = (select auth.uid())
        ))
    $p$, t);

    -- Delete: only the parent listing's host
    execute format($p$
      create policy %1$s_host_delete
        on public.%1$I for delete
        to authenticated
        using (exists (
          select 1 from public.listings l
          where l.id = %1$I.listing_id
            and l.host_id = (select auth.uid())
        ))
    $p$, t);

    execute format('alter table public.%I enable row level security', t);
  end loop;
end
$$;


-- 3. VENUES (not used by the app) ----------------------------------------------
alter table public.venues enable row level security;


-- 4. IMAGES (not used by the app) ----------------------------------------------
drop policy if exists insert_all on public.images;


-- 5. PROFILES: protect role, business_name, host_since, created_at -------------
-- Sign-up saves id, firstname, phone_number; profile editing saves firstname,
-- phone_number, avatar_path. The other personal fields stay editable too.

revoke insert, update on public.profiles from anon, authenticated;

grant insert (id, firstname, middlename, lastname, username, phone_number,
              location, gender, "DOB", avatar_path)
  on public.profiles to authenticated;

grant update (id, firstname, middlename, lastname, username, phone_number,
              location, gender, "DOB", avatar_path)
  on public.profiles to authenticated;

commit;
