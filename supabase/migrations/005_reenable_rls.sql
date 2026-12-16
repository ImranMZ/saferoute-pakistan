-- Re-enable RLS with public read + insert policies
alter table districts enable row level security;
alter table neighborhoods enable row level security;
alter table incidents enable row level security;
alter table schools enable row level security;

-- Public read (recreate in case they were dropped)
drop policy if exists "public read districts" on districts;
drop policy if exists "public read neighborhoods" on neighborhoods;
drop policy if exists "public read incidents" on incidents;
drop policy if exists "public read schools" on schools;
create policy "public read districts" on districts for select using (true);
create policy "public read neighborhoods" on neighborhoods for select using (true);
create policy "public read incidents" on incidents for select using (true);
create policy "public read schools" on schools for select using (true);

-- Public insert (for data loader)
drop policy if exists "public insert districts" on districts;
drop policy if exists "public insert neighborhoods" on neighborhoods;
drop policy if exists "public insert incidents" on incidents;
drop policy if exists "public insert schools" on schools;
create policy "public insert districts" on districts for insert with check (true);
create policy "public insert neighborhoods" on neighborhoods for insert with check (true);
create policy "public insert incidents" on incidents for insert with check (true);
create policy "public insert schools" on schools for insert with check (true);
