import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminSyntheticModeSetting from "@/components/admin-synthetic-mode-setting";

export const dynamic = "force-dynamic";

const controls = [
  { title: "Moderator access", state: "Enforced", detail: "Only accounts with the required staff permissions can open restricted review tools." },
  { title: "Conflict of interest checks", state: "Enforced", detail: "A moderator who reports a conflict cannot review the affected report or access its restricted evidence." },
  { title: "Private evidence access", state: "Enforced", detail: "Restricted evidence requires a fresh permission check. Access is recorded for accountability." },
  { title: "Review history", state: "Enforced", detail: "Report decisions keep a record of the reviewer, action, time and review note." },
  { title: "Escalated report handling", state: "Enforced", detail: "Escalation requires an authorised action and a reason. It does not send emergency services or guarantee a response." },
  { title: "Detailed staff roles", state: "Migration pending", detail: "The expanded staff-role and permission model is not fully available yet. Existing access checks remain in force." },
  { title: "Two-person approval for privileged access", state: "Migration pending", detail: "A separate authorised staff member must approve privileged role changes once this workflow is fully enabled." },
  { title: "Data retention schedule", state: "Not configured", detail: "A centrally managed retention schedule and automated enforcement are not currently available." },
  { title: "Platform configuration", state: "Not configured", detail: "A managed settings register is not available. Provider keys and other secrets are kept outside this page." },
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

      <header className="admin-heading">
        <div><p className="admin-kicker">PLATFORM SETTINGS</p><h1>Settings</h1><p>Review the safeguards currently in place and see which settings are not yet available.</p></div>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Platform safeguards</strong><span>This page explains current safeguards. It does not change staff permissions, data retention or provider settings.</span></aside>
      <AdminSyntheticModeSetting />
      <section className="admin-verification-metrics">
        <article><span>Safeguards in place</span><strong>{enforced}</strong><small>Currently active controls</small></article>
        <article><span>Not yet available</span><strong>{pending}</strong><small>Controls that still need to be built</small></article>
      </section>
      <section className="admin-panel admin-governance-panel">
        <div className="admin-panel-heading"><h2>Safeguard status</h2><span>Current availability</span></div>
        <div className="admin-governance-list">
          {controls.map((item) => <article key={item.title}>
            <div><strong>{item.title}</strong><p>{item.detail}</p></div>
            <span className={item.state === "Enforced" ? "admin-governance-state enforced" : "admin-governance-state pending"}>{item.state}</span>
          </article>)}
        </div>
      </section>
      <section className="admin-panel admin-governance-panel">
        <div className="admin-panel-heading"><h2>Important security notes</h2><span>Protecting SafePath</span></div>
        <ul>
          <li>Service credentials, map provider keys and other secrets must remain in protected server-side configuration.</li>
          <li>Staff access changes must be approved through the authorised access process. Account suspension requires a separate permission-controlled workflow.</li>
          <li>Changes affecting private evidence, personal information or retention require an approved policy and controlled implementation.</li>
          <li>Approving a community report is a publication decision. It does not independently prove that an incident occurred.</li>
        </ul>
      </section>
      <footer className="admin-audit-footer"><span>Settings changes are limited to the controls shown above.</span><Link href="/admin/audit">View review history →</Link></footer>
    </section>
  </main>;
}
