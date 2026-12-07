-- Extra phone numbers and email addresses, added with the "+" buttons in the dashboard.
-- Each column holds [{ "label": "Taiwan Mobile", "value": "+886932283226" }, ...] on top of
-- the primary mobile / email_1 / email_2 columns. Additive only: safe to run before deploying.

alter table public.profiles
  add column if not exists phones jsonb not null default '[]'::jsonb,
  add column if not exists emails jsonb not null default '[]'::jsonb;

alter table public.profiles drop constraint if exists profiles_phones_is_array;
alter table public.profiles add constraint profiles_phones_is_array check (jsonb_typeof(phones) = 'array');
alter table public.profiles drop constraint if exists profiles_emails_is_array;
alter table public.profiles add constraint profiles_emails_is_array check (jsonb_typeof(emails) = 'array');
