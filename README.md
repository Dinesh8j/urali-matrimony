# Urali Gounder Matrimony (Phase 1)
1. Create a Supabase project. Run `supabase/001_init.sql` once in the SQL Editor.
2. Copy `.env.example` to `.env.local`; add the project URL and anon (publishable) key. Never use the service role key here.
3. In Supabase Auth > URL Configuration, set the Site URL and add `<site>/reset` as a redirect URL. Set up custom SMTP before real users.
4. `npm install && npm run dev`
5. Vercel: import the repository, add the same two variables, deploy.

## Phase 2
1. Run `supabase/002_admin.sql` once in the SQL Editor.
2. Supabase > Authentication > Users > Add user (auto-confirm) to create the admin account.
3. In the SQL Editor: `insert into admins select id from auth.users where email = 'YOUR_ADMIN_EMAIL';`
4. Log in at `/admin/login`, then set the price, helpline and Instagram username.

Not yet built: payments, reports, removing single photos, mobile OTP, show/hide controls.
