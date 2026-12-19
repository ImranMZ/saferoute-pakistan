-- Phase 6: permission-checked, cross-source moderation accountability timeline.
-- Private event reasons and evidence identifiers are intentionally not returned.
create or replace function private.get_admin_audit_events(
  p_limit integer default 250,
  p_offset integer default 0
)
returns table (
  event_id uuid,
  report_id uuid,
  actor_id uuid,
  event_type text,
  action text,
  note text,
  occurred_at timestamptz,
  checklist jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or (not private.is_moderator() and not private.has_permission('audit.read')) then
    raise insufficient_privilege using message = 'Audit access is required';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 500
     or p_offset is null or p_offset < 0 or p_offset > 100000 then
    raise check_violation using message = 'Invalid audit pagination';
  end if;

  return query
  select e.event_id, e.report_id, e.actor_id, e.event_type, e.action,
         case when private.is_moderator() then e.note else null::text end,
         e.occurred_at,
         case when private.is_moderator() then e.checklist else null::jsonb end
  from (
    select r.id as event_id, r.report_id, r.reviewer_id as actor_id,
           'status_change'::text as event_type, r.action,
           r.note, r.created_at as occurred_at, r.checklist
    from public.community_report_reviews r
    where private.has_permission('audit.read') or private.can_review_community_report(r.report_id)

    union all

    select md5(c.report_id::text || ':' || c.moderator_id::text || ':' || c.created_at::text)::uuid,
           c.report_id, c.moderator_id, 'conflict_declared'::text,
           'declared'::text, null::text, c.created_at, null::jsonb
    from private.community_report_conflicts c
    where private.has_permission('audit.read') or private.can_review_community_report(c.report_id)

    union all

    select e.id, e.report_id, e.actor_id, 'escalation'::text,
           e.action, null::text, e.created_at, null::jsonb
    from private.community_report_escalations e
    where private.has_permission('audit.read') or private.can_review_community_report(e.report_id)

    union all

    select a.id, a.report_id, a.moderator_id, 'evidence_access'::text,
           'accessed'::text, null::text, a.accessed_at, null::jsonb
    from private.community_report_evidence_access a
    where private.has_permission('audit.read') or private.can_review_community_report(a.report_id)
  ) e
  order by e.occurred_at desc
  limit p_limit offset p_offset;
end;
$$;

revoke all on function private.get_admin_audit_events(integer,integer) from public, anon, authenticated;
grant execute on function private.get_admin_audit_events(integer,integer) to authenticated;

create or replace function public.get_admin_audit_events(
  p_limit integer default 250,
  p_offset integer default 0
)
returns table (
  event_id uuid,
  report_id uuid,
  actor_id uuid,
  event_type text,
  action text,
  note text,
  occurred_at timestamptz,
  checklist jsonb
)
language sql
security invoker
set search_path = ''
as $$
  select * from private.get_admin_audit_events(p_limit, p_offset);
$$;

revoke all on function public.get_admin_audit_events(integer,integer) from public, anon;
grant execute on function public.get_admin_audit_events(integer,integer) to authenticated;

comment on function public.get_admin_audit_events(integer,integer) is
  'Returns permission-filtered moderation accountability events. Sensitive conflict/escalation reasons and evidence identifiers are excluded.';
