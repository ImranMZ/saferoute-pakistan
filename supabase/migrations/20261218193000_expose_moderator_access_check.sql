create or replace function public.has_moderator_access()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select auth.uid() is not null and private.is_moderator();
$$;

revoke all on function public.has_moderator_access() from public, anon;
grant execute on function public.has_moderator_access() to authenticated;
