-- Foreground session control only. This table intentionally stores no location.
create table public.worker_live_sessions (
  user_id uuid primary key references public.worker_profiles (user_id) on delete cascade,
  expires_at timestamptz not null check (expires_at > created_at),
  created_at timestamptz not null default now()
);

alter table public.worker_live_sessions enable row level security;
revoke all on public.worker_live_sessions from anon, authenticated, public;

-- Workers may start only a short session after opting in and while not Off.
create or replace function public.start_worker_live_session(p_duration_minutes integer default 15)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_expires_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_duration_minutes is null or p_duration_minutes < 1 or p_duration_minutes > 30 then
    raise exception 'Session duration must be between 1 and 30 minutes';
  end if;

  if not exists (
    select 1 from public.worker_profiles w
    join public.profiles p on p.id = w.user_id
    join public.worker_location_settings s on s.user_id = w.user_id
    where w.user_id = v_user_id
      and p.role = 'worker'
      and w.availability <> 'off'
      and s.mode = 'live_opt_in'
      and s.consented_at is not null
  ) then
    raise exception 'Worker must opt in and be Available or Busy before starting a session';
  end if;

  delete from public.worker_live_sessions where expires_at <= now();

  v_expires_at := now() + make_interval(mins => p_duration_minutes);
  insert into public.worker_live_sessions (user_id, expires_at)
  values (v_user_id, v_expires_at)
  on conflict (user_id) do update set expires_at = excluded.expires_at, created_at = now();

  return v_expires_at;
end;
$$;

create or replace function public.stop_worker_live_session()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  delete from public.worker_live_sessions where user_id = auth.uid();
end;
$$;

-- Enforce the Off stop in the database even if a client forgets to call stop.
create or replace function public.clear_live_session_when_worker_off()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.availability = 'off' then
    delete from public.worker_live_sessions where user_id = new.user_id;
  end if;
  return new;
end;
$$;

create trigger worker_off_clears_live_session
after update of availability on public.worker_profiles
for each row execute function public.clear_live_session_when_worker_off();

revoke all on function public.start_worker_live_session(integer) from public, anon;
revoke all on function public.stop_worker_live_session() from public, anon;
revoke all on function public.clear_live_session_when_worker_off() from public, anon, authenticated;
grant execute on function public.start_worker_live_session(integer) to authenticated;
grant execute on function public.stop_worker_live_session() to authenticated;

