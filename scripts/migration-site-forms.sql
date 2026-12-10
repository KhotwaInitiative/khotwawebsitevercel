-- Tables behind the site forms: company requests (/company) and contact messages (/contact).
-- Run this once in the Supabase SQL Editor. Safe to run again.

create table if not exists public.company_enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone_number text not null,
  industry text not null,
  collaboration_type text not null
    check (collaboration_type in ('hosting', 'expertise', 'other')),
  message text not null,
  lang text not null default 'ar' check (lang in ('ar', 'en')),
  status text not null default 'new'
);

create index if not exists company_enquiries_created_at_idx
  on public.company_enquiries (created_at desc);

alter table public.company_enquiries enable row level security;

drop policy if exists "Allow service role full access" on public.company_enquiries;
create policy "Allow service role full access"
on public.company_enquiries
as permissive
for all
to service_role
using (true)
with check (true);

-- Contact messages (the "تواصل معنا" form).
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  phone_number text,
  message text not null,
  lang text not null default 'ar' check (lang in ('ar', 'en')),
  status text not null default 'new'
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Allow service role full access" on public.contact_messages;
create policy "Allow service role full access"
on public.contact_messages
as permissive
for all
to service_role
using (true)
with check (true);

-- Site settings the team changes from /admin (for example: is student registration open).
create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Allow service role full access" on public.site_settings;
create policy "Allow service role full access"
on public.site_settings
as permissive
for all
to service_role
using (true)
with check (true);
