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

## Phase 3: Razorpay
1. Run `supabase/003_payments.sql` once.
2. Razorpay Dashboard (Test Mode first) > Settings > API Keys: generate keys. Put the key id and secret in Vercel as RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.
3. Supabase > Project Settings > API: copy the service_role key into Vercel as SUPABASE_SERVICE_ROLE_KEY (server only).
4. Razorpay > Webhooks > add `https://<your-site>/api/pay/webhook`, tick `payment.captured` and `order.paid`, set a secret, and put it in Vercel as RAZORPAY_WEBHOOK_SECRET.
5. Redeploy. Test with Razorpay test cards, then switch to Live keys and update all four variables and the webhook.

## Hosting on Netlify
1. Netlify > Add new project > Import from Git > pick the repository. It detects Next.js; keep `npm run build`.
2. Add environment variables (all six from `.env.example`).
3. If the build fails on "secrets scanning", add `SECRETS_SCAN_OMIT_KEYS=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY` (these two are public by design). Never omit the service role or Razorpay keys.
4. After deploy: set Supabase Site URL and redirect URLs (`<site>/reset`, `<site>/**`) to the Netlify address, and update the Razorpay webhook URL.

## Update 4
Run `supabase/004_photos_free.sql` once. Up to 3 photos per profile. Contact price 0 (set in the admin page) makes contact numbers free to view for logged-in members of the opposite gender.
