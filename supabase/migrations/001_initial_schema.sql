-- C31 PLATFORM — INITIAL DATABASE SCHEMA
-- PostgreSQL / Supabase

create extension if not exists pgcrypto;

-- 1. UTILISATEURS
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  role text not null default 'student'
    check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

-- Rôle administrateur vérifié côté serveur
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Création automatique du profil à l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 2. PROGRAMME ORIGINAL HOLBERTON
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  source_order integer not null unique,
  name_original text not null,
  source_metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  holberton_id bigint not null unique,
  category_id uuid references public.categories(id) on delete set null,
  title_original text not null,
  source_url text,
  recovery_status text not null default 'unknown',
  source_file text,
  source_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  holberton_id bigint not null unique,
  project_holberton_id bigint not null
    references public.projects(holberton_id) on delete cascade,
  title_original text not null,
  source_url text,
  recovery_status text not null default 'metadata_only',
  html_file text,
  html_content text,
  source_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Ressources conservées indépendamment tant que leurs associations
-- avec les projets ne sont pas confirmées.
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  resource_type text,
  url_original text not null,
  source_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. CONTENUS PEDAGOGIQUES C31
create table if not exists public.learning_courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  difficulty text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  related_project_id uuid references public.projects(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.learning_courses(id) on delete cascade,
  position integer not null,
  title text not null,
  content text,
  unique(course_id, position)
);

create table if not exists public.library_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  item_type text not null,
  url text,
  difficulty text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  term text not null,
  slug text not null unique,
  definition text not null,
  category text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived'))
);

create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  url text,
  tool_type text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived'))
);

-- 4. ESPACE PERSONNEL
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id text not null,
  created_at timestamptz not null default now(),
  unique(user_id, target_type, target_id)
);

create table if not exists public.progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id text not null,
  status text not null default 'not_started',
  percentage integer not null default 0
    check (percentage between 0 and 100),
  updated_at timestamptz not null default now(),
  unique(user_id, target_type, target_id)
);

create table if not exists public.activity_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id text not null,
  visited_at timestamptz not null default now()
);

-- 5. CONTRIBUTIONS ET MODERATION
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  contribution_type text not null,
  title text not null,
  content text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contribution_reviews (
  id uuid primary key default gen_random_uuid(),
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id),
  decision text not null check (decision in ('approved', 'rejected')),
  comment text,
  created_at timestamptz not null default now()
);

-- 6. INDEX
create index if not exists idx_projects_category on public.projects(category_id);
create index if not exists idx_tasks_project on public.tasks(project_holberton_id);
create index if not exists idx_favorites_user on public.favorites(user_id);
create index if not exists idx_progress_user on public.progress(user_id);
create index if not exists idx_history_user_date on public.activity_history(user_id, visited_at desc);
create index if not exists idx_contributions_status on public.contributions(status);

-- 7. SECURITE : ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.resources enable row level security;
alter table public.learning_courses enable row level security;
alter table public.learning_sections enable row level security;
alter table public.library_items enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.tools enable row level security;
alter table public.favorites enable row level security;
alter table public.progress enable row level security;
alter table public.activity_history enable row level security;
alter table public.contributions enable row level security;
alter table public.contribution_reviews enable row level security;

-- Catalogue Holberton : lecture publique, écriture administrateur
create policy "Public read categories" on public.categories
for select using (true);
create policy "Admin manage categories" on public.categories
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Public read projects" on public.projects
for select using (true);
create policy "Admin manage projects" on public.projects
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Public read tasks" on public.tasks
for select using (true);
create policy "Admin manage tasks" on public.tasks
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Public read resources" on public.resources
for select using (true);
create policy "Admin manage resources" on public.resources
for all to authenticated using (public.is_admin())
with check (public.is_admin());

-- Profils : chaque utilisateur gère uniquement son profil
create policy "Read own profile" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "Update own profile" on public.profiles
for update to authenticated using (id = auth.uid())
with check (id = auth.uid());

-- Interdire la modification du rôle par les utilisateurs
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;

-- Contenus pédagogiques : publication publique, gestion admin
create policy "Read published courses" on public.learning_courses
for select using (status = 'published' or public.is_admin());
create policy "Admin manage courses" on public.learning_courses
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Read sections of published courses" on public.learning_sections
for select using (
  exists (
    select 1 from public.learning_courses c
    where c.id = course_id and c.status = 'published'
  ) or public.is_admin()
);
create policy "Admin manage sections" on public.learning_sections
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Read published library" on public.library_items
for select using (status = 'published' or public.is_admin());
create policy "Admin manage library" on public.library_items
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Read published glossary" on public.glossary_terms
for select using (status = 'published' or public.is_admin());
create policy "Admin manage glossary" on public.glossary_terms
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Read published tools" on public.tools
for select using (status = 'published' or public.is_admin());
create policy "Admin manage tools" on public.tools
for all to authenticated using (public.is_admin())
with check (public.is_admin());

-- Favoris, progression et historique : strictement personnels
create policy "Manage own favorites" on public.favorites
for all to authenticated using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Manage own progress" on public.progress
for all to authenticated using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Manage own history" on public.activity_history
for all to authenticated using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Contributions : dépôt en attente, lecture publique après validation
create policy "Read published or own contributions" on public.contributions
for select using (
  status = 'approved' or user_id = auth.uid() or public.is_admin()
);

create policy "Submit pending contribution" on public.contributions
for insert to authenticated
with check (user_id = auth.uid() and status = 'pending');

create policy "Edit own pending contribution" on public.contributions
for update to authenticated
using (user_id = auth.uid() and status = 'pending')
with check (user_id = auth.uid() and status = 'pending');

create policy "Admin moderate contributions" on public.contributions
for all to authenticated using (public.is_admin())
with check (public.is_admin());

create policy "Admin manage reviews" on public.contribution_reviews
for all to authenticated using (public.is_admin())
with check (public.is_admin());
