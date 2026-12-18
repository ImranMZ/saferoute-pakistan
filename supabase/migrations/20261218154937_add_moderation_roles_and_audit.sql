create schema private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table private.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('moderator', 'admin')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
alter table private.user_roles enable row level security;
revoke all on table private.user_roles from public, anon, authenticated;

create or replace function private.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.user_roles
    where user_id = (select auth.uid())
      and role in ('moderator', 'admin')
  );
$$;
revoke all on function private.is_moderator() from public, anon;
grant execute on function private.is_moderator() to authenticated;

alter table public.community_reports
  add column reviewed_by uuid references auth.users (id),
  add column reviewed_at timestamptz,
  add column review_note text check (review_note is null or char_length(review_note) <= 1000),
  add column expires_at timestamptz;

alter table public.community_reports
  drop constraint community_reports_status_check;
alter table public.community_reports
  add constraint community_reports_status_check
  check (status in ('pending', 'under_review', 'needs_information', 'approved', 'rejected'));

grant update (status, review_note, expires_at)
  on public.community_reports to authenticated;

create policy "community_reports_moderator_select"
  on public.community_reports for select
  to authenticated
  using ((select private.is_moderator()));

create policy "community_reports_moderator_update"
  on public.community_reports for update
  to authenticated
  using ((select private.is_moderator()))
  with check ((select private.is_moderator()));

create table public.community_report_reviews (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.community_reports (id) on delete cascade,
  reviewer_id uuid not null references auth.users (id),
  action text not null check (action in ('under_review', 'needs_information', 'approved', 'rejected', 'pending')),
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
comment on table public.community_report_reviews is
  'Append-only audit trail of moderator status transitions for private community reports.';
create index community_report_reviews_report_created_idx
  on public.community_report_reviews (report_id, created_at desc);
alter table public.community_report_reviews enable row level security;
revoke all on table public.community_report_reviews from public, anon, authenticated;
grant select on table public.community_report_reviews to authenticated;

create policy "community_report_reviews_moderator_select"
  on public.community_report_reviews for select
  to authenticated
  using ((select private.is_moderator()));

create or replace function private.set_community_report_review_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    if not private.is_moderator() then
      raise insufficient_privilege using message = 'Moderator access is required';
    end if;
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
    if new.status = 'approved' and new.expires_at is null then
      new.expires_at := now() + interval '30 days';
    end if;
  elsif new.review_note is distinct from old.review_note
     or new.expires_at is distinct from old.expires_at then
    raise exception 'A review note or expiry change must accompany a status transition';
  end if;
  return new;
end;
$$;
revoke all on function private.set_community_report_review_metadata() from public, anon, authenticated;

create trigger set_community_report_review_metadata
  before update on public.community_reports
  for each row execute function private.set_community_report_review_metadata();

create or replace function private.log_community_report_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.community_report_reviews (report_id, reviewer_id, action, note)
  values (new.id, auth.uid(), new.status, new.review_note);
  return new;
end;
$$;
revoke all on function private.log_community_report_review() from public, anon, authenticated;

create trigger log_community_report_review
  after update of status on public.community_reports
  for each row
  when (old.status is distinct from new.status)
  execute function private.log_community_report_review();

create policy "user_roles_no_direct_access"
  on private.user_roles for all
  to anon, authenticated
  using (false)
  with check (false);
