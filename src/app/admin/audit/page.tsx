"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuditEntry = {
  id: string;
  report_id: string;
  reviewer_id: string;
  action: string;
  note: string | null;
  created_at: string;
  checklist: Record<string, unknown> | null;
};

const actions = ["all", "pending", "under_review", "needs_information", "approved", "rejected"];
const label = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const formatDate = (value: string) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const shortId = (value: string) => value.slice(0, 8);

export default function AdminAuditPage() {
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
      const { data: access, error: accessError } = await supabase.rpc("has_moderator_access");
      if (accessError) throw accessError;
      if (!access) { setAllowed(false); return; }
      accessVerified = true;
      setAllowed(true);
      const { data, error: queryError } = await supabase
        .from("community_report_reviews")
        .select("id,report_id,reviewer_id,action,note,created_at,checklist")
        .order("created_at", { ascending: false })
        .limit(100);
      if (queryError) throw queryError;
      setEntries((data ?? []) as unknown as AuditEntry[]);
    } catch (cause) {
      if (!accessVerified) setAllowed(false);
      setError(cause instanceof Error ? cause.message : "Could not load the moderation audit history.");
      setEntries([]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== "all" && entry.action !== filter) return false;
      if (!query) return true;
      return [entry.report_id, entry.reviewer_id, entry.action, entry.note ?? "", String(entry.checklist?.rationale ?? "")]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [entries, filter, search]);

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><span className="admin-brand-mark">S</span><p className="admin-kicker">SAFEPATH ADMIN</p><h1>Moderator access required</h1><p>This audit workspace is restricted to assigned moderators and administrators.</p>{error && <p className="admin-alert error" role="alert">{error}</p>}<Link href="/" className="admin-button secondary">Return to map</Link></section></main>;

  return <main className="admin-shell">
    <aside className="admin-rail">
      <Link href="/" className="admin-brand"><span className="admin-brand-mark">S</span><span><strong>SafeRoute</strong><small>Admin console</small></span></Link>
      <nav aria-label="Admin navigation">
        <Link href="/admin" className="admin-nav-item">▦ <span>Overview</span></Link>
        <Link href="/admin/reports" className="admin-nav-item">▤ <span>Moderation queue</span></Link>
        <Link href="/admin/scoring" className="admin-nav-item">◈ <span>Scoring Lab</span></Link>
        <span className="admin-nav-item active" aria-current="page">≡ <span>Audit log</span></span>
        <Link href="/" className="admin-nav-item">⌂ <span>Map workspace</span></Link>
      </nav>
      <div className="admin-rail-footer"><span className="admin-status-dot" /> Private moderator workspace</div>
    </aside>
    <section className="admin-main">
      <header className="admin-heading">
        <div><p className="admin-kicker">SAFEPATH GOVERNANCE</p><h1>Moderation audit log</h1><p>Immutable status-transition records and their verification snapshots.</p></div>
        <button className="admin-button secondary" type="button" onClick={() => void load()} disabled={loading}>Refresh history</button>
      </header>
      <section className="admin-audit-notice"><strong>Audit scope</strong><p>This view contains moderation review records available through the moderator role, limited to the latest 100 events. Private escalation, conflict/recusal and evidence-access audit records remain in restricted database storage and are not exposed here.</p></section>
      {error && <p className="admin-alert error" role="alert">{error}</p>}
      <section className="admin-panel admin-audit-panel">
        <div className="admin-panel-heading"><h2>Review events</h2><span>{entries.length} loaded · newest first</span></div>
        <div className="admin-audit-toolbar">
          <label className="admin-audit-search"><span>Search IDs, reviewer or rationale</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search audit history…" /></label>
          <label className="admin-audit-filter"><span>Action</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{actions.map((action) => <option key={action} value={action}>{action === "all" ? "All actions" : label(action)}</option>)}</select></label>
        </div>
        {visible.length ? <div className="admin-audit-list">
          {visible.map((entry) => <article className="admin-audit-entry" key={entry.id}>
            <div className="admin-audit-entry-head"><div><span className={`admin-status-pill ${entry.action}`}>{label(entry.action)}</span><time dateTime={entry.created_at}>{formatDate(entry.created_at)}</time></div><span className="admin-audit-id">Event {shortId(entry.id)}</span></div>
            <div className="admin-audit-meta"><span>Report <strong>{shortId(entry.report_id)}</strong></span><span>Reviewer <strong>{shortId(entry.reviewer_id)}</strong></span></div>
            {entry.note && <p className="admin-audit-note">{entry.note}</p>}
            {typeof entry.checklist?.rationale === "string" && entry.checklist.rationale && <p className="admin-audit-rationale"><strong>Verification rationale:</strong> {entry.checklist.rationale}</p>}
            <details className="admin-audit-details"><summary>Verification snapshot</summary><dl>
              <div><dt>Source basis</dt><dd>{String(entry.checklist?.first_hand_basis ?? "Not recorded")}</dd></div>
              <div><dt>Time checked / verified</dt><dd>{String(entry.checklist?.time_checked ?? "—")} / {String(entry.checklist?.time_verified ?? "—")}</dd></div>
              <div><dt>Location checked / verified</dt><dd>{String(entry.checklist?.location_checked ?? "—")} / {String(entry.checklist?.location_verified ?? "—")}</dd></div>
              <div><dt>Corroboration</dt><dd>{String(entry.checklist?.corroboration ?? "Not recorded")}</dd></div>
              <div><dt>Privacy / evidence reviewed</dt><dd>{String(entry.checklist?.privacy_reviewed ?? "—")} / {String(entry.checklist?.evidence_reviewed ?? "—")}</dd></div>
            </dl></details>
          </article>)}
        </div> : <div className="admin-empty"><strong>{entries.length ? "No matching events" : "No review events available"}</strong><p>{entries.length ? "Try another action or search term." : "Review history will appear here after a moderator records a status transition."}</p></div>}
      </section>
      <footer className="admin-audit-footer"><span>Showing at most 100 review events. This is not a complete security-event export.</span><Link href="/admin">← Back to overview</Link></footer>
    </section>
  </main>;
}
