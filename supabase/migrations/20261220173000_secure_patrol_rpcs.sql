-- Keep SECURITY DEFINER implementations in the non-exposed private schema.
-- Public RPCs become SECURITY INVOKER wrappers, preserving authenticated-only access.
begin;

alter function public.report_patrol_location(uuid,double precision,double precision,double precision) set schema private;
alter function private.report_patrol_location(uuid,double precision,double precision,double precision) set search_path = '';
revoke all on function private.report_patrol_location(uuid,double precision,double precision,double precision) from public,anon;
grant execute on function private.report_patrol_location(uuid,double precision,double precision,double precision) to authenticated;
create or replace function public.report_patrol_location(p_unit_id uuid,p_latitude double precision,p_longitude double precision,p_accuracy_m double precision default null)
returns void language sql security invoker set search_path = '' as $$
  select private.report_patrol_location(p_unit_id,p_latitude,p_longitude,p_accuracy_m);
$$;
revoke all on function public.report_patrol_location(uuid,double precision,double precision,double precision) from public,anon;
grant execute on function public.report_patrol_location(uuid,double precision,double precision,double precision) to authenticated;

alter function public.assign_patrol_request(uuid,uuid) set schema private;
alter function private.assign_patrol_request(uuid,uuid) set search_path = '';
revoke all on function private.assign_patrol_request(uuid,uuid) from public,anon;
grant execute on function private.assign_patrol_request(uuid,uuid) to authenticated;
create or replace function public.assign_patrol_request(p_request_id uuid,p_unit_id uuid)
returns void language sql security invoker set search_path = '' as $$
  select private.assign_patrol_request(p_request_id,p_unit_id);
$$;
revoke all on function public.assign_patrol_request(uuid,uuid) from public,anon;
grant execute on function public.assign_patrol_request(uuid,uuid) to authenticated;

alter function public.update_patrol_assignment(uuid,text) set schema private;
alter function private.update_patrol_assignment(uuid,text) set search_path = '';
revoke all on function private.update_patrol_assignment(uuid,text) from public,anon;
grant execute on function private.update_patrol_assignment(uuid,text) to authenticated;
create or replace function public.update_patrol_assignment(p_assignment_id uuid,p_action text)
returns void language sql security invoker set search_path = '' as $$
  select private.update_patrol_assignment(p_assignment_id,p_action);
$$;
revoke all on function public.update_patrol_assignment(uuid,text) from public,anon;
grant execute on function public.update_patrol_assignment(uuid,text) to authenticated;

alter function public.set_patrol_duty(uuid,boolean) set schema private;
alter function private.set_patrol_duty(uuid,boolean) set search_path = '';
revoke all on function private.set_patrol_duty(uuid,boolean) from public,anon;
grant execute on function private.set_patrol_duty(uuid,boolean) to authenticated;

create or replace function private.set_patrol_duty(p_unit_id uuid,p_on_duty boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise insufficient_privilege using message='Sign in required';
  end if;
  if not exists(select 1 from public.patrol_units where id=p_unit_id and officer_user_id=auth.uid()) then
    raise insufficient_privilege using message='This unit is not assigned to your account';
  end if;
  if not p_on_duty and exists(
    select 1 from public.patrol_assignments
    where unit_id=p_unit_id and status in ('offered','accepted','responding')
  ) then
    raise check_violation using message='Resolve or hand over active assignments before ending your shift';
  end if;
  update public.patrol_units
  set on_duty=p_on_duty,
      status=case when p_on_duty then 'available' else 'offline' end,
      current_lat=case when p_on_duty then current_lat else null end,
      current_lng=case when p_on_duty then current_lng else null end,
      location_accuracy_m=case when p_on_duty then location_accuracy_m else null end,
      updated_at=now()
  where id=p_unit_id and officer_user_id=auth.uid();
  insert into public.patrol_audit_events(actor_id,unit_id,action)
  values(auth.uid(),p_unit_id,case when p_on_duty then 'shift_started' else 'shift_ended' end);
end $$;
revoke all on function private.set_patrol_duty(uuid,boolean) from public,anon;
grant execute on function private.set_patrol_duty(uuid,boolean) to authenticated;
create or replace function public.set_patrol_duty(p_unit_id uuid,p_on_duty boolean)
returns void language sql security invoker set search_path = '' as $$
  select private.set_patrol_duty(p_unit_id,p_on_duty);
$$;
revoke all on function public.set_patrol_duty(uuid,boolean) from public,anon;
grant execute on function public.set_patrol_duty(uuid,boolean) to authenticated;

commit;
