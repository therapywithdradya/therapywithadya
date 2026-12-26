-- Migration 0009: draft / publish storage for the /admin website editor.
--
-- One row (id = 'site') holds three copies of the editable website content as JSON:
--   draft      what Dr. Adya is editing; seen only in preview
--   published  what visitors see
--   previous   the published copy before the last Publish, for "Undo last publish"
--
-- Only the server (service role) reads or writes it. Visitors never query it directly.
-- Safe to run more than once.

create table if not exists public.site_settings (
  id text primary key default 'site' check (id = 'site'),
  draft jsonb,
  published jsonb,
  previous jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

comment on table public.site_settings is
  'Website content edited in /admin: draft, published and previous copies (singleton row id = site).';

alter table public.site_settings enable row level security;

revoke all on table public.site_settings from public, anon, authenticated;
grant select, insert, update, delete on table public.site_settings to service_role;

-- Carry over anything already saved with the old editor (stored as JSON text in
-- practitioner_profile row 'site_content'), so nothing she changed is lost.
insert into public.site_settings (id, draft, published, published_at)
select 'site', about_intro::jsonb, about_intro::jsonb, now()
from public.practitioner_profile
where id = 'site_content'
  and about_intro is not null
  and left(btrim(about_intro), 1) = '{'
on conflict (id) do nothing;


