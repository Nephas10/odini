-- Run AFTER the fix. Tries to change data as
--   (a) a logged-out visitor, and
--   (b) a logged-in user who owns nothing,
-- and reports what happened. Every row should say "blocked" or "0 rows changed".
-- Anything else means that table is still open: stop and tell the team.
-- Ends with ROLLBACK, so it never changes anything, even if the fix failed.

begin;

create temp table check_results (who text, table_name text, result text) on commit drop;
grant insert on check_results to anon, authenticated;

do $$
declare
  t record;
  w record;
  n int;
begin
  for w in select * from (values
      ('logged-out visitor', 'anon'),
      ('logged-in stranger', 'authenticated')) v(who, role_name)
  loop
    for t in select * from (values
        ('listings',   'title'),
        ('events',     'available_slots'),
        ('stays',      'max_guests'),
        ('activities', 'max_participants'),
        ('services',   'max_bookings'),
        ('images',     'image_url')) v(tbl, col)
    loop
      execute format('set local role %I', w.role_name);
      -- a made-up user id that owns no listings
      perform set_config('request.jwt.claims',
        '{"sub":"00000000-0000-0000-0000-00000000c4ec","role":"' || w.role_name || '"}', true);
      begin
        execute format(
          'with x as (update public.%I set %I = %I returning 1) select count(*) from x',
          t.tbl, t.col, t.col) into n;
        insert into check_results values (w.who, t.tbl, n || ' rows changed');
      exception when insufficient_privilege then
        insert into check_results values (w.who, t.tbl, 'blocked');
      end;
      reset role;
    end loop;
  end loop;
end
$$;

select who, table_name, result
from check_results
order by who desc, table_name;

rollback;
