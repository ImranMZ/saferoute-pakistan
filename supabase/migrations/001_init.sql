-- SafeRoute Pakistan — Supabase schema (001_init) — synthetic v2
-- Public read-only, no auth v1

create table districts (
  district_id text primary key,
  city text not null,
  district_name text not null,
  province text not null,
  archetype text,
  population_modelled int,
  base_crime_rate_per100k numeric,
  center_lat numeric(10,7),
  center_lng numeric(10,7),
  radius_km numeric,
  lighting_mean numeric,
  police_density text,
  crime_totals_synthetic_json jsonb default '{}',
  data_source text default 'synthetic'
);

create table neighborhoods (
  neighborhood_id text primary key,
  city text not null,
  district_id text references districts(district_id),
  neighbourhood_name text,
  centroid_lat numeric(10,7),
  centroid_lng numeric(10,7),
  distance_from_centre_km numeric(5,2),
  population_est int,
  safety_index numeric(4,1) check (safety_index >= 0 and safety_index <= 100),
  risk_band text,
  is_hotspot boolean,
  is_safe_zone boolean,
  category_breakdown_json jsonb default '{}',
  time_profile_json jsonb default '{}',
  lighting_score numeric(3,1) check (lighting_score >= 0 and lighting_score <= 100),
  population_density numeric(4,3),
  road_density numeric(4,3),
  commercial_density numeric(4,3),
  police_proximity numeric(4,3),
  cell_weight numeric(6,4),
  data_source text default 'synthetic'
);

create table incidents (
  incident_id text primary key,
  neighborhood_id text references neighborhoods(neighborhood_id),
  city text not null,
  source text default 'synthetic',
  source_url text,
  category text,
  severity int check (severity between 1 and 5),
  lat numeric(10,7) not null,
  lng numeric(10,7) not null,
  occurred_at timestamptz,
  verified boolean default false,
  title text,
  data_source text default 'synthetic'
);

create table schools (
  school_id text primary key,
  name text not null,
  level text,
  lat numeric(10,7) not null,
  lng numeric(10,7) not null,
  district_id text references districts(district_id),
  nearest_neighborhood_id text references neighborhoods(neighborhood_id),
  city text not null,
  data_source text default 'synthetic'
);

-- RLS: public SELECT only
alter table districts enable row level security;
alter table neighborhoods enable row level security;
alter table incidents enable row level security;
alter table schools enable row level security;

create policy "public read districts" on districts for select using (true);
create policy "public read neighborhoods" on neighborhoods for select using (true);
create policy "public read incidents" on incidents for select using (true);
create policy "public read schools" on schools for select using (true);
