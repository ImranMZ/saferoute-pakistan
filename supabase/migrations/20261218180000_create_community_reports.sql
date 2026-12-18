create table public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  category text not null check (category in (
    'harassment',
    'theft',
    'assault',
    'suspicious_activity',
    'road_hazard',
    'infrastructure',
    'other'
  )),
  description text not null check (char_length(trim(description)) between 10 and 2000),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  occurred_at timestamptz,
  status text not null default 'pending'
    check (status in ('pending', 'under_review', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

comment on table public.community_reports is
  'Private community observations. Submissions remain pending and are not public safety indicators until reviewed by an authorized moderator.';
comment on column public.community_reports.reporter_id is
  'Authenticated submitting user; never expose reporter identity publicly.';
comment on column public.community_reports.status is
  'Moderation workflow state. Client submissions always default to pending.';

create index community_reports_reporter_created_idx
  on public.community_reports (reporter_id, created_at desc);

alter table public.community_reports enable row level security;

revoke all on table public.community_reports from anon, authenticated;
grant select on table public.community_reports to authenticated;
grant insert (reporter_id, category, description, latitude, longitude, occurred_at)
  on table public.community_reports to authenticated;

create policy "community_reports_insert_own_pending"
  on public.community_reports for insert
  to authenticated
  with check (
    (select auth.uid()) = reporter_id
    and status = 'pending'
  );

create policy "community_reports_select_own"
  on public.community_reports for select
  to authenticated
  using ((select auth.uid()) = reporter_id);
