-- Office / postal address for profiles (free text, line breaks kept as typed).
-- `location` stays the short area label shown on the banner.
-- Run once in Supabase SQL Editor (or `supabase db push`) after 0001_init.sql.
-- The existing row-level policies on public.profiles already cover new columns.

alter table public.profiles
  add column if not exists address    text not null default '',
  add column if not exists address_en text not null default '';
