# NEMU Link Bio

A responsive link-in-bio builder with a public landing page, waitlist,
admin-only dashboard, shareable profiles, QR codes, and email capture.

Production: <https://linkbio.nemu-ai.com>

## Stack

- Next.js 16 on Vercel
- Supabase Auth for the admin email/password session
- Supabase Postgres for profiles and waitlist submissions
- Vercel Marketplace integration for environment variables

The application is deployed natively on Vercel and does not proxy requests to
another host.

## Local development

```bash
npm install
vercel link --project linkbio
vercel env pull .env.local
npm run db:migrate
npm run dev
```

Copy `.env.example` when running without Vercel CLI. Never commit `.env.local`
or a service-role key.

## Admin account

The global dashboard only permits the email in `ADMIN_EMAIL`. To create or reset that
Supabase Auth user, set a temporary `ADMIN_INITIAL_PASSWORD` in `.env.local`
and run:

```bash
npm run admin:provision
```

Remove `ADMIN_INITIAL_PASSWORD` from the local file after provisioning. The
password is stored by Supabase Auth, not by the application database.

## Profile owner accounts

Apply the profile_owners migration, then run `npm run owner:bind` once **before**
switching an existing deployment from email-based access. This binds each
already-confirmed account in `PROFILE_OWNERS` to one slug by Supabase user ID.
An existing binding is never reassigned. For a new profile, add its
`slug=initial-email` entry and use `npm run owner:provision` with `OWNER_EMAIL`
and a temporary `OWNER_INITIAL_PASSWORD`. Remove the password afterwards.

The list of slugs still enables access; removing one disables the corresponding
owner. Never re-import stale email addresses to restore a deleted account. Use
the current login address for an existing owner's password reset.

Owners can change their own login under **Akun → Ganti email**. Configure
Supabase Auth SMTP for external recipients and allow the redirect
`https://linkbio.nemu-ai.com/auth/callback` with the dashboard return path
(`?next=/<slug>/dashboard`). Keep confirmation and Secure Email Change enabled.
Apply `20261215010000_owner_email_status.sql` before deploying the dashboard.
Supabase may send two messages. For owners without access to the old inbox,
open the newest link at the **new** address, go back to the signed-in dashboard,
click **Cek status**, then confirm **Aktifkan email baru** with the current
password. This extra path is available for 30 minutes from the request.
Only the service role can check the owner binding and which link Supabase
consumed. A failed or missing check prevents activation. No tokens are returned.
When upgrading Auth, test the new-inbox-only state against the migration.
The ordinary two-inbox Supabase flow still works. The global administrator
is deliberately excluded from the owner form.

## Database

The schema lives in:

`supabase/migrations/20260726000000_initial_schema.sql`

Apply it with:

```bash
npm run db:migrate
```

Both tables have row-level security enabled. Browser clients have no direct
table policy; the Next.js server routes use the service-role key.

## Useful commands

- `npm run dev` — start the Next.js development server
- `npm run build` — create the production `.next` build
- `npm test` — run the production build verification
- `npm run db:migrate` — apply the Supabase schema
- `npm run admin:provision` — create or reset the one allowed admin user
