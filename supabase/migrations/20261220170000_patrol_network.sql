-- SafePath Patrol Network: secure, consent-based assistance and authorized on-duty fleet operations.
-- Apply after the existing Admin Console Phase 10 migration.
begin;

alter table private.role_permissions drop constraint if exists role_permissions_permission_check;
alter table private.role_permissions add constraint role_permissions_permission_check check (permission in (
  'team.role_changes','reports.moderate','reports.escalate','reports.evidence_access',
  'verification.review','data.read','data.review','system_health.read','audit.read',
  'settings.read','settings.manage','patrol.manage'
));
insert into private.role_permissions(role, permission)
values ('super_admin','patrol.manage'),('admin','patrol.manage')
on conflict do nothing;

create table if not exists public.patrol_units (
  id uuid primary key default gen_random_uuid(),
  unit_code text not null unique check (char_length(trim(unit_code)) between 2 and 32),
  call_sign text not null,
  vehicle_type text not null check (vehicle_type in ('car','motorcycle','van','other')),
  agency_label text not null default 'Police',
  officer_user_id uuid references auth.users(id) on delete set null,
  on_duty boolean not null default false,
  status text not null default 'offline' check (status in ('available','busy','responding','offline')),
  current_lat double precision,
  current_lng double precision,
  location_accuracy_m double precision,
  last_seen_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((current_lat is null and current_lng is null) or
    (current_lat between -90 and 90 and current_lng between -180 and 180))
);
create index if not exists patrol_units_officer_idx on public.patrol_units(officer_user_id);
create unique index if not exists patrol_units_one_unit_per_officer_idx on public.patrol_units(officer_user_id) where officer_user_id is not null;
create index if not exists patrol_units_status_idx on public.patrol_units(on_duty,status);

create table if not exists public.patrol_location_updates (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.patrol_units(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  accuracy_m double precision,
  recorded_at timestamptz not null default now()
);
create index if not exists patrol_location_unit_time_idx on public.patrol_location_updates(unit_id,recorded_at desc);

create table if not exists public.assistance_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  service_type text not null check (service_type in ('police','security','roadside','general')),
  category text not null check (category in ('feeling_unsafe','harassment','disturbance','accident','vehicle_breakdown','medical_help','other')),
  description text not null default '' check (char_length(description) <= 1200),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  status text not null default 'pending' check (status in ('pending','reviewing','assigned','responding','resolved','cancelled','escalated')),
  assigned_unit_id uuid references public.patrol_units(id) on delete set null,
  assigned_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists assistance_request_queue_idx on public.assistance_requests(status,created_at desc);
create index if not exists assistance_request_owner_idx on public.assistance_requests(requester_id,created_at desc);

create table if not exists public.patrol_assignments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.assistance_requests(id) on delete cascade,
  unit_id uuid not null references public.patrol_units(id),
  assigned_by uuid not null references auth.users(id),
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  declined_at timestamptz,
  completed_at timestamptz,
  status text not null default 'offered' check (status in ('offered','accepted','declined','responding','completed','cancelled'))
);
create index if not exists patrol_assignments_unit_idx on public.patrol_assignments(unit_id,status);

create table if not exists public.patrol_audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  unit_id uuid references public.patrol_units(id),
  request_id uuid references public.assistance_requests(id),
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists patrol_audit_time_idx on public.patrol_audit_events(created_at desc);

alter table public.patrol_units enable row level security;
alter table public.patrol_location_updates enable row level security;
alter table public.assistance_requests enable row level security;
alter table public.patrol_assignments enable row level security;
alter table public.patrol_audit_events enable row level security;

drop policy if exists patrol_units_admin_all on public.patrol_units;
create policy patrol_units_admin_all on public.patrol_units for all to authenticated
using (public.has_permission('patrol.manage')) with check (public.has_permission('patrol.manage'));
drop policy if exists patrol_units_officer_read on public.patrol_units;
create policy patrol_units_officer_read on public.patrol_units for select to authenticated
using (officer_user_id = auth.uid());

drop policy if exists patrol_locations_admin_read on public.patrol_location_updates;
create policy patrol_locations_admin_read on public.patrol_location_updates for select to authenticated
using (public.has_permission('patrol.manage'));
-- No direct client inserts or updates for location history. Officers use the checked RPC.

drop policy if exists assistance_owner_read on public.assistance_requests;
create policy assistance_owner_read on public.assistance_requests for select to authenticated
using (requester_id = auth.uid() or public.has_permission('patrol.manage'));
drop policy if exists assistance_owner_insert on public.assistance_requests;
create policy assistance_owner_insert on public.assistance_requests for insert to authenticated
with check (requester_id = auth.uid() and status = 'pending' and assigned_unit_id is null and assigned_by is null);
drop policy if exists assistance_admin_update on public.assistance_requests;
create policy assistance_admin_update on public.assistance_requests for update to authenticated
using (public.has_permission('patrol.manage')) with check (public.has_permission('patrol.manage'));

drop policy if exists patrol_assignments_admin_all on public.patrol_assignments;
create policy patrol_assignments_admin_all on public.patrol_assignments for all to authenticated
using (public.has_permission('patrol.manage')) with check (public.has_permission('patrol.manage'));
drop policy if exists patrol_assignments_officer_read on public.patrol_assignments;
create policy patrol_assignments_officer_read on public.patrol_assignments for select to authenticated
using (exists(select 1 from public.patrol_units u where u.id=unit_id and u.officer_user_id=auth.uid()));

drop policy if exists patrol_audit_admin_read on public.patrol_audit_events;
create policy patrol_audit_admin_read on public.patrol_audit_events for select to authenticated
using (public.has_permission('patrol.manage'));
-- Audit events are append-only through trusted functions; no client mutation policies.

create or replace function public.report_patrol_location(
  p_unit_id uuid, p_latitude double precision, p_longitude double precision, p_accuracy_m double precision default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_latitude not between -90 and 90 or p_longitude not between -180 and 180 then
    raise insufficient_privilege using message='A signed-in enrolled officer and valid coordinates are required';
  end if;
  update public.patrol_units set current_lat=p_latitude,current_lng=p_longitude,
    location_accuracy_m=greatest(0,least(coalesce(p_accuracy_m,0),10000)),
    last_seen_at=now(),updated_at=now()
  where id=p_unit_id and officer_user_id=auth.uid() and on_duty=true and status <> 'offline';
  if not found then raise insufficient_privilege using message='This unit is not assigned to you or is not on duty'; end if;
  insert into public.patrol_location_updates(unit_id,latitude,longitude,accuracy_m)
  values(p_unit_id,p_latitude,p_longitude,greatest(0,least(coalesce(p_accuracy_m,0),10000)));
  insert into public.patrol_audit_events(actor_id,unit_id,action,details)
  values(auth.uid(),p_unit_id,'location_reported',jsonb_build_object('accuracy_m',p_accuracy_m));
end $$;
revoke all on function public.report_patrol_location(uuid,double precision,double precision,double precision) from public,anon;
grant execute on function public.report_patrol_location(uuid,double precision,double precision,double precision) to authenticated;

create or replace function public.assign_patrol_request(p_request_id uuid,p_unit_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.has_permission('patrol.manage') then
    raise insufficient_privilege using message='Patrol dispatcher permission is required';
  end if;
  if not exists(select 1 from public.assistance_requests where id=p_request_id and service_type in ('police','general') and status in ('pending','reviewing')) then
    raise check_violation using message='Police patrol units can only be assigned to police or dispatcher-triaged general requests';
  end if;
  if not exists(select 1 from public.patrol_units where id=p_unit_id and on_duty=true and status='available' and last_seen_at > now()-interval '3 minutes') then
    raise check_violation using message='Select an on-duty available unit with a recent location update';
  end if;
  update public.assistance_requests set status='assigned',assigned_unit_id=p_unit_id,assigned_by=auth.uid(),updated_at=now()
  where id=p_request_id and status in ('pending','reviewing');
  if not found then raise check_violation using message='Request is no longer awaiting assignment'; end if;
  insert into public.patrol_assignments(request_id,unit_id,assigned_by) values(p_request_id,p_unit_id,auth.uid());
  update public.patrol_units set status='busy',updated_at=now() where id=p_unit_id;
  insert into public.patrol_audit_events(actor_id,unit_id,request_id,action)
  values(auth.uid(),p_unit_id,p_request_id,'unit_assigned');
end $$;
revoke all on function public.assign_patrol_request(uuid,uuid) from public,anon;
grant execute on function public.assign_patrol_request(uuid,uuid) to authenticated;

create or replace function public.update_patrol_assignment(p_assignment_id uuid,p_action text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_unit public.patrol_units%rowtype; v_request uuid; v_assignment public.patrol_assignments%rowtype;
begin
  if auth.uid() is null or p_action not in ('accept','decline','respond','resolve') then
    raise insufficient_privilege using message='A signed-in enrolled officer and valid action are required';
  end if;
  select a.* into v_assignment from public.patrol_assignments a
  join public.patrol_units u on u.id=a.unit_id
  where a.id=p_assignment_id and u.officer_user_id=auth.uid() for update of a;
  if not found then raise insufficient_privilege using message='Assignment not found for this officer'; end if;
  select * into v_unit from public.patrol_units where id=v_assignment.unit_id;
  v_request := v_assignment.request_id;
  if p_action='accept' and v_assignment.status='offered' then
    update public.patrol_assignments set status='accepted',accepted_at=now() where id=p_assignment_id;
    update public.assistance_requests set status='assigned',updated_at=now() where id=v_request;
  elsif p_action='decline' and v_assignment.status='offered' then
    update public.patrol_assignments set status='declined',declined_at=now() where id=p_assignment_id;
    update public.assistance_requests set status='reviewing',assigned_unit_id=null,assigned_by=null,updated_at=now() where id=v_request;
    update public.patrol_units set status='available' where id=v_unit.id;
  elsif p_action='respond' and v_assignment.status in ('accepted','responding') then
    update public.patrol_assignments set status='responding' where id=p_assignment_id;
    update public.assistance_requests set status='responding',updated_at=now() where id=v_request;
    update public.patrol_units set status='responding' where id=v_unit.id;
  elsif p_action='resolve' and v_assignment.status in ('accepted','responding') then
    update public.patrol_assignments set status='completed',completed_at=now() where id=p_assignment_id;
    update public.assistance_requests set status='resolved',resolved_at=now(),updated_at=now() where id=v_request;
    update public.patrol_units set status='available' where id=v_unit.id and on_duty=true;
  else
    raise check_violation using message='This action is not valid for the current assignment state';
  end if;
  insert into public.patrol_audit_events(actor_id,unit_id,request_id,action)
  values(auth.uid(),v_unit.id,v_request,'officer_'||p_action);
end $$;
revoke all on function public.update_patrol_assignment(uuid,text) from public,anon;
grant execute on function public.update_patrol_assignment(uuid,text) to authenticated;

create or replace function public.set_patrol_duty(p_unit_id uuid,p_on_duty boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise insufficient_privilege using message='Sign in required'; end if;
  update public.patrol_units set on_duty=p_on_duty,status=case when p_on_duty then 'available' else 'offline' end,
    updated_at=now(),last_seen_at=case when p_on_duty then now() else last_seen_at end
  where id=p_unit_id and officer_user_id=auth.uid();
  if not found then raise insufficient_privilege using message='This unit is not assigned to your account'; end if;
  insert into public.patrol_audit_events(actor_id,unit_id,action)
  values(auth.uid(),p_unit_id,case when p_on_duty then 'shift_started' else 'shift_ended' end);
end $$;
revoke all on function public.set_patrol_duty(uuid,boolean) from public,anon;
grant execute on function public.set_patrol_duty(uuid,boolean) to authenticated;

comment on table public.patrol_units is 'Authorized enrolled police fleet only. Exact current locations are dispatcher-only.';
comment on table public.patrol_location_updates is 'Restricted on-duty officer location history; inserted through report_patrol_location only.';
comment on table public.assistance_requests is 'Consent-based user assistance requests. No automatic emergency dispatch is implied.';
comment on table public.patrol_audit_events is 'Append-only patrol and dispatch audit history.';
commit;
