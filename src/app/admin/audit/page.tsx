"use client";

import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { readSyntheticWorkspace } from "@/lib/synthetic/workspace";

type AuditEntry = {
  id: string;
  report_id: string;
  reviewer_id: string;
  action: string;
  note: string | null;
  created_at: string;
  checklist: Record<string, unknown> | null;
  event_type: string;
};

const actions = ["all", "status_change", "conflict_declared", "escalation", "evidence_access"];
const label = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const formatDate = (value: string) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const shortId = (value: string) => value.slice(0, 8);

export default function AdminAuditPage() {
  const { enabled: syntheticMode, adminReports: syntheticReports, dataLoading: syntheticLoading, dataError: syntheticError } = useSyntheticData();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    let accessVerified = false;
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { setAllowed(false); return; }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: access, error: accessError } = await (supabase as any).rpc("has_permission", { p_permission: "audit.read" });
      if (accessError) throw accessError;
      if (!access) { setAllowed(false); return; }
      accessVerified = true;
      setAllowed(true);
      if (syntheticMode) { if (syntheticLoading) return; if (syntheticError) throw new Error(syntheticError); const generated = syntheticReports.slice(0, 60).map((row, index) => ({ id: "synthetic-audit-" + row.id, report_id: row.id, reviewer_id: "synthetic-moderator-" + ((index % 4) + 1), event_type: "status_change", action: row.status, note: "Generated training event. No production action occurred.", created_at: row.reviewed_at ?? row.incident_date, checklist: row.review_checklist })); const local = readSyntheticWorkspace().audit.map(item => ({ id: item.id, report_id: item.report_id, reviewer_id: item.reviewer_label, event_type: item.action === "conflict_declared" ? "conflict_declared" : item.action.startsWith("escalation_") ? "escalation" : "status_change", action: item.action, note: item.note, created_at: item.created_at, checklist: null })); setEntries([...local, ...generated].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime())); return; }
      // This RPC is deployed through the database migration and is not yet in generated client types.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error: queryError } = await (supabase as any)
        .rpc("get_admin_audit_events", { p_limit: 250, p_offset: 0 });
      if (queryError) throw queryError;
      setEntries((data ?? []).map((row: { event_id: string; report_id: string; actor_id: string; event_type: string; action: string; note: string | null; occurred_at: string; checklist: Record<string, unknown> | null }) => ({ id: row.event_id, report_id: row.report_id, reviewer_id: row.actor_id, event_type: row.event_type, action: row.action, note: row.note, created_at: row.occurred_at, checklist: row.checklist })));
    } catch (cause) {
      if (!accessVerified) setAllowed(false);
      setError(cause instanceof Error ? cause.message : "Could not load the audit history.");
      setEntries([]);
    } finally { setLoading(false); }
  }, [syntheticMode, syntheticReports, syntheticLoading, syntheticError]);

  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== "all" && entry.event_type !== filter) return false;
      if (!query) return true;
      return [entry.report_id, entry.reviewer_id, entry.action, entry.event_type, entry.note ?? "", String(entry.checklist?.rationale ?? "")]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [entries, filter, search]);

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><span className="admin-brand-mark">S</span><p className="admin-kicker">SAFEPATH ADMIN</p><h1>Moderator access required</h1><p>This audit workspace is restricted to assigned moderators and administrators.</p>{error && <p className="admin-alert error" role="alert">{error}</p>}<Link href="/" className="admin-button secondary">Return to map</Link></section></main>;

  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">

      <header className="admin-heading">
        <div><p className="admin-kicker">PLATFORM RECORDS · {syntheticMode ? "SAMPLE DATA MODE" : "LIVE DATA"}</p><h1>Audit history</h1><p>Review report decisions and restricted operational events in one access-controlled timeline.</p></div>
        <button className="admin-button secondary" type="button" onClick={() => void load()} disabled={loading}>Refresh history</button>
      </header>
      <section className="admin-audit-notice"><strong>Audit scope</strong><p>{syntheticMode ? "This is a fictional training timeline. Events are generated from synthetic records and are not production audit events." : "This timeline combines moderation status changes, conflict declarations, escalation actions and private-evidence access metadata."} Private notes and evidence details are hidden unless your role allows access. Reports you are not allowed to review are not shown.</p></section>
      {error && <p className="admin-alert error" role="alert">{error}</p>}
      <section className="admin-panel admin-audit-panel">
        <div className="admin-panel-heading"><h2>Accountability events</h2><span>{entries.length} loaded · newest first</span></div>
        <div className="admin-audit-toolbar">
          <label className="admin-audit-search"><span>Search report, actor or event</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search audit history…" /></label>
          <label className="admin-audit-filter"><span>Action</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{actions.map((action) => <option key={action} value={action}>{action === "all" ? "All actions" : label(action)}</option>)}</select></label>
        </div>
        {visible.length ? <div className="admin-audit-list">
          {visible.map((entry) => <article className="admin-audit-entry" key={entry.id}>
            <div className="admin-audit-entry-head"><div><span className={`admin-status-pill ${entry.action}`}>{label(entry.event_type === "status_change" ? entry.action : entry.event_type)}</span><time dateTime={entry.created_at}>{formatDate(entry.created_at)}</time></div><span className="admin-audit-id">Event {shortId(entry.id)}</span></div>
            <div className="admin-audit-meta"><span>Report <strong>{shortId(entry.report_id)}</strong></span><span>Actor <strong>{shortId(entry.reviewer_id)}</strong></span></div>
            {entry.note && <p className="admin-audit-note">{entry.note}</p>}{entry.event_type !== "status_change" && <p className="admin-audit-rationale">Recorded event metadata only. Private rationale and evidence identifiers are not displayed in this timeline.</p>}
            {entry.event_type === "status_change" && typeof entry.checklist?.rationale === "string" && entry.checklist.rationale && <p className="admin-audit-rationale"><strong>Verification rationale:</strong> {entry.checklist.rationale}</p>}
            {entry.event_type === "status_change" && <details className="admin-audit-details"><summary>Verification snapshot</summary><dl>
              <div><dt>Source basis</dt><dd>{String(entry.checklist?.first_hand_basis ?? "Not recorded")}</dd></div>
              <div><dt>Time checked / verified</dt><dd>{String(entry.checklist?.time_checked ?? "—")} / {String(entry.checklist?.time_verified ?? "—")}</dd></div>
              <div><dt>Location checked / verified</dt><dd>{String(entry.checklist?.location_checked ?? "—")} / {String(entry.checklist?.location_verified ?? "—")}</dd></div>
              <div><dt>Corroboration</dt><dd>{String(entry.checklist?.corroboration ?? "Not recorded")}</dd></div>
              <div><dt>Privacy / evidence reviewed</dt><dd>{String(entry.checklist?.privacy_reviewed ?? "—")} / {String(entry.checklist?.evidence_reviewed ?? "—")}</dd></div>
            </dl></details>}
          </article>)}
        </div> : <div className="admin-empty"><strong>{entries.length ? "No matching events" : "No audit events available"}</strong><p>{entries.length ? "Try another action or search term." : "Audit events will appear here as permitted actions are recorded."}</p></div>}
      </section>
      <footer className="admin-audit-footer"><span>Showing up to 250 permitted events from the available moderation and restricted audit sources. This is not a complete platform security log.</span><Link href="/admin">← Back to overview</Link></footer>
    </section>
  </main>;
}
