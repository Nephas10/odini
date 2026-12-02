-- UNDO for odini-security-fix-2026-11-26.sql
-- Puts the database back exactly as it was before the fix.
-- Only run this if something broke after the fix.

begin;

alter table public.listings disable row level security;
drop policy if exists listings_host_update on public.listings;
drop policy if exists listings_host_delete on public.listings;
drop policy if exists listings_read_booked on public.listings;

do $$
declare
  t text;
begin
  foreach t in array array['events', 'stays', 'activities', 'services'] loop
    execute format('alter table public.%I disable row level security', t);
    execute format('drop policy if exists %1$s_read on public.%1$I', t);
    execute format('drop policy if exists %1$s_host_insert on public.%1$I', t);
    execute format('drop policy if exists %1$s_host_update on public.%1$I', t);
    execute format('drop policy if exists %1$s_host_delete on public.%1$I', t);
  end loop;
end
$$;

alter table public.venues disable row level security;

create policy insert_all on public.images for all to public using (true);

grant insert, update on public.profiles to anon, authenticated;

drop function if exists private.has_booked_listing(uuid);

commit;
