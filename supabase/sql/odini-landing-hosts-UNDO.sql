-- UNDO for odini-landing-hosts.sql
-- The landing page hides its hosts section until it is re-run.
drop function if exists public.landing_hosts();
