-- AI Use-Case Tracker: Schema, Trigger und RLS-Policies
-- Im Supabase SQL Editor ausführen.

create extension if not exists pgcrypto;

-- ---------- Tabellen ----------
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  department_id uuid references public.departments(id),
  role text not null default 'employee' check (role in ('employee','manager')),
  created_at timestamptz not null default now()
);

create table public.use_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  problem text not null check (length(trim(problem)) > 0),
  ai_tool text not null check (ai_tool in ('ChatGPT','Claude','Copilot','Gemini','Other')),
  department_id uuid references public.departments(id),
  hours_saved_per_week numeric not null default 0 check (hours_saved_per_week >= 0),
  status text not null default 'Idea' check (status in ('Idea','Testing','In use','Rejected')),
  manager_comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.departments (name) values ('Sales'),('Marketing'),('Finance'),('HR'),('IT')
on conflict (name) do nothing;

-- ---------- Hilfsfunktion: ist der Nutzer Manager? ----------
create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'manager');
$$;

-- ---------- Neues Profil bei Sign-up (immer Rolle employee) ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), 'employee');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- Schutz: Rolle darf nicht selbst geändert werden ----------
-- auth.uid() ist NULL im SQL Editor / Dashboard, dort darf die Rolle gesetzt werden.
create or replace function public.guard_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    new.role := old.role;
    new.id := old.id;
  end if;
  return new;
end $$;

create trigger guard_profile_update
  before update on public.profiles for each row execute function public.guard_profile();

-- ---------- Schutz: status / manager_comment (RLS arbeitet nur pro Zeile) ----------
create or replace function public.guard_use_case()
returns trigger language plpgsql security definer set search_path = public as $$
declare mgr boolean := public.is_manager();
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then          -- Frontend-Zugriff
      new.status := 'Idea';
      new.manager_comment := null;
    end if;
    return new;
  end if;

  -- UPDATE
  new.updated_at := now();
  if auth.uid() is null then return new; end if;   -- SQL Editor

  new.id := old.id;
  new.user_id := old.user_id;
  new.created_at := old.created_at;

  if not mgr then                           -- Mitarbeiter: status/comment bleiben unverändert
    new.status := old.status;
    new.manager_comment := old.manager_comment;
  elsif old.user_id <> auth.uid() then      -- Manager bei fremden Zeilen: nur status/comment
    new.title := old.title;
    new.problem := old.problem;
    new.ai_tool := old.ai_tool;
    new.department_id := old.department_id;
    new.hours_saved_per_week := old.hours_saved_per_week;
  end if;
  return new;
end $$;

create trigger guard_use_case_insert before insert on public.use_cases
  for each row execute function public.guard_use_case();
create trigger guard_use_case_update before update on public.use_cases
  for each row execute function public.guard_use_case();

-- ---------- Row Level Security ----------
alter table public.departments enable row level security;
alter table public.profiles    enable row level security;
alter table public.use_cases   enable row level security;

create policy "departments_select" on public.departments
  for select to authenticated using (true);

create policy "profiles_select" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_manager());

create policy "use_cases_select" on public.use_cases
  for select to authenticated using (user_id = auth.uid() or public.is_manager());

create policy "use_cases_insert" on public.use_cases
  for insert to authenticated with check (user_id = auth.uid());

create policy "use_cases_update" on public.use_cases
  for update to authenticated
  using (user_id = auth.uid() or public.is_manager())
  with check (user_id = auth.uid() or public.is_manager());

create policy "use_cases_delete" on public.use_cases
  for delete to authenticated using (user_id = auth.uid());
-- Keine insert/update/delete-Policy auf profiles: Nutzer können ihr Profil/ihre Rolle nicht ändern.
c:\Users\blago\Desktop\ai-use-case-tracker\.env
