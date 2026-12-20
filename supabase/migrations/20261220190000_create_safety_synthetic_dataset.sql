-- SafePath synthetic safety dataset. All rows are generated product-development content.
-- Coordinates are illustrative city-context points, never actual hazard locations.
begin;

create table if not exists public.safety_synthetic_records (
  id text primary key,
  dataset_version text not null default 'safety-punjab-1.0.0',
  synthetic boolean not null default true check (synthetic is true),
  record_origin text not null default 'synthetic_generator' check (record_origin = 'synthetic_generator'),
  publication_status text not null default 'synthetic_only' check (publication_status = 'synthetic_only'),
  verification_status text not null default 'not_applicable_synthetic' check (verification_status = 'not_applicable_synthetic'),
  category text not null check (category in ('road_hazard','street_lighting','flooding','blocked_route','open_drain','exposed_wiring','construction','accessibility','environmental','public_disturbance')),
  title text not null,
  description text not null check (char_length(description) between 10 and 800),
  severity text not null check (severity in ('low','medium','high')),
  city_code text not null check (city_code in ('FSD','LHR','RWP','MUX','GUJ','SKT','BWP','SGD')),
  city_label text not null,
  fictional_zone text not null,
  latitude double precision not null check (latitude between 27 and 35),
  longitude double precision not null check (longitude between 69 and 76),
  sample_date date not null,
  time_window text not null check (time_window in ('morning','day','evening','night')),
  source_label text not null default 'Synthetic generator',
  disclaimer text not null default 'SYNTHETIC DATA — NOT A REAL HAZARD, REPORT, OR INCIDENT LOCATION'
    check (disclaimer = 'SYNTHETIC DATA — NOT A REAL HAZARD, REPORT, OR INCIDENT LOCATION'),
  created_at timestamptz not null default now()
);

create index if not exists safety_synthetic_records_city_idx on public.safety_synthetic_records(city_code);
create index if not exists safety_synthetic_records_category_idx on public.safety_synthetic_records(category);
create index if not exists safety_synthetic_records_geo_idx on public.safety_synthetic_records(latitude, longitude);
create index if not exists safety_synthetic_records_date_idx on public.safety_synthetic_records(sample_date desc);
alter table public.safety_synthetic_records enable row level security;
drop policy if exists safety_synthetic_records_read on public.safety_synthetic_records;
create policy safety_synthetic_records_read on public.safety_synthetic_records for select to anon, authenticated
  using (synthetic = true and publication_status = 'synthetic_only');
revoke all on public.safety_synthetic_records from anon, authenticated;
grant select on public.safety_synthetic_records to anon, authenticated;
grant all on public.safety_synthetic_records to service_role;

with cities(city_code,city_label,center_lat,center_lng,city_seed) as (
  values ('FSD','Faisalabad',31.4181,73.0748,1),('LHR','Lahore',31.5204,74.3587,2),
  ('RWP','Rawalpindi',33.5651,73.0169,3),('MUX','Multan',30.1575,71.5249,4),
  ('GUJ','Gujranwala',32.1877,74.1945,5),('SKT','Sialkot',32.4945,74.5229,6),
  ('BWP','Bahawalpur',29.3956,71.6836,7),('SGD','Sargodha',32.0836,72.6711,8)
),
categories(category,title,description,category_seed) as (
  values
  ('road_hazard','Road surface hazard','Synthetic scenario: a damaged road surface is represented as a potential travel obstruction.',1),
  ('street_lighting','Streetlight outage','Synthetic scenario: a streetlight is represented as not operating during an evening or night window.',2),
  ('flooding','Localised water accumulation','Synthetic scenario: standing water is represented as a possible route disruption after rainfall.',3),
  ('blocked_route','Blocked road or passage','Synthetic scenario: a route segment is represented as temporarily obstructed.',4),
  ('open_drain','Uncovered drain','Synthetic scenario: an uncovered drain is represented as a pedestrian infrastructure hazard.',5),
  ('exposed_wiring','Exposed electrical wiring','Synthetic scenario: exposed wiring is represented as an infrastructure hazard.',6),
  ('construction','Road or footpath works','Synthetic scenario: construction activity is represented as a possible access constraint.',7),
  ('accessibility','Footpath accessibility issue','Synthetic scenario: a blocked or uneven footpath is represented for accessibility filtering.',8),
  ('environmental','Smoke or fallen debris','Synthetic scenario: smoke or fallen debris is represented as an environmental observation.',9),
  ('public_disturbance','Public disturbance report','Synthetic scenario: a non-specific public disturbance is represented for moderation workflow development.',10)
),
generated as (
  select c.*,k.category,k.title,k.description,k.category_seed,n.sample_no,
    row_number() over(order by c.city_seed,k.category_seed,n.sample_no) as seq,
    c.center_lat + sin(c.city_seed*1.71+k.category_seed*2.13+n.sample_no*3.17)*0.022 as latitude,
    c.center_lng + cos(c.city_seed*2.19+k.category_seed*1.37+n.sample_no*2.73)*0.026 as longitude
  from cities c cross join categories k cross join generate_series(1,3) n(sample_no)
)
insert into public.safety_synthetic_records
(id,category,title,description,severity,city_code,city_label,fictional_zone,latitude,longitude,sample_date,time_window)
select 'SYN-SAFE-'||city_code||'-'||lpad(seq::text,4,'0'),category,title,
  description||' City context: '||city_label||'. Map position is generated and does not identify an actual site.',
  case when (city_seed+category_seed+sample_no)%5=0 then 'high' when (city_seed+category_seed+sample_no)%2=0 then 'medium' else 'low' end,
  city_code,city_label,'SYNTHETIC ZONE '||lpad(sample_no::text,2,'0'),latitude,longitude,
  current_date-((city_seed*category_seed*sample_no*3)%120),
  (array['morning','day','evening','night'])[((city_seed+category_seed+sample_no)%4)+1]
from generated
on conflict(id) do update set category=excluded.category,title=excluded.title,description=excluded.description,
  severity=excluded.severity,city_code=excluded.city_code,city_label=excluded.city_label,
  fictional_zone=excluded.fictional_zone,latitude=excluded.latitude,longitude=excluded.longitude,
  sample_date=excluded.sample_date,time_window=excluded.time_window;

comment on table public.safety_synthetic_records is
  'Generated product-development records only. Not real incidents, reports, hazards, observations, or risk measurements.';
commit;