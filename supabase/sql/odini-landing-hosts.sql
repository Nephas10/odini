-- ODINI landing page: businesses on ODINI (17 Dec 2026)
--
-- Adds public.landing_hosts(): the business names shown in the moving rows on
-- the landing page. Anyone can call it, including logged-out visitors, so it
-- returns as little as possible:
--   - only a host's id and business name, nothing else from their profile
--   - only hosts with a business name (personal names are never returned)
--   - only hosts with a published listing
--
-- Photos and locations come from the published listings, which are already
-- public.
--
-- Runs as one transaction: if any line fails, nothing changes. Safe to re-run.

begin;

create or replace function public.landing_hosts()
returns table (
  id            uuid,
  business_name text
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, trim(p.business_name)
  from public.profiles p
  where p.role = 'host'
    and nullif(trim(p.business_name), '') is not null
    and exists (
      select 1
      from public.listings l
      where l.host_id = p.id
        and l.is_active
    );
$$;

revoke all on function public.landing_hosts() from public;
grant execute on function public.landing_hosts() to anon, authenticated;

-- Tell the API about the new function straight away
notify pgrst, 'reload schema';

commit;
