-- ===========================================================
-- Give an account access to the admin panel.
--
-- 1. Supabase dashboard → Authentication → Users → "Add user" → "Create new user".
--    Enter the admin's email + a password and tick "Auto Confirm User".
-- 2. Replace the email below with that address and run this file.
--
-- Run it again with another email to add more admins.
-- To remove one:  delete from public.admin_users
--                 where user_id = (select id from auth.users where email = 'someone@example.com');
-- ===========================================================

insert into public.admin_users (user_id)
select id from auth.users
where lower(email) = lower('admin@example.com')   -- ← change this
on conflict (user_id) do nothing;

-- Check: should list the admin's email.
select u.email, a.created_at
from public.admin_users a
join auth.users u on u.id = a.user_id;
