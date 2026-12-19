revoke all on table public.saved_items from anon, authenticated;
grant select, insert, update, delete on table public.saved_items to authenticated;
