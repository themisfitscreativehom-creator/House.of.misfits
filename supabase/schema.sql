-- ============================================================================
-- HOM — House of Misfits : Supabase schema (events + achievements + images + registration buttons)
-- Run this ONCE in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- Safe to run again later; it will not delete your data.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  details     text not null default '',
  image_url   text not null default '',     -- public URL of the event photo
  event_date  date,                          -- optional
  created_at  timestamptz not null default now()
);

create table if not exists public.achievements (
  id           uuid primary key default gen_random_uuid(),
  event_id     uuid references public.events(id) on delete cascade,
  sector_slug  text,                         -- optional team tag: malhaar | prahaar | mnd | fdl
  title        text not null,
  detail       text not null default '',
  created_at   timestamptz not null default now()
);

-- Buttons on the /registrations page. Each one opens a Google Form (or any https link).
create table if not exists public.registration_links (
  id          uuid primary key default gen_random_uuid(),
  label       text not null,
  url         text not null check (url ~* '^https?://'),   -- only http(s) links are accepted
  sort_order  integer not null default 0,                  -- lower = shown first
  created_at  timestamptz not null default now()
);

-- If you already ran the OLD schema, the achievements table exists without these
-- columns. These lines upgrade it in place (no-ops on a fresh install).
alter table public.achievements add column if not exists event_id    uuid references public.events(id) on delete cascade;
alter table public.achievements add column if not exists sector_slug text;
alter table public.achievements add column if not exists detail      text not null default '';

create index if not exists achievements_event_id_idx    on public.achievements (event_id);
create index if not exists achievements_sector_slug_idx on public.achievements (sector_slug);

-- ----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY
--    Everyone (including logged-out visitors) can READ.
--    Only a logged-in user (your admin account) can ADD / EDIT / DELETE.
-- ----------------------------------------------------------------------------

alter table public.events             enable row level security;
alter table public.achievements       enable row level security;
alter table public.registration_links enable row level security;

-- events
drop policy if exists "events are publicly readable"          on public.events;
drop policy if exists "only admin can write events"           on public.events;

create policy "events are publicly readable"
  on public.events for select
  to anon, authenticated
  using (true);

create policy "only admin can write events"
  on public.events for all
  to authenticated
  using (true)
  with check (true);

-- achievements (these names match the old schema, so the old policies are replaced)
drop policy if exists "achievements are publicly readable"                on public.achievements;
drop policy if exists "only authenticated users can write achievements"   on public.achievements;
drop policy if exists "only admin can write achievements"                 on public.achievements;

create policy "achievements are publicly readable"
  on public.achievements for select
  to anon, authenticated
  using (true);

create policy "only admin can write achievements"
  on public.achievements for all
  to authenticated
  using (true)
  with check (true);

-- registration_links
drop policy if exists "registration links are publicly readable" on public.registration_links;
drop policy if exists "only admin can write registration links"  on public.registration_links;

create policy "registration links are publicly readable"
  on public.registration_links for select
  to anon, authenticated
  using (true);

create policy "only admin can write registration links"
  on public.registration_links for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 3. IMAGE STORAGE (event photos uploaded from the admin page)
--    A PUBLIC bucket: anyone can view the images, only the admin can upload.
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-images',
  'event-images',
  true,
  5242880,  -- 5 MB per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public             = true,
      file_size_limit    = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "event images are publicly readable" on storage.objects;
drop policy if exists "admin can upload event images"      on storage.objects;
drop policy if exists "admin can update event images"      on storage.objects;
drop policy if exists "admin can delete event images"      on storage.objects;

create policy "event images are publicly readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'event-images');

create policy "admin can upload event images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'event-images');

create policy "admin can update event images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'event-images');

create policy "admin can delete event images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'event-images');

-- ----------------------------------------------------------------------------
-- OPTIONAL CLEANUP: the old version of this project used a `site_content` table
-- for About-page text. The About text now lives in the code, so that table is no
-- longer used. Uncomment the next line only if you want to remove it.
-- ----------------------------------------------------------------------------
-- drop table if exists public.site_content;

-- ----------------------------------------------------------------------------
-- DASHBOARD STEPS (not SQL):
--  1. Authentication -> Providers -> make sure "Email" is enabled.
--  2. Authentication -> Users -> "Add user" -> create ONE admin account
--     (email + password). Do not enable public sign-ups.
--  3. Project Settings -> API -> copy "Project URL" and the "anon public" key
--     into your .env.local and into Vercel's Environment Variables.
-- ----------------------------------------------------------------------------
