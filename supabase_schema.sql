-- ============================================================================
-- MGC CRM — Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================================

-- Enable pgcrypto for UUID generation
create extension if not exists "pgcrypto";

-- ── PROFILES (extends Supabase auth.users) ──────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  email       text not null unique,
  role        text not null default 'field' check (role in ('admin', 'field')),
  created_at  timestamptz not null default now()
);
-- Auto-create a profile row when someone signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'field')
  );
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── PROPERTIES ────────────────────────────────────────────────────────────────
create table public.properties (
  id            text primary key default 'prop_' || encode(gen_random_bytes(6), 'hex'),
  created_by    uuid not null references public.profiles(id),
  assignee_id   text not null default 'common', -- user uuid or 'common'
  market        text not null,
  address       text,
  lat           numeric,
  lng           numeric,
  landlord      text not null,
  phone         text,
  phone2        text,
  email         text,
  carpet        numeric,
  frontage      numeric,
  floor         text,
  ceiling       numeric,
  rent          numeric,
  power         numeric,
  water         boolean default true,
  tax_ok        boolean default false,
  map_approved  boolean default false,
  fire_noc      boolean default false,
  clu           text default 'Pending',
  images        text[] default '{}',
  notes         text,
  logs          jsonb default '[]',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  updated_by    uuid references public.profiles(id)
);
-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger properties_updated_at before update on public.properties
  for each row execute procedure public.set_updated_at();

-- ── BRANDS ────────────────────────────────────────────────────────────────────
create table public.brands (
  id            text primary key default 'brand_' || encode(gen_random_bytes(6), 'hex'),
  created_by    uuid not null references public.profiles(id),
  assignee_id   text not null default 'common',
  name          text not null,
  sector        text,
  kdm           text,
  kdm_phone     text,
  linkedin      text,
  email         text,
  markets       text,
  area_min      numeric,
  area_max      numeric,
  frontage_min  numeric,
  budget        numeric,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  updated_by    uuid references public.profiles(id)
);
create trigger brands_updated_at before update on public.brands
  for each row execute procedure public.set_updated_at();

-- ── DEALS ─────────────────────────────────────────────────────────────────────
create table public.deals (
  id              text primary key default 'deal_' || encode(gen_random_bytes(6), 'hex'),
  created_by      uuid not null references public.profiles(id),
  assignee_id     text not null default 'common',
  property_id     text not null references public.properties(id) on delete cascade,
  brand_id        text not null references public.brands(id) on delete cascade,
  stage           text not null default 'sourced',
  monthly_value   numeric default 0,
  commission_pct  numeric default 4,
  invoice_status  text default 'Unsent',
  handover_date   date,
  rent_free_days  integer,
  rent_start_date date,
  dead_reason     text,
  logs            jsonb default '[]',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid references public.profiles(id)
);
create trigger deals_updated_at before update on public.deals
  for each row execute procedure public.set_updated_at();

-- ── TASKS ─────────────────────────────────────────────────────────────────────
create table public.tasks (
  id          text primary key default 'task_' || encode(gen_random_bytes(6), 'hex'),
  created_by  uuid not null references public.profiles(id),
  assigned_to uuid not null references public.profiles(id),
  title       text not null,
  description text,
  link_type   text,                   -- 'deal' | 'property' | null
  link_id     text,
  due         date,
  urgency     text default 'Medium',
  status      text default 'Pending',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger tasks_updated_at before update on public.tasks
  for each row execute procedure public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Every authenticated user can read all rows (shared visibility).
-- Write operations are unrestricted for authenticated users.
-- Tighten these policies if you want stricter per-user control.
-- ============================================================================

alter table public.profiles   enable row level security;
alter table public.properties enable row level security;
alter table public.brands     enable row level security;
alter table public.deals      enable row level security;
alter table public.tasks      enable row level security;

-- Profiles: anyone can read; users can update their own row
create policy "profiles_read"   on public.profiles for select using (auth.uid() is not null);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Properties / Brands / Deals / Tasks: full shared access for all logged-in users
create policy "props_read"   on public.properties for select using (auth.uid() is not null);
create policy "props_insert" on public.properties for insert with check (auth.uid() is not null);
create policy "props_update" on public.properties for update using (auth.uid() is not null);
create policy "props_delete" on public.properties for delete using (auth.uid() is not null);

create policy "brands_read"   on public.brands for select using (auth.uid() is not null);
create policy "brands_insert" on public.brands for insert with check (auth.uid() is not null);
create policy "brands_update" on public.brands for update using (auth.uid() is not null);
create policy "brands_delete" on public.brands for delete using (auth.uid() is not null);

create policy "deals_read"   on public.deals for select using (auth.uid() is not null);
create policy "deals_insert" on public.deals for insert with check (auth.uid() is not null);
create policy "deals_update" on public.deals for update using (auth.uid() is not null);
create policy "deals_delete" on public.deals for delete using (auth.uid() is not null);

create policy "tasks_read"   on public.tasks for select using (auth.uid() is not null);
create policy "tasks_insert" on public.tasks for insert with check (auth.uid() is not null);
create policy "tasks_update" on public.tasks for update using (auth.uid() is not null);
create policy "tasks_delete" on public.tasks for delete using (auth.uid() is not null);

-- ============================================================================
-- REALTIME
-- Enable realtime broadcast for all CRM tables so every client auto-refreshes.
-- ============================================================================
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime for table
    public.profiles,
    public.properties,
    public.brands,
    public.deals,
    public.tasks;
commit;

-- ============================================================================
-- SUPABASE REALTIME SUBSCRIPTION EXAMPLE (add to your app's useEffect)
-- ============================================================================
-- const channel = supabase.channel('crm')
--   .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, payload => refetch())
--   .on('postgres_changes', { event: '*', schema: 'public', table: 'brands' },     payload => refetch())
--   .on('postgres_changes', { event: '*', schema: 'public', table: 'deals' },      payload => refetch())
--   .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' },      payload => refetch())
--   .subscribe();
-- return () => channel.unsubscribe();
