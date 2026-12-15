-- Phase 2 foundation: account profiles, worker listings, availability,
-- and private location preferences. No coordinates are stored in this phase.

create type public.account_role as enum ('homeowner', 'worker');
create type public.worker_availability as enum ('available', 'busy', 'off');
create type public.location_mode as enum ('fixed_area', 'live_opt_in');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.account_role not null,
  display_name text not null check (length(trim(display_name)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.worker_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 80),
  trade text not null check (length(trim(trade)) between 1 and 80),
  skills text not null default '' check (length(skills) <= 500),
  price_range text not null default '' check (length(price_range) <= 120),
  introduction text not null default '' check (length(introduction) <= 1000),
  availability public.worker_availability not null default 'off',
  updated_at timestamptz not null default now()
);

-- This table contains a worker's private preference only, never coordinates.
create table public.worker_location_settings (
  user_id uuid primary key references public.worker_profiles (user_id) on delete cascade,
  mode public.location_mode not null default 'fixed_area',
  consented_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint live_mode_requires_consent check (mode <> 'live_opt_in' or consented_at is not null)
);

alter table public.profiles enable row level security;
alter table public.worker_profiles enable row level security;
alter table public.worker_location_settings enable row level security;

-- Users can read and update only their own account profile.
create policy "Users read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users create own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- A worker may manage their own listing. Homeowners can only read workers
-- who are taking requests; Off listings are hidden.
create policy "Workers read own listing"
  on public.worker_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Workers create own listing"
  on public.worker_profiles for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.profiles p where p.id = user_id and p.role = 'worker')
  );

create policy "Workers update own listing"
  on public.worker_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Homeowners read active worker listings"
  on public.worker_profiles for select to authenticated
  using (availability in ('available', 'busy'));

-- Location preferences are strictly private to the owning worker.
create policy "Workers read own location settings"
  on public.worker_location_settings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Workers create own location settings"
  on public.worker_location_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Workers update own location settings"
  on public.worker_location_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The app uses Supabase's Data API. Grant only the operations the client needs;
-- RLS above still limits which rows are accessible.
grant usage on schema public to authenticated;
grant usage on type public.account_role, public.worker_availability, public.location_mode to authenticated;
revoke all on public.profiles, public.worker_profiles, public.worker_location_settings from anon, public;
grant select, insert on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, insert, update on public.worker_profiles to authenticated;
grant select, insert, update on public.worker_location_settings to authenticated;

