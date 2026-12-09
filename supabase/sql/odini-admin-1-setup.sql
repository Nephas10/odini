-- ODINI admin side, piece 1: admin access + overview numbers (2 Dec 2026)
--
-- What this does
--   1. Creates an `admins` table. People are added to it ONLY from the
--      Supabase SQL Editor (see odini-admin-2-add-admins.sql). The app cannot
--      add, change or remove admins.
--   2. Adds private.is_admin(): "is the logged-in user an admin?"
--   3. Adds public.admin_overview(): returns ODINI's headline numbers
--      (users, hosts, listings, bookings, tickets, payments). It refuses
--      anyone who is not an admin, and returns counts only, no personal data.
--
-- Runs as one transaction: if any line fails, nothing changes.
-- Needs the security fix from 26 Nov (it uses the `private` schema).

begin;

-- 1. ADMINS TABLE --------------------------------------------------------------
create table public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  note     text
);

alter table public.admins enable row level security;

-- Logged-in users may only check whether THEY are an admin.
-- No insert/update/delete rules: admins are managed from the SQL Editor only.
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

create policy admins_read_self
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));


-- 2. IS THE LOGGED-IN USER AN ADMIN? ---------------------------------------------
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;


-- 3. OVERVIEW NUMBERS (admins only) -----------------------------------------------
-- Periods: "7d" = last 7 days, "prev_7d" = the 7 days before that (for
-- comparison), "today" = since midnight Zambia time.
-- Booking and payment statuses are counted as stored, whatever they are,
-- so nothing is hidden if a new status is added later.

create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  now_ts    timestamptz := now();
  day_start timestamptz := date_trunc('day', now() at time zone 'Africa/Lusaka') at time zone 'Africa/Lusaka';
  wk        timestamptz := now() - interval '7 days';
  prev_wk   timestamptz := now() - interval '14 days';
  month_ago timestamptz := now() - interval '30 days';
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'as_of', now_ts,

    'users', (
      select jsonb_build_object(
        'total',       count(*),
        'hosts',       count(*) filter (where role = 'host'),
        'customers',   count(*) filter (where role is distinct from 'host'),
        'new_today',   count(*) filter (where created_at >= day_start),
        'new_7d',      count(*) filter (where created_at >= wk),
        'new_prev_7d', count(*) filter (where created_at >= prev_wk and created_at < wk),
        'new_30d',     count(*) filter (where created_at >= month_ago)
      )
      from public.profiles
    ),

    'hosts_with_active_listing', (
      select count(distinct host_id) from public.listings where is_active
    ),

    'listings', (
      select jsonb_build_object(
        'total',          count(*),
        'active',         count(*) filter (where is_active),
        'new_7d',         count(*) filter (where created_at >= wk),
        'active_by_type', coalesce((
          select jsonb_object_agg(listing_type, n)
          from (select listing_type, count(*) as n
                from public.listings where is_active group by listing_type) t
        ), '{}'::jsonb)
      )
      from public.listings
    ),

    'bookings', (
      select jsonb_build_object(
        'total',       count(*),
        'new_today',   count(*) filter (where created_at >= day_start),
        'new_7d',      count(*) filter (where created_at >= wk),
        'new_prev_7d', count(*) filter (where created_at >= prev_wk and created_at < wk),
        'by_status',   coalesce((
          select jsonb_object_agg(status, n)
          from (select status, count(*) as n
                from public.bookings group by status) s
        ), '{}'::jsonb),
        'by_type', coalesce((
          select jsonb_object_agg(listing_type, n)
          from (select l.listing_type, count(*) as n
                from public.bookings b join public.listings l on l.id = b.listing_id
                group by l.listing_type) s
        ), '{}'::jsonb)
      )
      from public.bookings
    ),

    -- Tickets = quantity on event bookings
    'tickets', (
      select jsonb_build_object(
        'confirmed',       coalesce(sum(b.quantity) filter (where b.status = 'confirmed'), 0),
        'pending',         coalesce(sum(b.quantity) filter (where b.status = 'pending'), 0),
        'confirmed_7d',    coalesce(sum(b.quantity) filter (where b.status = 'confirmed' and b.created_at >= wk), 0),
        'confirmed_prev_7d', coalesce(sum(b.quantity) filter (where b.status = 'confirmed' and b.created_at >= prev_wk and b.created_at < wk), 0)
      )
      from public.bookings b
      join public.listings l on l.id = b.listing_id
      where l.listing_type = 'event'
    ),

    -- Payments grouped by status and currency, with totals
    'payments', coalesce((
      select jsonb_agg(jsonb_build_object(
               'status', status, 'currency', currency,
               'count', n, 'amount', amt,
               'count_7d', n_7d, 'amount_7d', amt_7d)
             order by status, currency)
      from (select status, currency,
                   count(*) as n, sum(amount) as amt,
                   count(*) filter (where created_at >= wk) as n_7d,
                   coalesce(sum(amount) filter (where created_at >= wk), 0) as amt_7d
            from public.payments group by status, currency) p
    ), '[]'::jsonb)
  );
end
$$;

revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;

commit;
