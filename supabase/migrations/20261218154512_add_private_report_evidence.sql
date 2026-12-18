insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community-report-evidence',
  'community-report-evidence',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = excluded.allowed_mime_types;

create table public.community_report_evidence (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.community_reports (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  object_path text not null unique,
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  byte_size bigint not null check (byte_size between 1 and 5242880),
  created_at timestamptz not null default now()
);

comment on table public.community_report_evidence is
  'Private evidence metadata for community reports. Objects are stored in a private bucket and are never publicly served.';

create index community_report_evidence_report_idx
  on public.community_report_evidence (report_id);

alter table public.community_report_evidence enable row level security;

revoke all on table public.community_report_evidence from anon, authenticated;
grant select on table public.community_report_evidence to authenticated;
grant insert (report_id, reporter_id, object_path, content_type, byte_size)
  on table public.community_report_evidence to authenticated;

create policy "community_report_evidence_insert_own"
  on public.community_report_evidence for insert
  to authenticated
  with check (
    (select auth.uid()) = reporter_id
    and exists (
      select 1 from public.community_reports r
      where r.id = report_id
        and r.reporter_id = (select auth.uid())
    )
  );

create policy "community_report_evidence_select_own"
  on public.community_report_evidence for select
  to authenticated
  using ((select auth.uid()) = reporter_id);

create policy "community_report_evidence_upload_own_report"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'community-report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.community_reports r
      where r.id::text = (storage.foldername(name))[2]
        and r.reporter_id = (select auth.uid())
    )
  );

create policy "community_report_evidence_read_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'community-report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "community_report_evidence_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'community-report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
