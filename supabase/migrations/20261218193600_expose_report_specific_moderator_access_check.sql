create or replace function public.can_review_community_report(p_report_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select auth.uid() is not null and private.can_review_community_report(p_report_id); $$;
revoke all on function public.can_review_community_report(uuid) from public, anon;
grant execute on function public.can_review_community_report(uuid) to authenticated;
