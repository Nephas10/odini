-- ODINI saved hosts and venues: read access (16 Dec 2026)
--
-- What this does
--   1. Adds public.public_hosts(ids): the public name of the given hosts, for
--      signed-in users. Profiles stay private (people can only read their own
--      row), so phone numbers, dates of birth etc. are never exposed.
--      A host's personal name is only returned if they have no business name.
--   2. Venues: signed-in users can read them. Nobody can add, change or delete
--      venues through the app; that still needs the server.
--
-- host_follows and saved_venues already have the right rules (own rows only).
--
-- Runs as one transaction: if any line fails, nothing changes. Safe to re-run.

begin;

create or replace function public.public_hosts(p_host_ids uuid[])
returns table (
  id            uuid,
  business_name text,
  firstname     text,
  middlename    text,
  lastname      text,
  host_since    timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id,
         b.name,
         case when b.name is null then p.firstname end,
         case when b.name is null then p.middlename end,
         case when b.name is null then p.lastname end,
         p.host_since
  from public.profiles p
  cross join lateral (
    select nullif(trim(p.business_name), '') as name
  ) b
  where p.id = any (p_host_ids)
    and p.role = 'host';
$$;

revoke all on function public.public_hosts(uuid[]) from public, anon;
grant execute on function public.public_hosts(uuid[]) to authenticated;

grant select on public.venues to authenticated;

drop policy if exists venues_read on public.venues;
create policy venues_read
  on public.venues for select
  to authenticated
  using (true);

-- Tell the API about the new function straight away
notify pgrst, 'reload schema';

commit;
