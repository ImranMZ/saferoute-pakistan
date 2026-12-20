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
      <aside className="admin-review-boundary" role="note"><strong>SYNTHETIC MODE AVAILABLE · TEAM & PERMISSIONS</strong><span>Use the isolated training workspace to operate fictional team & permissions data, test workflows and view simulated outcomes. These actions never modify real records or operational systems. <a href="/admin/demo?tab=team">Open synthetic team & permissions workspace →</a></span></aside>
      
      <header className="admin-heading">
        <div><p className="admin-kicker">ACCESS GOVERNANCE</p><h1>Team & permissions</h1><p>Manage privileged role changes through an auditable, two-person approval workflow.</p></div>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Private identity boundary</strong><span>The role registry and approval records remain in the private database schema. This workspace uses Auth UUIDs only; it does not expose staff emails, profile details or a general account directory.</span></aside>
      <section className="admin-team-role-catalog">
        <div className="admin-panel-heading"><div><p className="admin-kicker">HIERARCHICAL ACCESS MODEL</p><h2>Six governed roles</h2><p>Capabilities are assigned through the private database permission matrix, not client-side labels.</p></div></div>
        <div className="admin-team-grid">
          <article className="admin-panel"><p className="admin-kicker">LEVEL 01 · ROOT GOVERNANCE</p><h2>Super Admin</h2><p>Full platform governance, role hierarchy and protected policy administration. Super Admin changes require a separate Super Admin approver.</p></article>
          <article className="admin-panel"><p className="admin-kicker">LEVEL 02 · PLATFORM ADMIN</p><h2>Admin</h2><p>Team role requests, moderation oversight, verification, data review, health and audit access. Cannot grant or revoke Super Admin.</p></article>
          <article className="admin-panel"><p className="admin-kicker">LEVEL 03 · MODERATION LEAD</p><h2>Senior Moderator</h2><p>Human report moderation, escalation and verification review. No team role administration.</p></article>
          <article className="admin-panel"><p className="admin-kicker">LEVEL 04 · MODERATION</p><h2>Moderator</h2><p>Human report moderation and permitted private evidence access, subject to report-level recusal.</p></article>
          <article className="admin-panel"><p className="admin-kicker">LEVEL 05 · DATA QUALITY</p><h2>Data Reviewer</h2><p>Read and review governed data and provenance. No report moderation or private evidence access.</p></article>
          <article className="admin-panel"><p className="admin-kicker">LEVEL 06 · INDEPENDENT OVERSIGHT</p><h2>Read-only Auditor</h2><p>Read-only audit, system-health and governance visibility. No mutation or moderation permissions.</p></article>
        </div>
      </section>
      <AdminTeamManager />
      <footer className="admin-audit-footer"><span>Current role model: moderator / admin. Additional hierarchy roles are not active.</span><a href="/admin/settings">Review governance register →</a></footer>
    </section>
  </main>;
}
