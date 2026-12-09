-- ===========================================================
-- CMS schema for the portfolio admin panel.
--   public.sections            one row per editable page section (JSON content)
--   public.section_revisions   automatic history of every saved change
--   public.admin_users         which auth users may edit
--   storage bucket "media"     uploaded images / videos / PDFs (public read)
-- Anyone can read sections (the website needs them); only admins can change them.
-- Safe to re-run.
-- ===========================================================

-- ---------- admins ----------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
-- No policies: the table is not readable or writable through the API.
-- Manage it from the SQL editor (see 20261208000300_cms_add_admin.sql).

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- sections ----------
create table if not exists public.sections (
  id         text primary key,                      -- e.g. 'home.about'
  page       text not null,                         -- home | bridge | research | percepta | work | contact | global
  type       text not null,                         -- renderer / form schema to use
  label      text not null,                         -- name shown in the admin panel
  position   integer not null default 0,            -- order within the page
  visible    boolean not null default true,         -- false = section removed from the page
  data       jsonb not null default '{}'::jsonb,    -- the section content
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index if not exists sections_page_idx on public.sections (page, position);
alter table public.sections enable row level security;

drop policy if exists "sections are public" on public.sections;
create policy "sections are public"
  on public.sections for select
  to anon, authenticated
  using (true);

drop policy if exists "admins update sections" on public.sections;
create policy "admins update sections"
  on public.sections for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Sections are created by migrations only (each needs a matching template marker),
-- so the API may read everything but only change content and visibility.
revoke all on public.sections from anon, authenticated;
grant select on public.sections to anon, authenticated;
grant update (data, visible) on public.sections to authenticated;

-- ---------- revision history ----------
create table if not exists public.section_revisions (
  id         bigint generated always as identity primary key,
  section_id text not null references public.sections (id) on delete cascade,
  data       jsonb not null,
  visible    boolean not null,
  saved_at   timestamptz not null,
  saved_by   uuid references auth.users (id) on delete set null
);
create index if not exists section_revisions_section_idx on public.section_revisions (section_id, id desc);
alter table public.section_revisions enable row level security;

drop policy if exists "admins read revisions" on public.section_revisions;
create policy "admins read revisions"
  on public.section_revisions for select
  to authenticated
  using ((select public.is_admin()));

revoke all on public.section_revisions from anon, authenticated;
grant select on public.section_revisions to authenticated;

-- Before each content change: stamp the row and keep the previous version.
create or replace function public.sections_before_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.data is distinct from old.data or new.visible is distinct from old.visible then
    insert into public.section_revisions (section_id, data, visible, saved_at, saved_by)
    values (old.id, old.data, old.visible, old.updated_at, old.updated_by);
    new.updated_at := now();
    new.updated_by := auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists sections_before_update on public.sections;
create trigger sections_before_update
  before update on public.sections
  for each row execute function public.sections_before_update();

-- ---------- media storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 52428800,  -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Files are served through the public URL; only admins can upload, replace or delete.
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media admin list" on storage.objects;
create policy "media admin list"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
