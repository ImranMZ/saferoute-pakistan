-- Allow public INSERT for synthetic data loader (v1, no auth)
create policy "public insert districts" on districts for insert using (true) with check (true);
create policy "public insert neighborhoods" on neighborhoods for insert using (true) with check (true);
create policy "public insert incidents" on incidents for insert using (true) with check (true);
create policy "public insert schools" on schools for insert using (true) with check (true);
