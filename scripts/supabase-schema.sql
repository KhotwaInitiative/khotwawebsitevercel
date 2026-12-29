create table if not exists public.registrations (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  full_name text not null,
  gender text not null,
  email text not null,
  phone_number text not null unique,
  city text,
  willing_to_travel boolean,
  full_time boolean,
  start_jan_3 boolean,
  free_jan_10_to_14 boolean,
  about_you text,
  education_stage text,
  university text, -- the next two and graduation_year are empty for high school students
  major text,
  uni_id text,
  graduation_year text,
  linkedin text,
  skills text[] not null,
  experience_projects text,
  commitment_duration text not null,
  cv_path text not null,
  cv_url text not null,
  companies_ratings jsonb not null,
  expertise_fields jsonb not null
);

alter table public.registrations enable row level security;

create policy "Allow service role full access"
on public.registrations
as permissive
for all
to service_role
using (true)
with check (true);
