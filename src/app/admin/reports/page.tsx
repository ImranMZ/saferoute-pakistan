"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Status = "pending" | "under_review" | "needs_information" | "approved" | "rejected";
type Report = {
  id: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  occurred_at: string | null;
  created_at: string;
  status: Status;
  reviewed_at: string | null;
  review_note: string | null;
  expires_at: string | null;
};
type Review = { id: string; action: string; note: string | null; created_at: string; reviewer_id: string };
type Evidence = { id: string; content_type: string; byte_size: number; created_at: string };

const statuses: { value: Status | "all"; label: string }[] = [
  { value: "all", label: "All waiting" },
  { value: "pending", label: "Pending" },
  { value: "under_review", label: "Under review" },
  { value: "needs_information", label: "Needs information" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];
const actions: { value: Status; label: string }[] = [
  { value: "under_review", label: "Mark under review" },
  { value: "needs_information", label: "Request information" },
  { value: "approved", label: "Approve report" },
  { value: "rejected", label: "Reject report" },
];
const label = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const date = (value: string | null) => value ? new Date(value).toLocaleString() : "Not provided";

export default function ModerationQueuePage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [note, setNote] = useState("");
  const [decision, setDecision] = useState<Status>("under_review");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selected = useMemo(() => reports.find((report) => report.id === selectedId) ?? null, [reports, selectedId]);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) { setAllowed(false); return; }
      const { data: access, error: accessError } = await supabase.rpc("has_moderator_access");
      if (accessError) throw accessError;
      if (!access) { setAllowed(false); return; }
      setAllowed(true);
      const { data, error: reportError } = await supabase
        .from("community_reports")
        .select("id,category,description,latitude,longitude,occurred_at,created_at,status,reviewed_at,review_note,expires_at")
        .order("created_at", { ascending: true });
      if (reportError) throw reportError;
      const rows = (data ?? []) as Report[];
      setReports(rows);
      setSelectedId((current) => current && rows.some((row) => row.id === current) ? current : rows[0]?.id ?? null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load the moderation queue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!selected || !allowed) { setReviews([]); setEvidence([]); return; }
    let active = true;
    const supabase = createSupabaseBrowserClient();
    Promise.all([
      supabase.from("community_report_reviews").select("id,action,note,created_at,reviewer_id").eq("report_id", selected.id).order("created_at", { ascending: false }),
      supabase.from("community_report_evidence").select("id,content_type,byte_size,created_at").eq("report_id", selected.id).order("created_at", { ascending: true }),
    ]).then(([reviewResult, evidenceResult]) => {
      if (!active) return;
      if (reviewResult.error) setError(reviewResult.error.message);
      else setReviews((reviewResult.data ?? []) as Review[]);
      if (evidenceResult.error) setError(evidenceResult.error.message);
      else setEvidence((evidenceResult.data ?? []) as Evidence[]);
      setNote(selected.review_note ?? "");
      setDecision(selected.status === "approved" || selected.status === "rejected" ? "under_review" : selected.status);
    });
    return () => { active = false; };
  }, [selected, allowed]);

  const visibleReports = useMemo(() => reports.filter((report) => filter === "all" ? report.status === "pending" || report.status === "under_review" || report.status === "needs_information" : report.status === filter), [reports, filter]);

  async function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: updateError } = await supabase.from("community_reports").update({
        status: decision,
        review_note: note.trim() || null,
        expires_at: decision === "approved" ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null,
      }).eq("id", selected.id).select("id").single();
      if (updateError) throw updateError;
      if (!data) throw new Error("The report was not updated. Refresh your access and try again.");
      setMessage("Review decision saved and added to the audit history.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the review decision.");
    } finally { setBusy(false); }
  }

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state">Loading moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><span className="admin-brand-mark">S</span><p className="admin-kicker">SAFEPATH ADMIN</p><h1>Moderator access required</h1><p>This workspace is restricted to assigned moderators and administrators. Community accounts cannot access private reports or review history.</p><Link href="/" className="admin-button secondary">Return to map</Link></section></main>;

  return (
    <main className="admin-shell">
      <aside className="admin-rail">
        <Link href="/" className="admin-brand"><span className="admin-brand-mark">S</span><span><strong>SafeRoute</strong><small>Admin console</small></span></Link>
        <nav aria-label="Admin navigation">
          <Link href="/" className="admin-nav-item">⌂ <span>Map workspace</span></Link>
          <span className="admin-nav-item active">▤ <span>Moderation queue</span></span>
        </nav>
        <div className="admin-rail-footer"><span className="admin-status-dot" /> Private moderator workspace</div>
      </aside>

      <section className="admin-main">
        <header className="admin-heading">
          <div><p className="admin-kicker">COMMUNITY REVIEW</p><h1>Moderation queue</h1><p>Review private reports before any verified information is considered for publication.</p></div>
          <span className="admin-demo-badge">Live database · No demo records</span>
        </header>

        {error && <p className="admin-alert error" role="alert">{error}</p>}
        {message && <p className="admin-alert success" role="status">{message}</p>}

        <div className="admin-workspace">
          <section className="admin-panel queue-panel">
            <div className="admin-panel-heading"><h2>Needs triage</h2><strong>{reports.filter((r) => ["pending","under_review","needs_information"].includes(r.status)).length} waiting</strong></div>
            <div className="admin-filters" role="group" aria-label="Filter reports">
              {statuses.map((item) => <button key={item.value} type="button" className={filter === item.value ? "selected" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}
            </div>
            {loading ? <p className="admin-empty">Loading reports…</p> : visibleReports.length === 0 ? <div className="admin-empty"><strong>No reports in this view</strong><p>New community submissions will appear here after they are received. No sample incidents are shown.</p></div> : (
              <div className="admin-report-list">
                {visibleReports.map((report) => <button type="button" key={report.id} onClick={() => { setSelectedId(report.id); setMessage(""); }} className={selectedId === report.id ? "admin-report selected" : "admin-report"}>
                  <span className="admin-report-copy"><strong>{label(report.category)}</strong><small>{date(report.occurred_at || report.created_at)}</small><small>{report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}</small></span>
                  <span className={"admin-status-pill " + report.status}>{label(report.status)}</span>
                </button>)}
              </div>
            )}
          </section>

          <section className="admin-panel detail-panel">
            {selected ? <>
              <div className="admin-panel-heading"><div><p className="admin-kicker">REPORT DETAIL</p><h2>{label(selected.category)}</h2></div><span className={"admin-status-pill " + selected.status}>{label(selected.status)}</span></div>
              <p className="admin-description">{selected.description}</p>
              <div className="admin-detail-grid"><div><small>Observed</small><strong>{date(selected.occurred_at)}</strong></div><div><small>Submitted</small><strong>{date(selected.created_at)}</strong></div><div><small>Coordinates</small><strong>{selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}</strong></div><div><small>Expiry</small><strong>{date(selected.expires_at)}</strong></div></div>
              <div className="admin-subsection"><h3>Private evidence</h3>{evidence.length ? evidence.map((file) => <div className="admin-evidence" key={file.id}><span>{file.content_type}</span><small>{(file.byte_size / 1024).toFixed(0)} KB · {date(file.created_at)}</small></div>) : <p>No attachments submitted.</p>}<small>Evidence files remain private; this screen currently shows attachment metadata only.</small></div>
              <form className="admin-review-form" onSubmit={submitDecision}>
                <h3>Review decision</h3>
                <label htmlFor="review-decision">Update status</label>
                <select id="review-decision" value={decision} onChange={(event) => setDecision(event.target.value as Status)}>
                  {actions.map((action) => <option key={action.value} value={action.value}>{action.label}</option>)}
                </select>
                <label htmlFor="review-note">Internal review note <span>(optional, max 1,000 characters)</span></label>
                <textarea id="review-note" rows={3} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Record the reason for this decision. Avoid unnecessary personal information." />
                {decision === "approved" && <p className="admin-note">Approval is time-limited to 30 days by default. It does not automatically publish a public safety indicator.</p>}
                <button className="admin-button" type="submit" disabled={busy}>{busy ? "Saving…" : "Save review decision"}</button>
              </form>
              <div className="admin-subsection"><h3>Review history</h3>{reviews.length ? reviews.map((review) => <div className="admin-history-item" key={review.id}><strong>{label(review.action)}</strong><small>{date(review.created_at)} · Reviewer {review.reviewer_id.slice(0, 8)}…</small>{review.note && <p>{review.note}</p>}</div>) : <p>No review actions recorded yet.</p>}</div>
            </> : <div className="admin-empty detail-empty"><strong>Select a report</strong><p>Choose a report from the queue to inspect its details and review history.</p></div>}
          </section>
        </div>
      </section>
    </main>
  );
}
