import AdminNavigation from "@/components/admin-navigation";
import AdminTeamManager from "@/components/admin-team-manager";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const supabase = await createSupabaseServerClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) redirect("/login");
  const { data: access, error: accessError } = await supabase.rpc("has_moderator_access");
  if (accessError || !access) redirect("/admin");

  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">

      <header className="admin-heading">
        <div><p className="admin-kicker">STAFF & ACCESS</p><h1>Staff and access</h1><p>Manage staff roles and review access changes. Privileged role changes require approval by a second authorised administrator.</p></div>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Private identity boundary</strong><span>Staff email addresses and personal profile details are not shown in this workspace. Access requests use protected account identifiers.</span></aside>
      <section className="admin-team-role-catalog">
        <div className="admin-panel-heading"><div><p className="admin-kicker">STAFF ROLES</p><h2>Staff roles</h2><p>Each role has a defined set of permissions. Access is checked by the platform, not by the labels shown on this page.</p></div></div>
        <div className="admin-team-grid">
          <article className="admin-panel"><p className="admin-kicker">PLATFORM OWNER</p><h2>Super Admin</h2><p>Can manage platform settings and staff roles. Changes to this role require approval from another Super Admin.</p></article>
          <article className="admin-panel"><p className="admin-kicker">ADMINISTRATOR</p><h2>Admin</h2><p>Can manage staff access, oversee reports and use verification, data, system health and audit tools. Cannot grant or remove Super Admin access.</p></article>
          <article className="admin-panel"><p className="admin-kicker">SENIOR MODERATOR</p><h2>Senior Moderator</h2><p>Can review community reports, handle escalated cases and complete verification checks. Cannot manage staff roles.</p></article>
          <article className="admin-panel"><p className="admin-kicker">MODERATOR</p><h2>Moderator</h2><p>Can review community reports and access permitted private evidence. Cannot review a report where there is a conflict of interest.</p></article>
          <article className="admin-panel"><p className="admin-kicker">DATA REVIEWER</p><h2>Data Reviewer</h2><p>Can review data sources and data quality. Cannot moderate reports or access private evidence.</p></article>
          <article className="admin-panel"><p className="admin-kicker">AUDITOR</p><h2>Read-only Auditor</h2><p>Can view audit history, system health and platform safeguards. Cannot change records or review reports.</p></article>
        </div>
      </section>
      <AdminTeamManager />
      <footer className="admin-audit-footer"><span>Only Moderator and Admin access is currently active. The other roles are planned and are not available yet.</span><a href="/admin/settings">View settings and safeguards →</a></footer>
    </section>
  </main>;
}
