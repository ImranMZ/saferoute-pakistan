create or replace function private.record_community_report_conflict(p_report_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_moderator() then raise insufficient_privilege using message = 'Moderator access is required'; end if;
  if p_reason is null or char_length(trim(p_reason)) < 20 or char_length(p_reason) > 1000 then raise check_violation using message = 'Explain the conflict in at least 20 characters.'; end if;
  if not exists (select 1 from public.community_reports r where r.id = p_report_id) then raise no_data_found using message = 'Report not found'; end if;
  insert into private.community_report_conflicts(report_id, moderator_id, reason) values (p_report_id, auth.uid(), trim(p_reason)) on conflict (report_id, moderator_id) do nothing;
end;
$$;
revoke all on function private.record_community_report_conflict(uuid,text) from public, anon;
grant execute on function private.record_community_report_conflict(uuid,text) to authenticated;

create or replace function public.report_community_report_conflict(p_report_id uuid, p_reason text)
returns void language sql security invoker set search_path = ''
as $$ select private.record_community_report_conflict(p_report_id,p_reason); $$;
revoke all on function public.report_community_report_conflict(uuid,text) from public, anon;
grant execute on function public.report_community_report_conflict(uuid,text) to authenticated;

create or replace function private.apply_community_report_escalation(p_report_id uuid,p_action text,p_reason text)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_status text;
begin
  if auth.uid() is null or not private.can_review_community_report(p_report_id) then raise insufficient_privilege using message = 'An unconflicted moderator is required'; end if;
  if p_action is null or p_action not in ('escalate','acknowledge','resolve') then raise check_violation using message = 'Unsupported escalation action'; end if;
  if p_reason is null or char_length(trim(p_reason)) < 20 or char_length(p_reason) > 1000 then raise check_violation using message = 'Provide a reason of at least 20 characters.'; end if;
  select escalation_status into v_status from public.community_reports where id = p_report_id for update;
  if not found then raise no_data_found using message = 'Report not found'; end if;
  if p_action = 'escalate' then
    if v_status <> 'none' then raise check_violation using message = 'This report already has an escalation record.'; end if;
    update public.community_reports set serious_case = true, escalation_status = 'open', escalation_reason = trim(p_reason), escalated_by = auth.uid(), escalated_at = now() where id = p_report_id;
  elsif p_action = 'acknowledge' then
    if v_status <> 'open' then raise check_violation using message = 'Only open escalations can be acknowledged.'; end if;
    update public.community_reports set escalation_status = 'acknowledged' where id = p_report_id;
  else
    if v_status not in ('open','acknowledged') then raise check_violation using message = 'Only active escalations can be resolved.'; end if;
    update public.community_reports set escalation_status = 'resolved' where id = p_report_id;
  end if;
  insert into private.community_report_escalations(report_id,actor_id,action,reason) values (p_report_id,auth.uid(),case p_action when 'escalate' then 'escalated' when 'acknowledge' then 'acknowledged' else 'resolved' end,trim(p_reason));
end;
$$;
revoke all on function private.apply_community_report_escalation(uuid,text,text) from public, anon;
grant execute on function private.apply_community_report_escalation(uuid,text,text) to authenticated;
create or replace function public.set_community_report_escalation(p_report_id uuid,p_action text,p_reason text)
returns void language sql security invoker set search_path = ''
as $$ select private.apply_community_report_escalation(p_report_id,p_action,p_reason); $$;
revoke all on function public.set_community_report_escalation(uuid,text,text) from public, anon;
grant execute on function public.set_community_report_escalation(uuid,text,text) to authenticated;

create or replace function private.record_community_report_evidence_access(p_evidence_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_report_id uuid;
begin
  if auth.uid() is null then raise insufficient_privilege using message = 'Sign in is required'; end if;
  select e.report_id into v_report_id from public.community_report_evidence e where e.id = p_evidence_id;
  if v_report_id is null or not private.can_review_community_report(v_report_id) then raise insufficient_privilege using message = 'Unconflicted moderator access is required'; end if;
  insert into private.community_report_evidence_access(evidence_id,report_id,moderator_id) values (p_evidence_id,v_report_id,auth.uid());
end;
$$;
revoke all on function private.record_community_report_evidence_access(uuid) from public, anon;
grant execute on function private.record_community_report_evidence_access(uuid) to authenticated;
create or replace function public.log_community_report_evidence_access(p_evidence_id uuid)
returns void language sql security invoker set search_path = ''
as $$ select private.record_community_report_evidence_access(p_evidence_id); $$;
revoke all on function public.log_community_report_evidence_access(uuid) from public, anon;
grant execute on function public.log_community_report_evidence_access(uuid) to authenticated;
