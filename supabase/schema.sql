-- =========================================================================
-- 3D Portfolio + Integrated Semester 2 + Bilingual CMS Schema
-- =========================================================================

create extension if not exists pgcrypto;

-- 1. Site Config (singleton id = 1)
create table if not exists public.site_config (
  id integer primary key default 1 check (id = 1),
  title jsonb not null default '{"id":"","en":""}'::jsonb,
  author text not null,
  author_first_name text not null,
  author_last_name text not null,
  tagline jsonb not null default '{"id":"","en":""}'::jsonb,
  description_short jsonb not null default '{"id":"","en":""}'::jsonb,
  description_long jsonb not null default '{"id":"","en":""}'::jsonb,
  email text not null,
  site_url text not null,
  resume_url text default '',
  semester1_url text not null,
  github_username text default '',
  github_repo text default '',
  social jsonb not null default '{}'::jsonb,
  keywords text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 2. Skills (3D Keyboard Keycaps)
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  label text not null,
  short_description jsonb not null default '{"id":"","en":""}'::jsonb,
  color text not null default '#38bdf8',
  keyboard_color text not null default '#1e293b',
  icon text not null,
  keyboard_icon text default '',
  shortcut text default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Experiences / Achievements Timeline
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{"id":"","en":""}'::jsonb,
  company jsonb not null default '{"id":"","en":""}'::jsonb,
  periods jsonb not null default '[]'::jsonb,
  description jsonb not null default '{"id":[],"en":[]}'::jsonb,
  skill_slugs text[] not null default '{}',
  credential_url text default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Projects Showcase
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle jsonb not null default '{"id":"","en":""}'::jsonb,
  category jsonb not null default '{"id":"","en":""}'::jsonb,
  year text default '2026',
  role jsonb not null default '{"id":"","en":""}'::jsonb,
  summary jsonb not null default '{"id":"","en":""}'::jsonb,
  details jsonb not null default '{"id":[],"en":[]}'::jsonb,
  cover_image text not null,
  gallery_images text[] not null default '{}',
  live_url text default '',
  github_url text default '',
  frontend_skills text[] not null default '{}',
  backend_skills text[] not null default '{}',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 5. Semester 2 Reflection Sections
create table if not exists public.semester2_sections (
  section_key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. Contact Messages (Inbox — server-only writes & reads)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  message text not null,
  ip_hash text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_ip_created
  on public.contact_messages (ip_hash, created_at desc);

-- =========================================================================
-- Row Level Security (RLS)
-- =========================================================================

alter table public.site_config enable row level security;
alter table public.skills enable row level security;
alter table public.experiences enable row level security;
alter table public.projects enable row level security;
alter table public.semester2_sections enable row level security;
alter table public.contact_messages enable row level security;

-- Public read-only policies for portfolio content tables
drop policy if exists "Public read site_config" on public.site_config;
create policy "Public read site_config"
  on public.site_config for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read skills" on public.skills;
create policy "Public read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read experiences" on public.experiences;
create policy "Public read experiences"
  on public.experiences for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read semester2_sections" on public.semester2_sections;
create policy "Public read semester2_sections"
  on public.semester2_sections for select
  to anon, authenticated
  using (true);

-- Intentionally ZERO public policies on contact_messages.
-- All inserts and reads go through server-side SUPABASE_SERVICE_ROLE_KEY.

-- 7. Student Card PIN Rate-Limit Attempts (server-only)
create table if not exists public.pin_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_pin_attempts_ip_created
  on public.pin_attempts (ip_hash, created_at desc);

alter table public.pin_attempts enable row level security;
-- Intentionally ZERO public policies on pin_attempts.

-- =========================================================================
-- Storage Bucket: portfolio-media (50 MB limit, image/* & video/mp4,webm)
-- =========================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800,
  array['image/*', 'video/mp4', 'video/webm', 'application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read portfolio-media" on storage.objects;
create policy "Public read portfolio-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');
