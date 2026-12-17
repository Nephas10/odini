# Database changes

SQL run by hand in the Supabase SQL Editor, kept here so the team has a record
of what changed in the database and why. Each script explains itself at the top.

| Date | Script | What it does |
| --- | --- | --- |
| 2026-11-26 | `odini-security-fix-2026-11-26.sql` | Switches security on for listings and listing details; hosts can only change their own listings; users can't change their own role. `-CHECK` verifies it, `-UNDO` reverses it. |
| 2026-12-02 | `odini-admin-1-setup.sql` | Adds the `admins` table and `admin_overview()` (numbers for the admin dashboard, admins only). `-UNDO` reverses it. |
| 2026-12-02 | `odini-admin-2-add-admins.sql` | Template for adding admins by login email. |
| 2026-12-11 | `odini-admin-3-hosts.sql` | Adds `admin_hosts()`: the admin Hosts list, including bookings waiting on each host. `-UNDO` reverses it. |
| 2026-12-16 | `odini-saved-hosts-venues.sql` | Adds `public_hosts()` (hosts' public names, without opening up profiles) and lets signed-in users read venues. `-UNDO` reverses it. |
| Not run yet | `odini-landing-hosts.sql` | Adds `landing_hosts()`: business names of hosts with published listings, for the landing page. Readable without logging in. `-UNDO` reverses it. |
