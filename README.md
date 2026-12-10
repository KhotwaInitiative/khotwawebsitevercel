# Khotwa Next.js App   

This app uses Supabase only for registration data and CV uploads.

## Environment

Create `.env` in `khotwa-next/`:

```dotenv
SUPABASE_URL="https://<project-ref>.supabase.co" 
SUPABASE_KEY="<publishable-anon-key>"
SUPABASE_SECRET_KEY="<service-role-secret-key>"
```

## Supabase Setup

1. Create storage bucket: `cv-uploads` (public).
2. Run:

```bash
npm run setup:supabase
```

3. Copy SQL output and execute it in Supabase SQL Editor.
4. For the company and contact forms, also run `scripts/migration-site-forms.sql` in the SQL Editor. It creates the `company_enquiries` and `contact_messages` tables that `/api/company` and `/api/contact` write to.

## Opening and closing registration

Student registration is open by default. To close it, set `NEXT_PUBLIC_REGISTRATION_OPEN=false` in the Vercel environment variables and redeploy.

## Run

```bash
npm install
npm run dev
```

## Notes

- API route: `app/api/register/route.ts`
- Storage bucket: `cv_uploads`
- Table: `public.registrations`
- Server uses `SUPABASE_SECRET_KEY`; keep it private.

## Team admin panel

`/admin` lists student applications, company requests and contact messages, with search and a spreadsheet download.
Set `ADMIN_PASSWORD` (8 characters or more) in the Vercel environment variables to switch it on. Without it the page stays locked.

## CVs

Students paste a link to their CV (for example a Google Drive link). The site stores the link in `registrations.cv_url` and uploads no files.

## Opening and closing registration

The team opens or closes student registration with the switch at the top of `/admin`. The choice is saved in the `site_settings` table (created by `scripts/migration-site-forms.sql`).
Until the switch is used for the first time, registration follows `NEXT_PUBLIC_REGISTRATION_OPEN` (open unless it is `false`).
