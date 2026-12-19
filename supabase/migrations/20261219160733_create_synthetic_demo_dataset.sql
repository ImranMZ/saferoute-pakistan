create table if not exists public.demo_scenarios (
  id text primary key check (id ~ '^SYN-LHR-[0-9]{4}$'),
  synthetic boolean not null default true check (synthetic is true),
  evidence_tier text not null default 'synthetic_test' check (evidence_tier = 'synthetic_test'),
  publication_status text not null default 'test_only' check (publication_status = 'test_only'),
  incident_date date not null,
  date_precision text not null check (date_precision = 'synthetic_day'),
  city_label text not null,
  locality_label text not null check (locality_label like 'DEMO-ZONE-%'),
  location_precision text not null check (location_precision = 'fictional_zone'),
  coordinates jsonb null check (coordinates is null),
  category text not null check (category in ('theft','harassment','assault','robbery','road_safety','property_damage')),
  scenario text not null check (char_length(scenario) between 10 and 1000),
  source_reference text null check (source_reference is null),
  verification_status text not null default 'not_applicable_synthetic' check (verification_status = 'not_applicable_synthetic'),
  confidence numeric null check (confidence is null),
  generated_by text not null,
  generation_seed integer not null,
  disclaimer text not null default 'FICTIONAL TEST DATA — NOT A REAL INCIDENT' check (disclaimer = 'FICTIONAL TEST DATA — NOT A REAL INCIDENT'),
  dataset_version text not null default '1.0.0',
  created_at timestamptz not null default now()
);
create index if not exists demo_scenarios_category_idx on public.demo_scenarios(category);
alter table public.demo_scenarios enable row level security;
create policy "demo_scenarios_read_only" on public.demo_scenarios for select to anon, authenticated using (true);
revoke all on public.demo_scenarios from anon, authenticated;
grant select on public.demo_scenarios to anon, authenticated;
grant all on public.demo_scenarios to service_role;
