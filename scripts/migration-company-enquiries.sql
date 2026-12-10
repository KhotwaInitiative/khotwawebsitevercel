-- Company collaboration enquiries (the "Partner as a company" form).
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
