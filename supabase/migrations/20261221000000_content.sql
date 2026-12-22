-- ULB Agence : réalisations, médias et produits.
-- Supabase ne stocke que les textes et les liens ; les fichiers restent sur
-- Google Drive / TeraBox (ou ailleurs plus tard, voir la colonne "provider").
-- À exécuter une seule fois dans Supabase > SQL Editor.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  description text not null default '',
  category text not null default '',
  client_name text not null default '',
  project_url text check (project_url ~ '^https?://'),
  featured boolean not null default false,
  published boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  kind text not null check (kind in ('image', 'video')),
  provider text not null check (provider in ('drive', 'terabox', 'youtube', 'url')),
  url text not null check (url ~ '^https://'),
  thumb_url text check (thumb_url ~ '^https://'),
  caption text not null default '',
  position integer not null default 0
);
create index project_media_project_idx on public.project_media (project_id, position);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  description text not null default '',
  category text not null default '',
  owner text not null default 'ulb' check (owner in ('ulb', 'client')),
  client_name text not null default '',
  price text not null default '',
  product_url text check (product_url ~ '^https?://'),
  cover_url text check (cover_url ~ '^https://'),
  featured boolean not null default false,
  published boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- Être connecté ne suffit pas : il faut figurer dans la table admins.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.admins enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.products enable row level security;

-- Aucune policy sur admins : la table ne se modifie que depuis le dashboard.
revoke all on public.admins from anon, authenticated;

grant select on public.projects, public.project_media, public.products to anon, authenticated;
grant insert, update, delete on public.projects, public.project_media, public.products to authenticated;

create policy "lecture publique" on public.projects for select
  using (published or public.is_admin());
create policy "gestion admin" on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "lecture publique" on public.project_media for select
  using (exists (select 1 from public.projects p where p.id = project_id and p.published) or public.is_admin());
create policy "gestion admin" on public.project_media for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "lecture publique" on public.products for select
  using (published or public.is_admin());
create policy "gestion admin" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
