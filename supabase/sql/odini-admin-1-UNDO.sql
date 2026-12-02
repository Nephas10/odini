-- UNDO for odini-admin-1-setup.sql: removes the admin table and functions.
begin;
drop function if exists public.admin_overview();
drop function if exists private.is_admin();
drop table if exists public.admins;
commit;
