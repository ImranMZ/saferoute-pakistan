create table if not exists public.demo_map_points (
  scenario_id text primary key references public.demo_scenarios(id) on delete cascade,
  latitude double precision not null check (latitude between 31.20 and 31.75),
  longitude double precision not null check (longitude between 74.00 and 74.75),
  demo_zone text not null check (demo_zone like 'DEMO-ZONE-%'),
  time_window text not null check (time_window in ('morning','day','evening','night')),
  synthetic boolean not null default true check (synthetic is true),
  disclaimer text not null default 'SYNTHETIC DEMO MARKER — NOT A REAL INCIDENT LOCATION' check (disclaimer = 'SYNTHETIC DEMO MARKER — NOT A REAL INCIDENT LOCATION'),
  created_at timestamptz not null default now()
);
create index if not exists demo_map_points_geo_idx on public.demo_map_points(latitude, longitude);
alter table public.demo_map_points enable row level security;
create policy "demo_map_points_read_only" on public.demo_map_points for select to anon, authenticated using (true);
revoke all on public.demo_map_points from anon, authenticated;
grant select on public.demo_map_points to anon, authenticated;
grant all on public.demo_map_points to service_role;
