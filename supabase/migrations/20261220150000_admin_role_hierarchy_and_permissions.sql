-- SafePath Admin Console Phase 10: hierarchical roles and capability permissions.
-- Requires the Phase 7 and Phase 8 migrations to be present before activation.
-- Does not assign any role. A trusted database operator must bootstrap the first
-- super_admin after reviewing the deployment and account identity.

alter table private.user_roles
  drop constraint if exists user_roles_role_check;
alter table private.user_roles
  add constraint user_roles_role_check
  check (role in (
    'super_admin', 'admin', 'senior_moderator',
    'moderator', 'data_reviewer', 'read_only_auditor'
  ));

create table private.role_permissions (
  role text not null check (role in (
    'super_admin', 'admin', 'senior_moderator',
    'moderator', 'data_reviewer', 'read_only_auditor'
  )),
  permission text not null check (permission in (
    'team.role_changes',
    'reports.moderate',
    'reports.escalate',
    'reports.evidence_access',
    'verification.review',
    'data.read',
    'data.review',
    'system_health.read',
    'audit.read',
    'settings.read',
    'settings.manage'
  )),
  created_at timestamptz not null default now(),
  primary key (role, permission)
);
alter table private.role_permissions enable row level security;
revoke all on table private.role_permissions from public, anon, authenticated;

insert into private.role_permissions(role, permission)
select 'super_admin', p.permission
from (values
  ('team.role_changes'), ('reports.moderate'), ('reports.escalate'),
  ('reports.evidence_access'), ('verification.review'), ('data.read'),
  ('data.review'), ('system_health.read'), ('audit.read'),
  ('settings.read'), ('settings.manage')
) as p(permission);

insert into private.role_permissions(role, permission)
select 'admin', p.permission
from (values
  ('team.role_changes'), ('reports.moderate'), ('reports.escalate'),
  ('reports.evidence_access'), ('verification.review'), ('data.read'),
  ('data.review'), ('system_health.read'), ('audit.read'), ('settings.read')
) as p(permission);

insert into private.role_permissions(role, permission)
select 'senior_moderator', p.permission
from (values
  ('reports.moderate'), ('reports.escalate'), ('verification.review')
) as p(permission);

insert into private.role_permissions(role, permission)
select 'moderator', p.permission
from (values
  ('reports.moderate'), ('reports.evidence_access')
) as p(permission);

insert into private.role_permissions(role, permission)
select 'data_reviewer', p.permission
from (values ('data.read'), ('data.review')) as p(permission);

insert into private.role_permissions(role, permission)
select 'read_only_auditor', p.permission
from (values ('audit.read'), ('system_health.read'), ('settings.read')) as p(permission);

create or replace function private.has_permission(p_permission text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and p_permission is not null
    and exists (
      select 1
      from private.user_roles ur
      join private.role_permissions rp on rp.role = ur.role
      where ur.user_id = (select auth.uid())
        and rp.permission = p_permission
    );
$$;
revoke all on function private.has_permission(text) from public, anon;
grant execute on function private.has_permission(text) to authenticated;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from private.user_roles
    where user_id = (select auth.uid()) and role = 'super_admin'
  );
$$;
revoke all on function private.is_super_admin() from public, anon;
grant execute on function private.is_super_admin() to authenticated;

-- Preserve legacy gates while deriving them from the capability matrix.
create or replace function private.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select private.has_permission('reports.moderate'); $$;
revoke all on function private.is_moderator() from public, anon;
grant execute on function private.is_moderator() to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from private.user_roles
    where user_id = (select auth.uid()) and role in ('admin','super_admin')
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create or replace function public.has_permission(p_permission text)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select private.has_permission(p_permission); $$;
revoke all on function public.has_permission(text) from public, anon;
grant execute on function public.has_permission(text) to authenticated;

create or replace function public.has_super_admin_access()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select auth.uid() is not null and private.is_super_admin(); $$;
revoke all on function public.has_super_admin_access() from public, anon;
grant execute on function public.has_super_admin_access() to authenticated;

comment on table private.role_permissions is
  'Private capability matrix for the six supported SafePath administrative roles. Changes require a reviewed database migration.';
comment on function public.has_permission(text) is
  'Returns whether the authenticated account has a named capability through its assigned roles. UI visibility is not a substitute for server-side enforcement.';

-- Extend the Phase 8 request workflow to the six-role model. Super-admin
-- assignment/revocation is reserved to an existing super-admin; bootstrap is
-- intentionally a separate trusted-operator action.
alter table private.admin_role_change_requests
  drop constraint if exists admin_role_change_requests_requested_role_check;
alter table private.admin_role_change_requests
  add constraint admin_role_change_requests_requested_role_check
  check (requested_role in (
    'super_admin', 'admin', 'senior_moderator',
    'moderator', 'data_reviewer', 'read_only_auditor'
  ));

alter table private.admin_role_change_audit
  drop constraint if exists admin_role_change_audit_role_check;
alter table private.admin_role_change_audit
  add constraint admin_role_change_audit_role_check
  check (role in (
    'super_admin', 'admin', 'senior_moderator',
    'moderator', 'data_reviewer', 'read_only_auditor'
  ));

create or replace function private.request_admin_role_change(
  p_target_user_id uuid, p_role text, p_operation text, p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare v_id uuid;
begin
  if auth.uid() is null or not private.is_admin() then
    raise insufficient_privilege using message = 'Administrator access is required';
  end if;
  if p_target_user_id is null
     or p_role is null or p_role not in (
       'super_admin','admin','senior_moderator','moderator','data_reviewer','read_only_auditor'
     )
     or p_operation is null or p_operation not in ('grant','revoke')
     or p_reason is null or char_length(trim(p_reason)) < 20
     or char_length(p_reason) > 1000 then
    raise check_violation using message = 'Provide a valid target, supported role, operation and reason of at least 20 characters.';
  end if;
  if p_role = 'super_admin' and not private.is_super_admin() then
    raise insufficient_privilege using message = 'Only a super administrator can request a super-administrator role change';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_target_user_id) then
    raise no_data_found using message = 'Target account was not found';
  end if;
  if (p_operation = 'grant' and exists (
        select 1 from private.user_roles r where r.user_id = p_target_user_id and r.role = p_role
      )) or (p_operation = 'revoke' and not exists (
        select 1 from private.user_roles r where r.user_id = p_target_user_id and r.role = p_role
      )) then
    raise check_violation using message = 'The target already has the requested role state.';
  end if;
  if exists (
    select 1 from private.admin_role_change_requests q
    where q.target_user_id = p_target_user_id and q.requested_role = p_role
      and q.status = 'pending'
  ) then
    raise check_violation using message = 'A pending request already exists for this account and role.';
  end if;
  insert into private.admin_role_change_requests
    (target_user_id, requested_role, operation, requested_by, reason)
  values (p_target_user_id, p_role, p_operation, auth.uid(), trim(p_reason))
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function private.request_admin_role_change(uuid,text,text,text) from public, anon;
grant execute on function private.request_admin_role_change(uuid,text,text,text) to authenticated;

create or replace function private.decide_admin_role_change(
  p_request_id uuid, p_decision text, p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare q private.admin_role_change_requests%rowtype;
begin
  if auth.uid() is null or not private.is_admin() then
    raise insufficient_privilege using message = 'Administrator access is required';
  end if;
  if p_decision is null or p_decision not in ('approve','reject') or p_reason is null
     or char_length(trim(p_reason)) < 20 or char_length(p_reason) > 1000 then
    raise check_violation using message = 'Provide an approve/reject decision and a reason of at least 20 characters.';
  end if;
  select * into q from private.admin_role_change_requests
    where id = p_request_id for update;
  if not found then raise no_data_found using message = 'Role-change request not found'; end if;
  if q.status <> 'pending' then
    raise check_violation using message = 'This request has already been decided.';
  end if;
  if q.requested_by = auth.uid() then
    raise insufficient_privilege using message = 'The requester cannot approve or reject their own request.';
  end if;
  if q.requested_role = 'super_admin' and not private.is_super_admin() then
    raise insufficient_privilege using message = 'Only a super administrator can decide a super-administrator role change';
  end if;

  if p_decision = 'approve' then
    -- Serialize all administrator/super-administrator role mutations.
    perform 1 from private.user_roles r
      where r.role in ('admin','super_admin') for update;
    if q.operation = 'grant' then
      if exists (select 1 from private.user_roles r where r.user_id=q.target_user_id and r.role=q.requested_role) then
        raise check_violation using message = 'The target already has this role.';
      end if;
      insert into private.user_roles(user_id, role) values (q.target_user_id, q.requested_role);
    else
      if not exists (select 1 from private.user_roles r where r.user_id=q.target_user_id and r.role=q.requested_role) then
        raise check_violation using message = 'The target no longer has this role.';
      end if;
      if q.requested_role = 'admin' and (
        select count(*) from private.user_roles r where r.role='admin'
      ) <= 1 then
        raise check_violation using message = 'The final administrator cannot be removed.';
      end if;
      if q.requested_role = 'super_admin' and (
        select count(*) from private.user_roles r where r.role='super_admin'
      ) <= 1 then
        raise check_violation using message = 'The final super administrator cannot be removed.';
      end if;
      delete from private.user_roles where user_id=q.target_user_id and role=q.requested_role;
    end if;
    insert into private.admin_role_change_audit
      (request_id,target_user_id,role,operation,requested_by,decided_by,reason)
    values (q.id,q.target_user_id,q.requested_role,q.operation,q.requested_by,auth.uid(),q.reason || E'\nDecision: ' || trim(p_reason));
    update private.admin_role_change_requests
      set status='approved', decided_by=auth.uid(), decision_reason=trim(p_reason), decided_at=now()
      where id=q.id;
  else
    update private.admin_role_change_requests
      set status='rejected', decided_by=auth.uid(), decision_reason=trim(p_reason), decided_at=now()
      where id=q.id;
  end if;
end;
$$;
revoke all on function private.decide_admin_role_change(uuid,text,text) from public, anon;
grant execute on function private.decide_admin_role_change(uuid,text,text) to authenticated;

comment on function private.request_admin_role_change(uuid,text,text,text) is
  'Creates a two-person approval request for the six supported roles. Super-admin requests require an existing super-admin.';
comment on function private.decide_admin_role_change(uuid,text,text) is
  'Decides a two-person role request; super-admin changes require an existing super-admin and the final super-admin cannot be removed.';
