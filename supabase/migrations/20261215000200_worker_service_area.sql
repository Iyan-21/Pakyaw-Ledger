-- Persist only a coarse, named zone. No latitude/longitude is accepted or stored.
create type public.worker_service_area as enum ('north', 'central', 'south');

alter table public.worker_profiles
  add column service_area public.worker_service_area;

grant usage on type public.worker_service_area to authenticated;

