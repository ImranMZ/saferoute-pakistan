import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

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
        <div><p className="admin-kicker">ACCESS GOVERNANCE</p><h1>Team & permissions</h1><p>Current authorization boundaries and the controls required before team administration can be enabled.</p></div>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Team roster is intentionally not exposed</strong><span>The role registry lives in the private database schema and denies direct client access. This page does not query or reveal staff identities, email addresses, or account metadata.</span></aside>
      <div className="admin-team-grid">
        <article className="admin-panel"><p className="admin-kicker">EXISTING DATABASE ROLES</p><h2>Moderator</h2><p>Can access the moderation workspaces, subject to report-level recusal and evidence-access checks.</p><span className="admin-team-state">Implemented role</span></article>
        <article className="admin-panel"><p className="admin-kicker">EXISTING DATABASE ROLES</p><h2>Admin</h2><p>Recognized by the existing role registry. Phase 7 adds a distinct database-backed admin check, but role-specific actions and a full permission matrix are still not implemented.</p><span className="admin-team-state">Existing role · separate gate migration pending</span></article>
      </div>
      <section className="admin-panel admin-team-governance">
        <div className="admin-panel-heading"><h2>Governance gaps</h2><span>Not enabled</span></div>
        <ul>
          <li>Separate permissions for role assignment, suspension and account recovery; the new admin-only boolean gate is only a foundation.</li>
          <li>Server-side, append-only audit events for every team and permission change.</li>
          <li>Two-person approval for privileged role grants and removals.</li>
          <li>Named staff roster with verified identities and an accountable owner.</li>
          <li>Distinct senior moderator, data reviewer and read-only auditor roles.</li>
        </ul>
        <p className="admin-note">No role editor, invitation control or fabricated team members are shown. These changes require a reviewed database migration, server-side authorization rules and an auditable approval workflow.</p>
      </section>
      <footer className="admin-audit-footer"><span>Current authorization model: moderator / admin only.</span><Link href="/admin">← Back to overview</Link></footer>
    </section>
  </main>;
}
