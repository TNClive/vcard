-- Extra profile languages (ZH / KO / JA) and a selectable banner background.
-- Additive only: safe to run on a live database before the new build is deployed.

alter table public.profiles
  -- { "zh": { "first_name", "last_name", "title", "company", "bio" }, "ko": {...}, "ja": {...} }
  add column if not exists i18n         jsonb not null default '{}'::jsonb,
  -- preset key from src/lib/banners.ts; banner_url (uploaded image) wins when set
  add column if not exists banner_style text  not null default 'flame';

alter table public.profiles
  drop constraint if exists profiles_i18n_is_object;
alter table public.profiles
  add constraint profiles_i18n_is_object check (jsonb_typeof(i18n) = 'object');
