-- Secure RLS: public SELECT only, no public INSERT anywhere
-- Drop all public INSERT policies (idempotent)
drop policy if exists "public insert districts" on districts;
drop policy if exists "public insert neighborhoods" on neighborhoods;
drop policy if exists "public insert incidents" on incidents;
drop policy if exists "public insert schools" on schools;

-- Revoke INSERT from anon and authenticated roles
revoke insert on districts from anon, authenticated;
revoke insert on neighborhoods from anon, authenticated;
revoke insert on incidents from anon, authenticated;
revoke insert on schools from anon, authenticated;

-- Ensure RLS is enabled on all 4 tables
alter table districts enable row level security;
alter table neighborhoods enable row level security;
alter table incidents enable row level security;
alter table schools enable row level security;

-- Keep ONLY public SELECT policies
drop policy if exists "public read districts" on districts;
drop policy if exists "public read neighborhoods" on neighborhoods;
drop policy if exists "public read incidents" on incidents;
drop policy if exists "public read schools" on schools;
create policy "public read districts" on districts for select using (true);
create policy "public read neighborhoods" on neighborhoods for select using (true);
create policy "public read incidents" on incidents for select using (true);
create policy "public read schools" on schools for select using (true);
