create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('place','route')),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 16384),
  created_at timestamptz not null default now()
);

create index if not exists saved_items_user_created_idx
  on public.saved_items (user_id, created_at desc);

alter table public.saved_items enable row level security;

create policy "saved_items_select_own" on public.saved_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "saved_items_insert_own" on public.saved_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "saved_items_update_own" on public.saved_items
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "saved_items_delete_own" on public.saved_items
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.saved_items to authenticated;
revoke all on public.saved_items from anon;
