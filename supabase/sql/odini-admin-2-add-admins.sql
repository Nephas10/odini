-- ODINI admin side: add admins
-- Put each admin's LOGIN EMAIL (the one they sign in to ODINI with) in the
-- list below, then run. Running it again is safe: existing admins are skipped.
-- The result shows who is an admin now. Anyone missing from it either has no
-- ODINI account yet or the email doesn't match exactly.

insert into public.admins (user_id, note)
select u.id, 'founder'
from auth.users u
where lower(u.email) in (
  lower('first.founder@example.com'),
  lower('second.founder@example.com'),
  lower('third.founder@example.com'),
  lower('fourth.founder@example.com'),
  lower('fifth.founder@example.com')
)
on conflict (user_id) do nothing;

select u.email, a.added_at, a.note
from public.admins a
join auth.users u on u.id = a.user_id
order by a.added_at;

-- To REMOVE an admin later:
--   delete from public.admins
--   where user_id = (select id from auth.users where lower(email) = lower('their.email@example.com'));
