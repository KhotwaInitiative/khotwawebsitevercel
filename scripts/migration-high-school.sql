-- Adds the study stage and the 3 January answer, and lets high school students apply without a university, major or graduation year.
-- Run this in the Supabase SQL Editor BEFORE the new form goes live. Safe to run again. Existing applications are kept.

alter table public.registrations
  add column if not exists education_stage text,
  add column if not exists start_jan_3 boolean,
  alter column university drop not null,
  alter column major drop not null,
  alter column graduation_year drop not null;
