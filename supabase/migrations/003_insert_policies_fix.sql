-- Grant INSERT to anon role (needed for loader with publishable key)
grant insert on districts to anon;
grant insert on neighborhoods to anon;
grant insert on incidents to anon;
grant insert on schools to anon;

-- Fix INSERT policies: WITH CHECK only (USING not allowed for INSERT)
drop policy if exists "public insert districts" on districts;
drop policy if exists "public insert neighborhoods" on neighborhoods;
drop policy if exists "public insert incidents" on incidents;
drop policy if exists "public insert schools" on schools;
create policy "public insert districts" on districts for insert with check (true);
create policy "public insert neighborhoods" on neighborhoods for insert with check (true);
create policy "public insert incidents" on incidents for insert with check (true);
create policy "public insert schools" on schools for insert with check (true);
