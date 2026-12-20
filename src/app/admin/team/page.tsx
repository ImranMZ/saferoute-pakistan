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
      <aside className="admin-review-boundary" role="note"><strong>Private identity boundary</strong><span>The role registry and approval records remain in the private database schema. This workspace uses Auth UUIDs only; it does not expose staff emails, profile details or a general account directory.</span></aside>
      <section className="admin-team-role-catalog">
        <div className="admin-panel-heading"><div><p className="admin-kicker">STAFF ROLES</p><h2>Staff roles</h2><p>Each role has a defined set of permissions. Access is checked by the platform, not by the labels shown on this page.</p></div></div>
        <div className="admin-team-grid">
          <article className="admin-panel"><p className="admin-kicker">PLATFORM OWNER</p><h2>Super Admin</h2><p>Full platform governance, role hierarchy and protected policy administration. Super Admin changes require a separate Super Admin approver.</p></article>
          <article className="admin-panel"><p className="admin-kicker">ADMINISTRATOR</p><h2>Admin</h2><p>Team role requests, moderation oversight, verification, data review, health and audit access. Cannot grant or revoke Super Admin.</p></article>
          <article className="admin-panel"><p className="admin-kicker">SENIOR MODERATOR</p><h2>Senior Moderator</h2><p>Human report moderation, escalation and verification review. No team role administration.</p></article>
          <article className="admin-panel"><p className="admin-kicker">MODERATOR</p><h2>Moderator</h2><p>Human report moderation and permitted private evidence access, subject to report-level recusal.</p></article>
          <article className="admin-panel"><p className="admin-kicker">DATA REVIEWER</p><h2>Data Reviewer</h2><p>Read and review governed data and provenance. No report moderation or private evidence access.</p></article>
          <article className="admin-panel"><p className="admin-kicker">AUDITOR</p><h2>Read-only Auditor</h2><p>Read-only audit, system-health and governance visibility. No mutation or moderation permissions.</p></article>
        </div>
      </section>
      <AdminTeamManager />
      <footer className="admin-audit-footer"><span>Current role model: moderator / admin. Additional hierarchy roles are not active.</span><a href="/admin/settings">Review governance register →</a></footer>
    </section>
  </main>;
}
