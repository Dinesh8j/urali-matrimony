# Urali Gounder Matrimony (Phase 1)
1. Create a Supabase project. Run `supabase/001_init.sql` once in the SQL Editor.
2. Copy `.env.example` to `.env.local`; add the project URL and anon (publishable) key. Never use the service role key here.
3. In Supabase Auth > URL Configuration, set the Site URL and add `<site>/reset` as a redirect URL. Set up custom SMTP before real users.
4. `npm install && npm run dev`
5. Vercel: import the repository, add the same two variables, deploy.

Verify a member (until the Phase 2 admin dashboard): change `verification_status` to `verified` in the Supabase table editor.

Not yet built: mobile OTP, show/hide controls for personal fields, home page profile previews, About/Contact pages, app-level rate limiting (Supabase Auth has its own limits), admin, payments.
