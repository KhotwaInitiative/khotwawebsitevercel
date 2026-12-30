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

Student registration is closed by default. The team opens and closes it from `/admin` (see below).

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
Student applications also have filters (company and rank, field scores, availability, study, skills, words in the experience, date). They are kept in the page address, and the download holds only the rows on screen.
Each student application has a check ("تم") the team presses when it is done with that student. Checks are saved in `site_settings`, one row per student, and can be filtered.
The filters live in `lib/student-filters.ts`, which the panel and `/api/admin/export` both use.
Set `ADMIN_PASSWORD` (8 characters or more) in the Vercel environment variables to switch it on. Without it the page stays locked.

## CVs

Students paste a link to their CV (for example a Google Drive link). The site stores the link in `registrations.cv_url` and uploads no files.

## Companies in the registration form

Edit `lib/companies.ts` to change the companies, their briefs or their fields. The form and `/api/register` both read it.
Before deploying the form that asks for a city and no university ID, run `scripts/migration-registration-questions.sql` in the Supabase SQL Editor. Without it, applications fail to save.

## Opening and closing registration

The team opens or closes student registration with the switch at the top of `/admin`. The choice is saved in the `site_settings` table (created by `scripts/migration-site-forms.sql`).
Until the switch is used for the first time, registration is closed, unless `NEXT_PUBLIC_REGISTRATION_OPEN` is `true`.
