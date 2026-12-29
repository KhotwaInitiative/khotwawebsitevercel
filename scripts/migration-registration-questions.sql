-- Registration form update: adds the new answers and stops requiring the university ID, which the form no longer asks for.
-- Run this in the Supabase SQL Editor BEFORE the new form goes live. Safe to run again. Existing applications are kept.

alter table public.registrations add column if not exists city text;
alter table public.registrations add column if not exists willing_to_travel boolean; -- asked only outside Riyadh and Jeddah
alter table public.registrations add column if not exists full_time boolean;
alter table public.registrations add column if not exists free_jan_10_to_14 boolean;
alter table public.registrations add column if not exists about_you text;

alter table public.registrations alter column uni_id drop not null;
alter table public.registrations drop constraint if exists registrations_uni_id_unique;
alter table public.registrations drop constraint if exists registrations_university_uni_id_unique;
