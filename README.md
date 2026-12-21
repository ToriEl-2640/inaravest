# InaraVest

Milestone-based investment gifting for Nigeria. Next.js 15, TypeScript, Tailwind, Prisma, Supabase (Auth + Postgres).

> **MVP status: test mode.** Payments are simulated and allocations are preferences only.
> No real money moves and nothing is invested. See "Going live" below.

## Setup

1. **Supabase project.** Copy the URL, anon key and service role key (Project Settings > API) and the database connection strings (Project Settings > Database).
2. `cp .env.example .env` and fill it in. Add `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the seed.
3. Install and migrate:
   ```bash
   npm install
   npm run db:deploy      # applies prisma/migrations (creates tables and enables RLS)
   npm run db:seed        # admin + demo user + the 3 example goals
   npm run dev
   ```
4. **Supabase Auth settings** (Authentication > URL Configuration):
   - Site URL: your app URL. Redirect URLs: `https://YOUR-APP/auth/callback`, `http://localhost:3000/auth/callback`.
   - Keep **Confirm email** ON (Providers > Email).
   - Email templates (Authentication > Email Templates). Use the token-hash link so links work on any device:
     - Confirm signup: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup&next=/dashboard`
     - Reset password: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`
   - The built-in Supabase mailer is rate-limited. Connect a custom SMTP provider before launch.

## Deploy on Vercel
Set all variables from `.env.example` in Vercel (Settings > Environment Variables), including `NEXT_PUBLIC_APP_URL`. Deploy. Run `npm run db:deploy` once from your machine against the direct connection string.

## Security notes
- Authentication, password hashing, email verification and reset are handled by Supabase Auth. The server verifies the session with Supabase on every request (`getUser`), not just by decoding the cookie.
- Admin role and suspension live in our `users` table, never in user-editable metadata.
- RLS is enabled on every table with no policies, so the Supabase REST API cannot read them with the public anon key. The app reads and writes only through Prisma on the server.
- All money is integer kobo. Only `lib/settlement.ts` changes goal totals, only from a verified SUCCESS, once per transaction (conditional update), and it re-checks the amount against the stored transaction.
- Rate limiting is in memory (`lib/ratelimit.ts`). Replace with Redis/Upstash for multi-instance hosting.
- Uploaded images are checked by file signature, limited to 2 MB, and stored in the database. Move to object storage at scale.

## Architecture hooks for later
- **Payments:** implement `PaymentProvider` (`lib/payments/types.ts`) for Paystack/Flutterwave: `initialize` via their API, `verify` server to server with the secret key, plus a signed webhook that calls `settleContribution()`. Then set `PAYMENT_PROVIDER`.
- **Notifications:** in-app is live. `lib/notify.ts` has email and WhatsApp channel placeholders that only log.
- **Investing:** `investment_allocations.allocation_status` moves from `SIMULATED` to `PENDING_PARTNER`/`ALLOCATED` once a licensed partner is integrated.
- **KYC/AML:** `users.kyc_status` exists. Planned flow: require KYC before payouts or above a cumulative threshold, screen via a licensed provider (e.g. BVN/NIN verification), keep results out of the app database where possible, and write every state change to `audit_logs`.

## Checks
`npm run typecheck`, `npm run lint`, `npm run verify:settlement` (needs a database).

## Before launch
Terms and Privacy pages are drafts and need legal review. Obtain the required Nigerian regulatory approvals and licensed partners before handling real funds or investments.
