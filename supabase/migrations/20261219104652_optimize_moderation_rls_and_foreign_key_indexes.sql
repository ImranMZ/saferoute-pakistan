-- Consolidate equivalent owner/moderator SELECT policies while preserving
-- recusal checks, and add indexes for moderation audit foreign keys.

drop policy if exists community_reports_select_own on public.community_reports;
drop policy if exists community_reports_moderator_select on public.community_reports;
create policy community_reports_select_owner_or_eligible_moderator
on public.community_reports
for select
to authenticated
using (
  (select auth.uid()) = reporter_id
  or (select private.can_review_community_report(id))
);

drop policy if exists community_report_evidence_select_own on public.community_report_evidence;
drop policy if exists community_report_evidence_select_moderator on public.community_report_evidence;
create policy community_report_evidence_select_owner_or_eligible_moderator
on public.community_report_evidence
for select
to authenticated
using (
  (select auth.uid()) = reporter_id
  or (select private.can_review_community_report(report_id))
);

create index if not exists community_report_conflicts_moderator_idx
  on private.community_report_conflicts (moderator_id);
create index if not exists community_report_escalations_actor_idx
  on private.community_report_escalations (actor_id);
create index if not exists community_report_escalations_report_idx
  on private.community_report_escalations (report_id);
create index if not exists community_report_evidence_access_evidence_idx
  on private.community_report_evidence_access (evidence_id);
create index if not exists community_report_evidence_access_moderator_idx
  on private.community_report_evidence_access (moderator_id);
create index if not exists community_report_evidence_access_report_idx
  on private.community_report_evidence_access (report_id);
create index if not exists community_report_reviews_reviewer_idx
  on public.community_report_reviews (reviewer_id);
create index if not exists community_reports_escalated_by_idx
  on public.community_reports (escalated_by);
create index if not exists community_reports_reviewed_by_idx
  on public.community_reports (reviewed_by);
