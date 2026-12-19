create table if not exists public.punjab_demo_scenarios (
  id text primary key check (id ~ '^SYN-PB-[A-Z]{3}-[0-9]{3}$'),
  synthetic boolean not null default true check (synthetic is true),
  evidence_tier text not null default 'synthetic_test' check (evidence_tier = 'synthetic_test'),
  publication_status text not null default 'test_only' check (publication_status = 'test_only'),
  incident_date date not null,
  date_precision text not null default 'synthetic_day' check (date_precision = 'synthetic_day'),
  city_code text not null check (city_code ~ '^[A-Z]{3}$'),
  city_label text not null,
  district_label text not null,
  locality_label text not null check (locality_label like 'DEMO-AREA-%'),
  location_precision text not null default 'illustrative_city_context' check (location_precision = 'illustrative_city_context'),
  category text not null check (category in ('theft','harassment','assault','robbery','road_safety','property_damage')),
  scenario text not null check (char_length(scenario) between 10 and 1000),
  source_reference text null check (source_reference is null),
  verification_status text not null default 'not_applicable_synthetic' check (verification_status = 'not_applicable_synthetic'),
  confidence numeric null check (confidence is null),
  generated_by text not null,
  generation_seed integer not null,
  disclaimer text not null default 'SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT' check (disclaimer = 'SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT'),
  dataset_version text not null default '1.0.0',
  created_at timestamptz not null default now()
);
create index if not exists punjab_demo_scenarios_city_idx on public.punjab_demo_scenarios(city_code);
create index if not exists punjab_demo_scenarios_category_idx on public.punjab_demo_scenarios(category);
create table if not exists public.punjab_demo_map_points (
  scenario_id text primary key references public.punjab_demo_scenarios(id) on delete cascade,
  latitude double precision not null check (latitude between 27.0 and 34.5),
  longitude double precision not null check (longitude between 69.0 and 76.0),
  demo_area text not null check (demo_area like 'DEMO-AREA-%'),
  time_window text not null check (time_window in ('morning','day','evening','night')),
  synthetic boolean not null default true check (synthetic is true),
  disclaimer text not null default 'SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION' check (disclaimer = 'SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION'),
  created_at timestamptz not null default now()
);
create index if not exists punjab_demo_map_points_geo_idx on public.punjab_demo_map_points(latitude, longitude);
alter table public.punjab_demo_scenarios enable row level security;
alter table public.punjab_demo_map_points enable row level security;
drop policy if exists punjab_demo_scenarios_read_only on public.punjab_demo_scenarios;
create policy punjab_demo_scenarios_read_only on public.punjab_demo_scenarios for select to anon, authenticated using (true);
drop policy if exists punjab_demo_map_points_read_only on public.punjab_demo_map_points;
create policy punjab_demo_map_points_read_only on public.punjab_demo_map_points for select to anon, authenticated using (true);
revoke all on public.punjab_demo_scenarios from anon, authenticated;
revoke all on public.punjab_demo_map_points from anon, authenticated;
grant select on public.punjab_demo_scenarios to anon, authenticated;
grant select on public.punjab_demo_map_points to anon, authenticated;
grant all on public.punjab_demo_scenarios to service_role;
grant all on public.punjab_demo_map_points to service_role;
