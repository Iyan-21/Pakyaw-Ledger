-- Phase 5: multi-trade editing, arrival confirmation, confirmed-job ratings,
-- favorites, reports, server-blurred zone map coordinates, and worker stats.

alter table public.worker_profiles
  add column if not exists extra_trades text[] not null default '{}'
  check (coalesce(array_length(extra_trades, 1), 0) <= 6);

-- Arrival confirmation timestamps on accepted service requests.
alter table public.service_requests
  add column if not exists worker_arrived_at timestamptz,
  add column if not exists homeowner_arrival_confirmed_at timestamptz;

create or replace function public.mark_worker_arrived(p_service_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.service_requests r
    set worker_arrived_at = coalesce(r.worker_arrived_at, now())
    where r.id = p_service_request_id
      and r.worker_id = auth.uid()
      and r.status = 'accepted';

  if not found then
    raise exception 'Only the assigned worker can mark arrival on an accepted request';
  end if;
end;
$$;

create or replace function public.confirm_worker_arrival(p_service_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.service_requests r
    set homeowner_arrival_confirmed_at = coalesce(r.homeowner_arrival_confirmed_at, now())
    where r.id = p_service_request_id
      and r.homeowner_id = auth.uid()
      and r.status = 'accepted'
      and r.worker_arrived_at is not null;

  if not found then
    raise exception 'Only the requesting homeowner can confirm worker arrival';
  end if;
end;
$$;

revoke all on function public.mark_worker_arrived(uuid) from public, anon;
revoke all on function public.confirm_worker_arrival(uuid) from public, anon;
grant execute on function public.mark_worker_arrived(uuid) to authenticated;
grant execute on function public.confirm_worker_arrival(uuid) to authenticated;

-- Ratings & neighbor endorsements are allowed ONLY after a photo-confirmed job.
create table public.job_reviews (
  service_request_id uuid primary key references public.service_job_proofs (service_request_id) on delete cascade,
  homeowner_id uuid not null references public.profiles (id) on delete cascade,
  worker_id uuid not null references public.worker_profiles (user_id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (length(comment) <= 400),
  endorsed boolean not null default false,
  created_at timestamptz not null default now()
);

create index job_reviews_worker_created_idx
  on public.job_reviews (worker_id, created_at desc);

alter table public.job_reviews enable row level security;
revoke all on public.job_reviews from anon, public, authenticated;
grant select on public.job_reviews to authenticated;

create policy "Authenticated users read job reviews"
  on public.job_reviews for select to authenticated
  using (true);

create or replace function public.submit_job_review(
  p_service_request_id uuid,
  p_rating smallint,
  p_comment text default '',
  p_endorsed boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_homeowner_id uuid;
  v_worker_id uuid;
  v_proof_status text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5';
  end if;

  select p.homeowner_id, p.worker_id, p.status
    into v_homeowner_id, v_worker_id, v_proof_status
    from public.service_job_proofs p
    where p.service_request_id = p_service_request_id;

  if not found or v_homeowner_id <> auth.uid() then
    raise exception 'Only the requesting homeowner can review this job';
  end if;

  if v_proof_status <> 'confirmed' then
    raise exception 'Confirm the completed job proof before leaving a rating';
  end if;

  if exists (
    select 1 from public.job_reviews j
    where j.service_request_id = p_service_request_id
  ) then
    raise exception 'You have already rated this confirmed job';
  end if;

  insert into public.job_reviews (
    service_request_id, homeowner_id, worker_id, rating, comment, endorsed
  ) values (
    p_service_request_id,
    v_homeowner_id,
    v_worker_id,
    p_rating,
    left(trim(coalesce(p_comment, '')), 400),
    coalesce(p_endorsed, false)
  );

  return p_service_request_id;
end;
$$;

revoke all on function public.submit_job_review(uuid, smallint, text, boolean) from public, anon;
grant execute on function public.submit_job_review(uuid, smallint, text, boolean) to authenticated;

-- Homeowner favorites ("Gi-save nga trabahador").
create table public.worker_favorites (
  homeowner_id uuid not null references public.profiles (id) on delete cascade,
  worker_id uuid not null references public.worker_profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (homeowner_id, worker_id),
  constraint favorite_distinct_accounts check (homeowner_id <> worker_id)
);

alter table public.worker_favorites enable row level security;
revoke all on public.worker_favorites from anon, public, authenticated;
grant select, insert, delete on public.worker_favorites to authenticated;

create policy "Homeowners manage own favorites"
  on public.worker_favorites for all to authenticated
  using ((select auth.uid()) = homeowner_id)
  with check (
    (select auth.uid()) = homeowner_id
    and exists (
      select 1 from public.profiles p
      where p.id = homeowner_id and p.role = 'homeowner'
    )
  );

-- Trust & Safety: user/request reports.
create table public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_user_id uuid not null references public.profiles (id) on delete cascade,
  service_request_id uuid references public.service_requests (id) on delete set null,
  reason text not null check (length(trim(reason)) between 5 and 400),
  created_at timestamptz not null default now(),
  constraint report_distinct_accounts check (reporter_id <> reported_user_id)
);

alter table public.user_reports enable row level security;
revoke all on public.user_reports from anon, public, authenticated;
grant select, insert on public.user_reports to authenticated;

create policy "Users read own submitted reports"
  on public.user_reports for select to authenticated
  using ((select auth.uid()) = reporter_id);

create policy "Users submit reports against other accounts"
  on public.user_reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id and reporter_id <> reported_user_id);

-- Public worker trust summary + server-side blurred zone coordinates (~150-350m spread).
-- Raw worker coordinates are never stored or returned.
create or replace function public.list_public_worker_summaries()
returns table (
  user_id uuid,
  completed_jobs_count bigint,
  avg_rating numeric,
  review_count bigint,
  endorsement_count bigint,
  blurred_latitude double precision,
  blurred_longitude double precision
)
language sql
security definer
set search_path = ''
as $$
  select
    w.user_id,
    coalesce((
      select count(*) from public.service_job_proofs p
      where p.worker_id = w.user_id and p.status = 'confirmed'
    ), 0) as completed_jobs_count,
    (
      select round(avg(r.rating)::numeric, 1) from public.job_reviews r
      where r.worker_id = w.user_id
    ) as avg_rating,
    coalesce((
      select count(*) from public.job_reviews r
      where r.worker_id = w.user_id
    ), 0) as review_count,
    coalesce((
      select count(*) from public.job_reviews r
      where r.worker_id = w.user_id and r.endorsed = true
    ), 0) as endorsement_count,
    (case w.service_area
      when 'north' then 10.36
      when 'south' then 10.27
      else 10.3157
    end) + (((('x' || substr(md5(w.user_id::text || 'lat'), 1, 6))::bit(24)::int % 500) - 250) * 0.000014) as blurred_latitude,
    (case w.service_area
      when 'north' then 123.90
      when 'south' then 123.87
      else 123.8854
    end) + (((('x' || substr(md5(w.user_id::text || 'lng'), 1, 6))::bit(24)::int % 500) - 250) * 0.000014) as blurred_longitude
  from public.worker_profiles w
  where w.availability in ('available', 'busy');
$$;

revoke all on function public.list_public_worker_summaries() from public, anon;
grant execute on function public.list_public_worker_summaries() to authenticated;

-- Private worker stats (completed jobs + estimated pakyaw earnings).
create or replace function public.get_my_worker_stats()
returns table (
  completed_jobs_count bigint,
  total_quoted_earnings bigint,
  avg_rating numeric,
  review_count bigint,
  endorsement_count bigint
)
language sql
security definer
set search_path = ''
as $$
  select
    coalesce((
      select count(*) from public.service_job_proofs p
      where p.worker_id = auth.uid() and p.status = 'confirmed'
    ), 0) as completed_jobs_count,
    coalesce((
      select sum(coalesce(sr.quoted_price, 0))
      from public.service_job_proofs p
      join public.service_requests sr on sr.id = p.service_request_id
      where p.worker_id = auth.uid() and p.status = 'confirmed'
    ), 0) as total_quoted_earnings,
    (
      select round(avg(r.rating)::numeric, 1) from public.job_reviews r
      where r.worker_id = auth.uid()
    ) as avg_rating,
    coalesce((
      select count(*) from public.job_reviews r
      where r.worker_id = auth.uid()
    ), 0) as review_count,
    coalesce((
      select count(*) from public.job_reviews r
      where r.worker_id = auth.uid() and r.endorsed = true
    ), 0) as endorsement_count;
$$;

revoke all on function public.get_my_worker_stats() from public, anon;
grant execute on function public.get_my_worker_stats() to authenticated;
