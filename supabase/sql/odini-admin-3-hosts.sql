-- ODINI admin side, piece 3a: the Hosts list (11 Dec 2026)
--
-- Adds public.admin_hosts(): one row per host, for admins only, with contact
-- details, listings, bookings and how long bookings have been waiting on them.
-- Needs odini-admin-1-setup.sql first (it uses private.is_admin()).
--
-- "Waiting on host" = a pending booking the host can act on:
--   a stay or activity booking, or an event booking that is already paid
--   (unpaid event bookings are waiting on the customer, not the host).
--
-- Runs as one transaction: if any line fails, nothing changes.

begin;

create or replace function public.admin_hosts()
returns table (
  host_id              uuid,
  business_name        text,
  host_name            text,
  email                text,
  phone                text,
  host_since           timestamptz,
  live_listings        integer,
  total_listings       integer,
  bookings_total       integer,
  bookings_30d         integer,
  waiting_on_host      integer,
  waiting_over_24h     integer,
  oldest_waiting_since timestamptz,
  last_booking_at      timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  return query
  with host_listings as (
    select l.host_id,
           count(*) filter (where l.is_active)::int as live_listings,
           count(*)::int                           as total_listings
    from public.listings l
    group by l.host_id
  ),
  host_bookings as (
    select l.host_id,
           count(*)::int as bookings_total,
           count(*) filter (where b.created_at >= now() - interval '30 days')::int as bookings_30d,
           count(*) filter (where w.waiting)::int as waiting_on_host,
           count(*) filter (where w.waiting and b.created_at < now() - interval '24 hours')::int as waiting_over_24h,
           min(b.created_at) filter (where w.waiting) as oldest_waiting_since,
           max(b.created_at) as last_booking_at
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    cross join lateral (
      select b.status = 'pending'
             and (l.listing_type <> 'event' or b.payment_status = 'paid') as waiting
    ) w
    group by l.host_id
  )
  select p.id,
         p.business_name,
         nullif(trim(concat_ws(' ', p.firstname, p.lastname)), ''),
         u.email::text,
         p.phone_number,
         coalesce(p.host_since, p.created_at),
         coalesce(hl.live_listings, 0),
         coalesce(hl.total_listings, 0),
         coalesce(hb.bookings_total, 0),
         coalesce(hb.bookings_30d, 0),
         coalesce(hb.waiting_on_host, 0),
         coalesce(hb.waiting_over_24h, 0),
         hb.oldest_waiting_since,
         hb.last_booking_at
  from public.profiles p
  left join auth.users u      on u.id = p.id
  left join host_listings hl  on hl.host_id = p.id
  left join host_bookings hb  on hb.host_id = p.id
  where p.role = 'host'
  -- hosts who've kept people waiting longest first, then newest hosts
  order by coalesce(hb.waiting_over_24h, 0) > 0 desc,
           hb.oldest_waiting_since asc nulls last,
           coalesce(p.host_since, p.created_at) desc nulls last;
end
$$;

revoke all on function public.admin_hosts() from public, anon;
grant execute on function public.admin_hosts() to authenticated;

commit;
