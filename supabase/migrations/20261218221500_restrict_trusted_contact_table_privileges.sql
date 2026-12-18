revoke all on table public.trusted_contacts from anon, authenticated;
grant select, insert, update, delete on table public.trusted_contacts to authenticated;
