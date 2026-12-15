-- Private before/after proof for an accepted service request. No location data.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'service-job-proof',
  'service-job-proof',
  false,
  5242880,
  array['image/jpeg']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create table public.service_job_proofs (
  service_request_id uuid primary key references public.service_requests (id) on delete cascade,
  homeowner_id uuid not null references public.profiles (id) on delete cascade,
  worker_id uuid not null references public.worker_profiles (user_id) on delete cascade,
  before_image_path text not null,
  after_image_path text not null,
  status text not null default 'pending_confirmation'
    check (status in ('pending_confirmation', 'confirmed')),
  submitted_at timestamptz not null default now(),
  confirmed_at timestamptz,
  constraint proof_before_path_matches_request
    check (before_image_path = service_request_id::text || '/before.jpg'),
  constraint proof_after_path_matches_request
    check (after_image_path = service_request_id::text || '/after.jpg'),
  constraint proof_confirmation_timestamp
    check ((status = 'confirmed') = (confirmed_at is not null))
);

alter table public.service_job_proofs enable row level security;
revoke all on public.service_job_proofs from anon, public, authenticated;
grant select on public.service_job_proofs to authenticated;

create policy "Request participants read submitted job proof"
  on public.service_job_proofs for select to authenticated
  using ((select auth.uid()) in (homeowner_id, worker_id));

-- Uploads are limited to the assigned worker, an accepted request, and two fixed JPEG paths.
create policy "Assigned worker uploads proof for accepted request"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'service-job-proof'
    and array_length(storage.foldername(name), 1) = 1
    and split_part(name, '/', 2) in ('before.jpg', 'after.jpg')
    and exists (
      select 1 from public.service_requests r
      where r.id::text = (storage.foldername(name))[1]
        and r.worker_id = (select auth.uid())
        and r.status = 'accepted'
    )
    and not exists (
      select 1 from public.service_job_proofs p
      where p.service_request_id::text = (storage.foldername(name))[1]
    )
  );

-- The worker can read their accepted job's images. The homeowner gains read access only
-- after the worker submits both images through the guarded RPC below.
create policy "Request participants read job proof images"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'service-job-proof'
    and (
      exists (
        select 1 from public.service_requests r
        where r.id::text = (storage.foldername(name))[1]
          and r.worker_id = (select auth.uid())
          and r.status = 'accepted'
      )
      or exists (
        select 1 from public.service_job_proofs p
        where p.service_request_id::text = (storage.foldername(name))[1]
          and (select auth.uid()) in (p.homeowner_id, p.worker_id)
      )
    )
  );

-- Before submission, the worker may remove an incomplete pair and upload it again.
create policy "Assigned worker removes incomplete proof images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'service-job-proof'
    and array_length(storage.foldername(name), 1) = 1
    and split_part(name, '/', 2) in ('before.jpg', 'after.jpg')
    and exists (
      select 1 from public.service_requests r
      where r.id::text = (storage.foldername(name))[1]
        and r.worker_id = (select auth.uid())
        and r.status = 'accepted'
    )
    and not exists (
      select 1 from public.service_job_proofs p
      where p.service_request_id::text = (storage.foldername(name))[1]
    )
  );

create or replace function public.submit_service_job_proof(p_service_request_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_homeowner_id uuid;
  v_worker_id uuid;
  v_status public.service_request_status;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select r.homeowner_id, r.worker_id, r.status
    into v_homeowner_id, v_worker_id, v_status
    from public.service_requests r
    where r.id = p_service_request_id
    for update;

  if not found or v_worker_id <> auth.uid() or v_status <> 'accepted' then
    raise exception 'Only the assigned worker can submit proof for an accepted request';
  end if;

  if exists (
    select 1 from public.service_job_proofs p
    where p.service_request_id = p_service_request_id
  ) then
    raise exception 'Job proof has already been submitted for this request';
  end if;

  if not exists (
    select 1 from storage.objects o
    where o.bucket_id = 'service-job-proof'
      and o.name = p_service_request_id::text || '/before.jpg'
  ) or not exists (
    select 1 from storage.objects o
    where o.bucket_id = 'service-job-proof'
      and o.name = p_service_request_id::text || '/after.jpg'
  ) then
    raise exception 'Upload both before and after photos before submitting proof';
  end if;

  insert into public.service_job_proofs (
    service_request_id, homeowner_id, worker_id, before_image_path, after_image_path
  ) values (
    p_service_request_id,
    v_homeowner_id,
    v_worker_id,
    p_service_request_id::text || '/before.jpg',
    p_service_request_id::text || '/after.jpg'
  );

  return p_service_request_id;
end;
$$;

create or replace function public.confirm_service_job_proof(p_service_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.service_job_proofs p
    set status = 'confirmed', confirmed_at = now()
    where p.service_request_id = p_service_request_id
      and p.homeowner_id = auth.uid()
      and p.status = 'pending_confirmation';

  if not found then
    raise exception 'Only the requesting homeowner can confirm submitted proof';
  end if;
end;
$$;

revoke all on function public.submit_service_job_proof(uuid) from public, anon;
revoke all on function public.confirm_service_job_proof(uuid) from public, anon;
grant execute on function public.submit_service_job_proof(uuid) to authenticated;
grant execute on function public.confirm_service_job_proof(uuid) to authenticated;

