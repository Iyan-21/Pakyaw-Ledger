-- Homeowner service requests contain task details only: no address or location.
create type public.service_request_status as enum ('pending', 'accepted', 'declined');

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  homeowner_id uuid not null references public.profiles (id) on delete cascade,
  worker_id uuid not null references public.worker_profiles (user_id) on delete cascade,
  task_description text not null check (length(trim(task_description)) between 3 and 240),
  quantity smallint not null default 1 check (quantity between 1 and 20),
  quoted_price integer check (quoted_price is null or quoted_price between 0 and 1000000),
  status public.service_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint service_request_distinct_accounts check (homeowner_id <> worker_id)
);

create index service_requests_homeowner_created_idx
  on public.service_requests (homeowner_id, created_at desc);
create index service_requests_worker_created_idx
  on public.service_requests (worker_id, created_at desc);

comment on column public.service_requests.quoted_price is
  'Optional amount the homeowner says the worker mentioned; informational only, not a binding quote.';

alter table public.service_requests enable row level security;
revoke all on public.service_requests from anon, public;
revoke all on public.service_requests from authenticated;
grant usage on type public.service_request_status to authenticated;
grant select on public.service_requests to authenticated;
grant insert (homeowner_id, worker_id, task_description, quantity, quoted_price)
  on public.service_requests to authenticated;
grant update (status) on public.service_requests to authenticated;

create policy "Request participants read their requests"
  on public.service_requests for select to authenticated
  using ((select auth.uid()) in (homeowner_id, worker_id));

create policy "Homeowners request an available worker"
  on public.service_requests for insert to authenticated
  with check (
    (select auth.uid()) = homeowner_id
    and status = 'pending'
    and exists (
      select 1 from public.profiles p
      where p.id = homeowner_id and p.role = 'homeowner'
    )
    and exists (
      select 1 from public.worker_profiles w
      where w.user_id = worker_id and w.availability = 'available'
    )
  );

create policy "Assigned workers respond to pending requests"
  on public.service_requests for update to authenticated
  using (
    (select auth.uid()) = worker_id
    and status = 'pending'
  )
  with check (
    (select auth.uid()) = worker_id
    and status in ('accepted', 'declined')
  );

