alter table public.community_reports
  add column if not exists serious_case boolean not null default false,
  add column if not exists escalation_status text not null default 'none'
    check (escalation_status in ('none','open','acknowledged','resolved')),
  add column if not exists escalation_reason text,
  add column if not exists escalated_by uuid references auth.users(id),
  add column if not exists escalated_at timestamptz;

create table if not exists private.community_report_conflicts (
  report_id uuid not null references public.community_reports(id) on delete restrict,
  moderator_id uuid not null references auth.users(id) on delete restrict,
  reason text not null check (char_length(trim(reason)) between 20 and 1000),
  created_at timestamptz not null default now(),
  primary key (report_id, moderator_id)
);
create table if not exists private.community_report_escalations (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.community_reports(id) on delete restrict,
  actor_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (action in ('escalated','acknowledged','resolved')),
  reason text not null check (char_length(trim(reason)) between 20 and 1000),
  created_at timestamptz not null default now()
);
revoke all on table private.community_report_conflicts, private.community_report_escalations from public, anon, authenticated;

create or replace function private.can_review_community_report(p_report_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and private.is_moderator()
    and not exists (
      select 1 from private.community_report_conflicts c
      where c.report_id = p_report_id and c.moderator_id = auth.uid()
    );
$$;
revoke all on function private.can_review_community_report(uuid) from public, anon;
grant execute on function private.can_review_community_report(uuid) to authenticated;

create or replace function public.report_community_report_conflict(p_report_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_moderator() then
    raise insufficient_privilege using message = 'Moderator access is required';
  end if;
  if p_reason is null or char_length(trim(p_reason)) < 20 or char_length(p_reason) > 1000 then
    raise check_violation using message = 'Explain the conflict in at least 20 characters.';
  end if;
  if not exists (select 1 from public.community_reports r where r.id = p_report_id) then
    raise no_data_found using message = 'Report not found';
  end if;
  insert into private.community_report_conflicts(report_id, moderator_id, reason)
  values (p_report_id, auth.uid(), trim(p_reason))
  on conflict (report_id, moderator_id) do nothing;
end;
$$;
revoke all on function public.report_community_report_conflict(uuid,text) from public, anon;
grant execute on function public.report_community_report_conflict(uuid,text) to authenticated;

create or replace function public.set_community_report_escalation(
  p_report_id uuid, p_action text, p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  if auth.uid() is null or not private.can_review_community_report(p_report_id) then
    raise insufficient_privilege using message = 'An unconflicted moderator is required';
  end if;
  if p_action not in ('escalate','acknowledge','resolve') then
    raise check_violation using message = 'Unsupported escalation action';
  end if;
  if p_reason is null or char_length(trim(p_reason)) < 20 or char_length(p_reason) > 1000 then
    raise check_violation using message = 'Provide a reason of at least 20 characters.';
  end if;
  select escalation_status into v_status
  from public.community_reports where id = p_report_id for update;
  if not found then raise no_data_found using message = 'Report not found'; end if;
  if p_action = 'escalate' then
    if v_status <> 'none' then
      raise check_violation using message = 'This report already has an escalation record.';
    end if;
    update public.community_reports
    set serious_case = true, escalation_status = 'open',
        escalation_reason = trim(p_reason), escalated_by = auth.uid(),
        escalated_at = now()
    where id = p_report_id;
  elsif p_action = 'acknowledge' then
    if v_status <> 'open' then
      raise check_violation using message = 'Only open escalations can be acknowledged.';
    end if;
    update public.community_reports set escalation_status = 'acknowledged' where id = p_report_id;
  else
    if v_status not in ('open','acknowledged') then
      raise check_violation using message = 'Only active escalations can be resolved.';
    end if;
    update public.community_reports set escalation_status = 'resolved' where id = p_report_id;
  end if;
  insert into private.community_report_escalations(report_id, actor_id, action, reason)
  values (p_report_id, auth.uid(),
    case p_action when 'escalate' then 'escalated' when 'acknowledge' then 'acknowledged' else 'resolved' end,
    trim(p_reason));
end;
$$;
revoke all on function public.set_community_report_escalation(uuid,text,text) from public, anon;
grant execute on function public.set_community_report_escalation(uuid,text,text) to authenticated;

drop policy if exists community_report_evidence_storage_read_moderator on storage.objects;
create policy community_report_evidence_storage_read_moderator
  on storage.objects for select to authenticated
  using (
    bucket_id = 'community-report-evidence'
    and exists (
      select 1 from public.community_report_evidence e
      where e.object_path = storage.objects.name
        and (select private.can_review_community_report(e.report_id))
    )
  );

create or replace function private.set_community_report_review_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
declare c jsonb;
begin
  if new.status is distinct from old.status then
    if not private.can_review_community_report(new.id) then
      raise insufficient_privilege using message = 'An unconflicted moderator is required to review this report';
    end if;
    c := new.review_checklist;
    if new.status in ('approved', 'rejected') then
      if jsonb_typeof(c) <> 'object'
        or coalesce(c->>'first_hand_basis', '') not in ('first_hand', 'direct_witness', 'third_party', 'unknown')
        or jsonb_typeof(c->'time_checked') <> 'boolean'
        or jsonb_typeof(c->'time_verified') <> 'boolean'
        or jsonb_typeof(c->'location_checked') <> 'boolean'
        or jsonb_typeof(c->'location_verified') <> 'boolean'
        or coalesce(c->>'corroboration', '') not in ('independent', 'single_source', 'conflicting', 'none')
        or jsonb_typeof(c->'privacy_reviewed') <> 'boolean'
        or jsonb_typeof(c->'evidence_reviewed') <> 'boolean'
        or char_length(trim(coalesce(c->>'rationale', ''))) < 20
        or char_length(coalesce(c->>'rationale', '')) > 2000
      then
        raise check_violation using message = 'Complete the verification checklist and provide a rationale of at least 20 characters before a final decision.';
      end if;
      if coalesce((c->>'time_checked')::boolean, false) is not true
        or coalesce((c->>'location_checked')::boolean, false) is not true
        or coalesce((c->>'privacy_reviewed')::boolean, false) is not true
        or coalesce((c->>'evidence_reviewed')::boolean, false) is not true
      then
        raise check_violation using message = 'Time, location, privacy, and evidence reviews must be completed before a final decision.';
      end if;
    end if;
    if new.status = 'approved' and (
      coalesce((c->>'time_verified')::boolean, false) is not true
      or coalesce((c->>'location_verified')::boolean, false) is not true
      or coalesce(c->>'corroboration', '') <> 'independent'
      or coalesce(c->>'first_hand_basis', '') = 'unknown'
    ) then
      raise check_violation using message = 'Approval requires verified time and location, a known source basis, and independent corroboration.';
    end if;
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
    if new.status = 'approved' and new.expires_at is null then
      new.expires_at := now() + interval '30 days';
    end if;
  elsif new.review_note is distinct from old.review_note
     or new.expires_at is distinct from old.expires_at
     or new.review_checklist is distinct from old.review_checklist then
    raise exception 'Review details can only change with a status transition';
  end if;
  return new;
end;
$$;
revoke all on function private.set_community_report_review_metadata() from public, anon, authenticated;
