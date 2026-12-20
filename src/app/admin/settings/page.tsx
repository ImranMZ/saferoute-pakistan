import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const controls = [
  { title: "Moderator access", state: "Enforced", detail: "Legacy moderation access remains available through the backward-compatible gate. After the Phase 10 migration, workspace-specific capabilities determine access to Verification, Data, Health, Audit and Settings." },
  { title: "Report-level recusal", state: "Enforced", detail: "A moderator who declares a conflict is blocked from reviewing the affected report and its restricted evidence." },
  { title: "Private evidence access", state: "Enforced", detail: "Evidence is delivered through an authorized server endpoint after a fresh permission check; access is recorded separately." },
  { title: "Moderation decision history", state: "Enforced", detail: "Status transitions create append-only review records with actor, action, timestamp and review note." },
  { title: "Escalation workflow", state: "Enforced", detail: "Escalation actions use server/database-side checks and require a reason. This does not create an emergency dispatch service." },
  { title: "Six-role capability matrix", state: "Migration pending", detail: "Phase 10 defines the six roles and private capability matrix. Apply the Phase 10 migration after Phases 7 and 8; workspace gates are being migrated to their named capabilities." },
  { title: "Two-person privileged role approval", state: "Migration pending", detail: "The Phase 8 request/decision workflow is extended in Phase 10 to the six-role model. Super Admin changes require a separate existing Super Admin approver." },
  { title: "Retention and deletion policy", state: "Not configured", detail: "No admin-editable retention schedule or policy enforcement control has been established." },
  { title: "Platform configuration registry", state: "Not configured", detail: "Operational values are not managed through a governed admin settings store. Secrets and provider keys are intentionally not displayed here." },
];

export default async function AdminSettingsPage() {
  const supabase = await createSupabaseServerClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) redirect("/login");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: access, error: accessError } = await (supabase as any).rpc("has_permission", { p_permission: "settings.read" });
  if (accessError || !access) redirect("/admin");

  const enforced = controls.filter((item) => item.state === "Enforced").length;
  const pending = controls.length - enforced;

  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">
      <aside className="admin-review-boundary" role="note"><strong>SYNTHETIC MODE AVAILABLE · SETTINGS</strong><span>Use the isolated training workspace to operate fictional settings data, test workflows and view simulated outcomes. These actions never modify real records or operational systems. <a href="/admin/demo?tab=settings">Open synthetic settings workspace →</a></span></aside>
      
      <header className="admin-heading">
        <div><p className="admin-kicker">SAFEPATH GOVERNANCE</p><h1>Settings & governance</h1><p>Visibility into the controls that currently govern the platform, and the safeguards still to be built.</p></div>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Read-only governance register</strong><span>This workspace documents existing controls. It does not change permissions, retention, provider configuration or platform behavior. No editable controls are exposed until their server-side authorization and audit workflows exist.</span></aside>
      <section className="admin-verification-metrics">
        <article><span>Controls enforced</span><strong>{enforced}</strong><small>Observed in the current source/database design</small></article>
        <article><span>Controls not configured</span><strong>{pending}</strong><small>Gaps requiring a separate implementation</small></article>
      </section>
      <section className="admin-panel admin-governance-panel">
        <div className="admin-panel-heading"><h2>Control register</h2><span>Current implementation</span></div>
        <div className="admin-governance-list">
          {controls.map((item) => <article key={item.title}>
            <div><strong>{item.title}</strong><p>{item.detail}</p></div>
            <span className={item.state === "Enforced" ? "admin-governance-state enforced" : "admin-governance-state pending"}>{item.state}</span>
          </article>)}
        </div>
      </section>
      <section className="admin-panel admin-governance-panel">
        <div className="admin-panel-heading"><h2>Operational boundaries</h2><span>Do not configure in the browser</span></div>
        <ul>
          <li>Supabase service-role credentials, Mapbox tokens and other secrets must remain in server-side environment configuration.</li>
          <li>Role assignment is limited to the Phase 8 two-person moderator/admin workflow; apply its migrations before use. Account suspension still requires a separate server-side permission model and attributable audit events.</li>
          <li>Policy changes affecting evidence, personal data or retention require an approved policy and migration plan before implementation.</li>
          <li>Moderation approval remains a human publication decision, not independent incident verification.</li>
        </ul>
      </section>
      <footer className="admin-audit-footer"><span>Configuration changes are intentionally disabled in this phase.</span><Link href="/admin/audit">Review moderation history →</Link></footer>
    </section>
  </main>;
}
