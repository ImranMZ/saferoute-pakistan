-- SafePath Admin Console Phase 8: two-person approval for existing role changes.
-- Deliberately limited to the currently supported moderator/admin roles.
-- No role is assigned by this migration; all mutations require a request plus a
-- distinct administrator approval through the RPCs below.

create table private.admin_role_change_requests (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid not null references auth.users(id) on delete restrict,
  requested_role text not null check (requested_role in ('moderator','admin')),
  operation text not null check (operation in ('grant','revoke')),
  requested_by uuid not null references auth.users(id) on delete restrict,
  reason text not null check (char_length(trim(reason)) between 20 and 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  decided_by uuid references auth.users(id) on delete restrict,
  decision_reason text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  constraint admin_role_change_decision_consistency check (
    (status = 'pending' and decided_by is null and decided_at is null)
    or (status in ('approved','rejected') and decided_by is not null and decided_at is not null)
  )
);
create index admin_role_change_requests_status_created_idx
  on private.admin_role_change_requests(status, created_at desc);
alter table private.admin_role_change_requests enable row level security;
revoke all on table private.admin_role_change_requests from public, anon, authenticated;

create table private.admin_role_change_audit (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references private.admin_role_change_requests(id) on delete restrict,
  target_user_id uuid not null references auth.users(id) on delete restrict,
  role text not null check (role in ('moderator','admin')),
  operation text not null check (operation in ('grant','revoke')),
  requested_by uuid not null references auth.users(id) on delete restrict,
  decided_by uuid not null references auth.users(id) on delete restrict,
  reason text not null,
  occurred_at timestamptz not null default now()
);
alter table private.admin_role_change_audit enable row level security;
revoke all on table private.admin_role_change_audit from public, anon, authenticated;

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
  if p_target_user_id is null or p_role is null or p_role not in ('moderator','admin')
     or p_operation is null or p_operation not in ('grant','revoke')
     or p_reason is null or char_length(trim(p_reason)) < 20
     or char_length(p_reason) > 1000 then
    raise check_violation using message = 'Provide a valid target, supported role, operation and reason of at least 20 characters.';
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

create or replace function public.request_admin_role_change(
  p_target_user_id uuid, p_role text, p_operation text, p_reason text
)
returns uuid
language sql
security invoker
set search_path = ''
as $$ select private.request_admin_role_change(p_target_user_id,p_role,p_operation,p_reason); $$;
revoke all on function public.request_admin_role_change(uuid,text,text,text) from public, anon;
grant execute on function public.request_admin_role_change(uuid,text,text,text) to authenticated;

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

  if p_decision = 'approve' then
    -- Serialize administrator mutations so concurrent removals cannot remove
    -- the final administrator based on the same stale count.
    perform 1 from private.user_roles r where r.role = 'admin' for update;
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

create or replace function public.decide_admin_role_change(
  p_request_id uuid, p_decision text, p_reason text
)
returns void
language sql
security invoker
set search_path = ''
as $$ select private.decide_admin_role_change(p_request_id,p_decision,p_reason); $$;
revoke all on function public.decide_admin_role_change(uuid,text,text) from public, anon;
grant execute on function public.decide_admin_role_change(uuid,text,text) to authenticated;

create or replace function private.get_admin_role_change_requests(p_limit integer default 100)
returns table (
  request_id uuid, target_user_id uuid, requested_role text, operation text,
  requested_by uuid, reason text, status text, decided_by uuid,
  decision_reason text, created_at timestamptz, decided_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_admin() then
    raise insufficient_privilege using message = 'Administrator access is required';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 200 then
    raise check_violation using message = 'Invalid request limit';
  end if;
  return query
    select q.id,q.target_user_id,q.requested_role,q.operation,q.requested_by,
      q.reason,q.status,q.decided_by,q.decision_reason,q.created_at,q.decided_at
    from private.admin_role_change_requests q
    order by (q.status='pending') desc,q.created_at desc
    limit p_limit;
end;
$$;
revoke all on function private.get_admin_role_change_requests(integer) from public, anon;
grant execute on function private.get_admin_role_change_requests(integer) to authenticated;

create or replace function public.get_admin_role_change_requests(p_limit integer default 100)
returns table (
  request_id uuid, target_user_id uuid, requested_role text, operation text,
  requested_by uuid, reason text, status text, decided_by uuid,
  decision_reason text, created_at timestamptz, decided_at timestamptz
)
language sql
security invoker
set search_path = ''
as $$ select * from private.get_admin_role_change_requests(p_limit); $$;
revoke all on function public.get_admin_role_change_requests(integer) from public, anon;
grant execute on function public.get_admin_role_change_requests(integer) to authenticated;

comment on table private.admin_role_change_requests is
  'Private two-person approval queue for changes to the existing moderator/admin role set.';
comment on table private.admin_role_change_audit is
  'Private append-only record of approved role grants and revocations.';


-- The role-change audit is immutable through normal database operations.
create or replace function private.prevent_admin_role_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise insufficient_privilege using message = 'Administrative role audit records are immutable';
end;
$$;
revoke all on function private.prevent_admin_role_audit_mutation() from public, anon, authenticated;
create trigger admin_role_change_audit_immutable
  before update or delete on private.admin_role_change_audit
  for each row execute function private.prevent_admin_role_audit_mutation();
