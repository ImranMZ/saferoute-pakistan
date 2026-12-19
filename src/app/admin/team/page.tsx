import AdminNavigation from "@/components/admin-navigation";
import AdminTeamManager from "@/components/admin-team-manager";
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
        <div><p className="admin-kicker">ACCESS GOVERNANCE</p><h1>Team & permissions</h1><p>Manage privileged role changes through an auditable, two-person approval workflow.</p></div>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Private identity boundary</strong><span>The role registry and approval records remain in the private database schema. This workspace uses Auth UUIDs only; it does not expose staff emails, profile details or a general account directory.</span></aside>
      <div className="admin-team-grid">
        <article className="admin-panel"><p className="admin-kicker">EXISTING DATABASE ROLE</p><h2>Moderator</h2><p>Can access the moderation workspaces, subject to report-level recusal and evidence-access checks.</p><span className="admin-team-state">Supported role</span></article>
        <article className="admin-panel"><p className="admin-kicker">EXISTING DATABASE ROLE</p><h2>Admin</h2><p>Can access moderator workspaces and the separate administrator-only role governance functions.</p><span className="admin-team-state">Supported role · admin gate migration pending</span></article>
      </div>
      <AdminTeamManager />
      <footer className="admin-audit-footer"><span>Current role model: moderator / admin. Additional hierarchy roles are not active.</span><a href="/admin/settings">Review governance register →</a></footer>
    </section>
  </main>;
}
