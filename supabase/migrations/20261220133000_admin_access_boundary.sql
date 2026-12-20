-- SafePath Admin Console Phase 7: establish a distinct administrator authorization boundary.
-- This is additive and read-only: it does not grant, revoke, or change any user's role.
-- Existing moderator workflows continue to use private.is_moderator().

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from private.user_roles
      where user_id = (select auth.uid())
        and role = 'admin'
    );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create or replace function public.has_admin_access()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select auth.uid() is not null and private.is_admin();
$$;

revoke all on function public.has_admin_access() from public, anon;
grant execute on function public.has_admin_access() to authenticated;

comment on function public.has_admin_access() is
  'Returns whether the authenticated user has the existing admin role. Does not grant access to any administrative action by itself.';
