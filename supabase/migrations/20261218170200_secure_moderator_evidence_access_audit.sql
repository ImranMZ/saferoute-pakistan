create table if not exists private.community_report_evidence_access (
  id uuid primary key default gen_random_uuid(),
  evidence_id uuid not null references public.community_report_evidence(id) on delete restrict,
  report_id uuid not null references public.community_reports(id) on delete restrict,
  moderator_id uuid not null references auth.users(id) on delete restrict,
  accessed_at timestamptz not null default now()
);

revoke all on table private.community_report_evidence_access from public, anon, authenticated;

drop policy if exists community_report_evidence_select_moderator on public.community_report_evidence;
create policy community_report_evidence_select_moderator
  on public.community_report_evidence
  for select to authenticated
  using ((select private.is_moderator()));

drop policy if exists community_report_evidence_storage_read_moderator on storage.objects;
create policy community_report_evidence_storage_read_moderator
  on storage.objects
  for select to authenticated
  using (
    bucket_id = 'community-report-evidence'
    and (select private.is_moderator())
    and exists (
      select 1
      from public.community_report_evidence e
      where e.object_path = storage.objects.name
    )
  );

create or replace function public.log_community_report_evidence_access(p_evidence_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_report_id uuid;
begin
  if auth.uid() is null or not private.is_moderator() then
    raise insufficient_privilege using message = 'Moderator access is required';
  end if;

  select e.report_id into v_report_id
  from public.community_report_evidence e
  where e.id = p_evidence_id;

  if v_report_id is null then
    raise no_data_found using message = 'Evidence not found';
  end if;

  insert into private.community_report_evidence_access
    (evidence_id, report_id, moderator_id)
  values
    (p_evidence_id, v_report_id, auth.uid());
end;
$$;

revoke all on function public.log_community_report_evidence_access(uuid) from public, anon;
grant execute on function public.log_community_report_evidence_access(uuid) to authenticated;

comment on table private.community_report_evidence_access is
  'Append-only audit log of moderator access to private community report evidence. Not exposed through the Data API.';
