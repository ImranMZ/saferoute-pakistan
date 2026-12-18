
drop policy if exists community_reports_moderator_select on public.community_reports;
create policy community_reports_moderator_select
  on public.community_reports for select to authenticated
  using ((select private.can_review_community_report(id)));

drop policy if exists community_report_reviews_moderator_select on public.community_report_reviews;
create policy community_report_reviews_moderator_select
  on public.community_report_reviews for select to authenticated
  using (
    exists (
      select 1 from public.community_reports r
      where r.id = community_report_reviews.report_id
        and (select private.can_review_community_report(r.id))
    )
  );
