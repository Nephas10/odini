-- UNDO for odini-saved-hosts-venues.sql
-- Saved hosts, saved venues and host pages stop loading until it is re-run.
begin;
drop policy if exists venues_read on public.venues;
drop function if exists public.public_hosts(uuid[]);
commit;
