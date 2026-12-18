drop policy if exists community_report_evidence_select_moderator on public.community_report_evidence;
create policy community_report_evidence_select_moderator
  on public.community_report_evidence for select to authenticated
  using ((select private.can_review_community_report(report_id)));

create or replace function public.log_community_report_evidence_access(p_evidence_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_report_id uuid;
begin
  if auth.uid() is null then
    raise insufficient_privilege using message = 'Sign in is required';
  end if;
  select e.report_id into v_report_id
  from public.community_report_evidence e where e.id = p_evidence_id;
  if v_report_id is null or not private.can_review_community_report(v_report_id) then
    raise insufficient_privilege using message = 'Unconflicted moderator access is required';
  end if;
  insert into private.community_report_evidence_access
    (evidence_id, report_id, moderator_id)
  values (p_evidence_id, v_report_id, auth.uid());
end;
$$;
revoke all on function public.log_community_report_evidence_access(uuid) from public, anon;
grant execute on function public.log_community_report_evidence_access(uuid) to authenticated;
