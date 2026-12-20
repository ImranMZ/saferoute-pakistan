"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import AdminNavigation from "@/components/admin-navigation";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { readSyntheticWorkspace, updateSyntheticAdminReport } from "@/lib/synthetic/workspace";

type Status = "pending" | "under_review" | "needs_information" | "approved" | "rejected";
type QueueFilter = Status | "all" | "review_due";
type Checklist = { first_hand_basis: "first_hand" | "direct_witness" | "third_party" | "unknown"; time_checked: boolean; time_verified: boolean; location_checked: boolean; location_verified: boolean; corroboration: "independent" | "single_source" | "conflicting" | "none"; privacy_reviewed: boolean; evidence_reviewed: boolean; rationale: string };
const emptyChecklist: Checklist = { first_hand_basis: "unknown", time_checked: false, time_verified: false, location_checked: false, location_verified: false, corroboration: "none", privacy_reviewed: false, evidence_reviewed: false, rationale: "" };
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
  review_checklist: Checklist;
  serious_case: boolean;
  escalation_status: "none" | "open" | "acknowledged" | "resolved";
  escalation_reason: string | null;
  escalated_at: string | null;
};
type Review = { id: string; action: string; note: string | null; created_at: string; reviewer_id: string; checklist: Checklist };
type Evidence = { id: string; content_type: string; byte_size: number; created_at: string };

const statuses: { value: QueueFilter; label: string }[] = [
  { value: "all", label: "All reports" },
  { value: "review_due", label: "Needs re-review" },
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
  const { enabled: syntheticMode, adminReports: syntheticReports, dataLoading: syntheticLoading, dataError: syntheticError } = useSyntheticData();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [queueSearch, setQueueSearch] = useState("");
  const [queueSort, setQueueSort] = useState<"oldest" | "newest" | "serious">("serious");
  const [conflictReason, setConflictReason] = useState("");
  const [escalationReason, setEscalationReason] = useState("");
  const [canReviewSelected, setCanReviewSelected] = useState(false);
  const [note, setNote] = useState("");
  const [decision, setDecision] = useState<Status>("under_review");
  const [checklist, setChecklist] = useState<Checklist>(emptyChecklist);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [evidenceLoadFailed, setEvidenceLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selected = useMemo(() => reports.find((report) => report.id === selectedId) ?? null, [reports, selectedId]);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    let accessVerified = false;
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) { setAllowed(false); return; }
      const { data: access, error: accessError } = await supabase.rpc("has_moderator_access");
      if (accessError) throw accessError;
      if (!access) { setAllowed(false); return; }
      accessVerified = true;
      setAllowed(true);
      if (syntheticMode) { if (syntheticLoading) return; if (syntheticError) throw new Error(syntheticError); const rows: Report[] = syntheticReports.map((r) => ({ id:r.id,category:r.category,description:r.scenario,latitude:r.latitude,longitude:r.longitude,occurred_at:r.incident_date,created_at:r.incident_date,status:r.status,reviewed_at:r.reviewed_at,review_note:r.review_note,expires_at:r.expires_at,review_checklist:r.review_checklist as Checklist,serious_case:r.serious_case,escalation_status:r.escalation_status,escalation_reason:r.escalation_reason,escalated_at:r.escalated_at })); const workspace = readSyntheticWorkspace(); const localRows: Report[] = workspace.reports.map((r) => ({ id:r.id,category:r.category,description:r.description,latitude:r.latitude,longitude:r.longitude,occurred_at:r.occurred_at,created_at:r.created_at,status:r.status,reviewed_at:r.status==="pending"?null:r.created_at,review_note:r.review_note,expires_at:null,review_checklist:emptyChecklist,serious_case:false,escalation_status:"none",escalation_reason:null,escalated_at:null,...(workspace.adminReportOverrides[r.id]??{}) } as Report)); const allRows = [...localRows,...rows]; setReports(allRows); setSelectedId((current) => current && allRows.some((row) => row.id === current) ? current : allRows[0]?.id ?? null); return; }
      const { data, error: reportError } = await supabase
        .from("community_reports")
        .select("id,category,description,latitude,longitude,occurred_at,created_at,status,reviewed_at,review_note,expires_at,review_checklist,serious_case,escalation_status,escalation_reason,escalated_at")
        .order("serious_case", { ascending: false }).order("created_at", { ascending: true });
      if (reportError) throw reportError;
      const rows = (data ?? []) as Report[];
      setReports(rows);
      setSelectedId((current) => current && rows.some((row) => row.id === current) ? current : rows[0]?.id ?? null);
    } catch (cause) {
      if (!accessVerified) setAllowed(false);
      setError(cause instanceof Error ? cause.message : "Could not load the moderation queue.");
    } finally {
      setLoading(false);
    }
  }, [syntheticMode, syntheticReports, syntheticLoading, syntheticError]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!selected || !allowed) { setReviews([]); setEvidence([]); return; }
    let active = true;
    setCanReviewSelected(false);
    setEvidenceLoadFailed(false);
    setMessage("");
    if (syntheticMode) { setCanReviewSelected(true); setReviews([{id:"synthetic-review-"+selected.id,action:selected.status,note:"Synthetic training review history. No production record was changed.",created_at:selected.reviewed_at ?? selected.created_at,reviewer_id:"synthetic-moderator",checklist:selected.review_checklist}]); setEvidence([{id:"synthetic-evidence-"+selected.id,content_type:"synthetic/example",byte_size:2048,created_at:selected.created_at}]); setNote(selected.review_note ?? ""); setDecision(selected.status==="approved"||selected.status==="rejected"?"under_review":selected.status); setChecklist({...emptyChecklist,...(selected.review_checklist??{})}); return; }
    const supabase = createSupabaseBrowserClient();
    void (async () => {
      try {
        const { data: permission, error: permissionError } = await supabase.rpc("can_review_community_report", { p_report_id: selected.id });
        if (!active) return;
        if (permissionError) {
          setError("Could not verify permission for this report. Private evidence and review history remain hidden.");
          setReviews([]);
          setEvidence([]);
          setEvidenceLoadFailed(false);
          return;
        }
        const permitted = Boolean(permission);
        setCanReviewSelected(permitted);
        if (!permitted) {
          setReviews([]);
          setEvidence([]);
          setEvidenceLoadFailed(false);
          setMessage("You are recused from this report or do not have permission to review it. Private evidence and review history are hidden.");
          return;
        }
        const [reviewResult, evidenceResult] = await Promise.all([
          supabase.from("community_report_reviews").select("id,action,note,created_at,reviewer_id,checklist").eq("report_id", selected.id).order("created_at", { ascending: false }),
          supabase.from("community_report_evidence").select("id,content_type,byte_size,created_at").eq("report_id", selected.id).order("created_at", { ascending: true }),
        ]);
        if (!active) return;
        if (reviewResult.error) setError("Review history could not be loaded. Other report details remain available.");
        else setReviews((reviewResult.data ?? []) as Review[]);
        if (evidenceResult.error) {
          setEvidenceLoadFailed(true);
          setError("Private evidence could not be loaded. Review decisions are disabled until evidence access is restored or its absence is confirmed.");
          setEvidence([]);
        } else {
          setEvidenceLoadFailed(false);
          setEvidence((evidenceResult.data ?? []) as Evidence[]);
        }
        setNote(selected.review_note ?? "");
        setDecision(selected.status === "approved" || selected.status === "rejected" ? "under_review" : selected.status);
        setChecklist({ ...emptyChecklist, ...(selected.review_checklist ?? {}) });
      } catch {
        if (!active) return;
        setCanReviewSelected(false);
        setReviews([]);
        setEvidence([]);
        setEvidenceLoadFailed(false);
        setError("Could not verify report permissions. Private evidence and review history remain hidden.");
      }
    })();
    return () => { active = false; };
  }, [selected, allowed, syntheticMode]);

  const queueCounts = useMemo(() => {
    const isDue = (report: Report) => report.status === "approved" && !!report.expires_at && new Date(report.expires_at).getTime() <= Date.now();
    return {
      waiting: reports.filter((report) => ["pending", "under_review", "needs_information"].includes(report.status)).length,
      pending: reports.filter((report) => report.status === "pending").length,
      serious: reports.filter((report) => report.serious_case && report.escalation_status !== "resolved").length,
      reviewDue: reports.filter(isDue).length,
      escalated: reports.filter((report) => report.escalation_status === "open" || report.escalation_status === "acknowledged").length,
    };
  }, [reports]);

  const visibleReports = useMemo(() => {
    const query = queueSearch.trim().toLowerCase();
    const filtered = reports.filter((report) => {
      const due = report.status === "approved" && !!report.expires_at && new Date(report.expires_at).getTime() <= Date.now();
      const matchesStatus = filter === "review_due" ? due
        : filter === "all" ? ["pending", "under_review", "needs_information"].includes(report.status) || due
        : report.status === filter;
      const searchable = [report.category, report.description, report.id, report.latitude.toFixed(5), report.longitude.toFixed(5)].join(" ").toLowerCase();
      return matchesStatus && (!query || searchable.includes(query));
    });
    return filtered.sort((a, b) => {
      if (queueSort === "serious") {
        const priority = Number(b.serious_case && b.escalation_status !== "resolved") - Number(a.serious_case && a.escalation_status !== "resolved");
        if (priority) return priority;
      }
      const aTime = new Date(a.created_at).getTime();
      const bTime = new Date(b.created_at).getTime();
      return queueSort === "newest" ? bTime - aTime : aTime - bTime;
    });
  }, [reports, filter, queueSearch, queueSort]);

  async function declareConflict() {
    if (!selected) return;
    if (syntheticMode) { updateSyntheticAdminReport(selected.id, { review_note: `Conflict declared in sample workflow: ${conflictReason.trim()}` }, "conflict_declared", conflictReason.trim()); setCanReviewSelected(false); setMessage("Sample conflict recorded. This report is now marked recused in the local simulation; no production record changed."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: rpcError } = await supabase.rpc("report_community_report_conflict", {
        p_report_id: selected.id, p_reason: conflictReason,
      });
      if (rpcError) throw rpcError;
      setCanReviewSelected(false);
      setMessage("Conflict declared. You are recused from this report and cannot review its evidence or make decisions.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not record the conflict.");
    } finally { setBusy(false); }
  }

  async function updateEscalation(action: "escalate" | "acknowledge" | "resolve") {
    if (!selected) return;
    if (syntheticMode) { const nextStatus = action === "escalate" ? "open" : action === "acknowledge" ? "acknowledged" : "resolved"; const patch = { escalation_status: nextStatus, escalation_reason: action === "escalate" ? escalationReason.trim() || "Sample escalation for workflow testing." : selected.escalation_reason, escalated_at: action === "escalate" ? new Date().toISOString() : selected.escalated_at }; updateSyntheticAdminReport(selected.id, patch, `escalation_${action}`, escalationReason.trim() || null); setReports(current => current.map(row => row.id === selected.id ? { ...row, ...patch } : row)); setEscalationReason(""); setMessage(`Sample escalation ${action} recorded. No dispatch or production update occurred.`); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: rpcError } = await supabase.rpc("set_community_report_escalation", {
        p_report_id: selected.id, p_action: action, p_reason: escalationReason,
      });
      if (rpcError) throw rpcError;
      setEscalationReason("");
      setMessage(action === "escalate" ? "Serious case escalated and recorded." : `Escalation ${action}d and recorded.`);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update the escalation.");
    } finally { setBusy(false); }
  }

  async function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (syntheticMode) { if (!selected) return; const reviewedAt = new Date().toISOString(); const patch = { status: decision, review_note: note.trim() || null, reviewed_at: reviewedAt, expires_at: decision === "approved" ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null, review_checklist: checklist }; updateSyntheticAdminReport(selected.id, patch, decision, note.trim() || null); setReports(current => current.map(row => row.id === selected.id ? { ...row, ...patch } as Report : row)); setReviews(current => [{ id: `local-${Date.now()}`, action: decision, note: note.trim() || null, created_at: reviewedAt, reviewer_id: "local-sample-moderator", checklist }, ...current]); setMessage("Sample review decision saved locally and added to the simulated audit trail. No production record changed."); return; }
    if (!selected) return;
    if (evidenceLoadFailed) {
      setError("Review decision is unavailable until private evidence can be checked.");
      return;
    }
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: updateError } = await supabase.from("community_reports").update({
        status: decision,
        review_note: note.trim() || null,
        expires_at: decision === "approved" ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null,
        review_checklist: checklist,
      }).eq("id", selected.id).select("id").single();
      if (updateError) throw updateError;
      if (!data) throw new Error("The report was not updated. Refresh your access and try again.");
      setMessage("Review decision saved and added to the audit history.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the review decision.");
    } finally { setBusy(false); }
  }

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Loading moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><span className="admin-brand-mark">S</span><p className="admin-kicker">SAFEPATH ADMIN</p><h1>Moderator access required</h1><p>This workspace is restricted to assigned moderators and administrators. Community accounts cannot access private reports or review history.</p>{error && <p className="admin-alert error" role="alert">{error}</p>}<Link href="/" className="admin-button secondary">Return to map</Link></section></main>;

  return (
    <main className="admin-shell">
      <AdminNavigation />

      <section className="admin-main">

        <header className="admin-heading">
          <div><p className="admin-kicker">REPORTS · {syntheticMode ? "SAMPLE DATA MODE" : "LIVE DATA"}</p><h1>Reports</h1><p>{syntheticMode ? "Explore fictional reports and simulated review history. Actions cannot change production records." : "Review community submissions and decide whether they can be published. Approval does not independently confirm that an incident occurred."}</p></div>
          <span className="admin-demo-badge">{syntheticMode ? "Synthetic training records · read-only" : "Live database"}</span>
        </header>

        {error && <p className="admin-alert error" role="alert">{error}</p>}
        {message && <p className="admin-alert success" role="status">{message}</p>}

        <div className="admin-workspace">
          <section className="admin-panel queue-panel">
            <div className="admin-panel-heading"><div><p className="admin-kicker">INCOMING REPORTS</p><h2>Review queue</h2></div><strong>{queueCounts.waiting} waiting</strong></div>
            <div className="admin-queue-summary" aria-label="Queue summary">
              <div><strong>{queueCounts.pending}</strong><span>Pending</span></div>
              <div><strong>{queueCounts.serious}</strong><span>Serious open</span></div>
              <div><strong>{queueCounts.escalated}</strong><span>Escalated</span></div>
              <div><strong>{queueCounts.reviewDue}</strong><span>Needs re-review</span></div>
            </div>
            <label className="admin-queue-search"><span>Search reports</span><input type="search" value={queueSearch} onChange={(event) => setQueueSearch(event.target.value)} placeholder="Category, description, report ID or coordinates" /></label>
            <div className="admin-queue-tools">
              <div className="admin-filters" role="group" aria-label="Filter reports">
                {statuses.map((item) => <button key={item.value} type="button" className={filter === item.value ? "selected" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}
              </div>
              <label className="admin-queue-sort">Sort
                <select value={queueSort} onChange={(event) => setQueueSort(event.target.value as typeof queueSort)}>
                  <option value="serious">Priority first</option><option value="oldest">Oldest first</option><option value="newest">Newest first</option>
                </select>
              </label>
            </div>
            {loading ? <p className="admin-empty" role="status">Loading reports…</p> : visibleReports.length === 0 ? <div className="admin-empty"><strong>{queueSearch ? "No matching reports" : "No reports in this view"}</strong><p>{queueSearch ? "Try a different search phrase or clear the search field." : (syntheticMode ? "No synthetic records match this filter." : "New community submissions will appear here after they are received.")}</p>{queueSearch && <button type="button" className="admin-button secondary" onClick={() => setQueueSearch("")}>Clear search</button>}</div> : (
              <div className="admin-report-list">
                {visibleReports.map((report) => <button type="button" key={report.id} onClick={() => { setSelectedId(report.id); setMessage(""); }} className={selectedId === report.id ? "admin-report selected" : "admin-report"}>
                  <span className="admin-report-copy"><strong>{label(report.category)}</strong><small>Submitted {date(report.created_at)}</small><small>Observed {date(report.occurred_at)}</small><small>{report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}</small></span>
                  <span className="admin-report-badges"><span className={"admin-status-pill " + report.status}>{report.status === "approved" && report.expires_at && new Date(report.expires_at).getTime() <= Date.now() ? "Needs re-review" : label(report.status)}</span>{report.serious_case && <span className="admin-status-pill rejected">Serious</span>}{report.escalation_status !== "none" && <span className="admin-status-pill">{label(report.escalation_status)}</span>}</span>
                </button>)}
              </div>
            )}
          </section>

          <section className="admin-panel detail-panel">
            {selected ? <>
              <div className="admin-panel-heading"><div><p className="admin-kicker">REPORT DETAIL</p><h2>{label(selected.category)}</h2><p className="admin-detail-id">Reference {selected.id}</p></div><span className={"admin-status-pill " + selected.status}>{label(selected.status)}</span></div>
              <p className="admin-description">{selected.description}</p>
              <div className="admin-review-boundary" role="note"><strong>Moderation is not incident verification.</strong><span>A report decision records a human review of this submission. Approval does not independently verify the incident, confirm current conditions, or automatically publish a public safety indicator.</span></div>
              <div className="admin-detail-grid"><div><small>Observed</small><strong>{date(selected.occurred_at)}</strong></div><div><small>Submitted</small><strong>{date(selected.created_at)}</strong></div><div><small>Coordinates</small><strong>{selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}</strong></div><div><small>Expiry</small><strong>{date(selected.expires_at)}</strong></div></div>
              <div className="admin-subsection"><h3>Case controls</h3>
                <p><strong>{selected.serious_case ? "Serious case" : "Standard case"}</strong> · Escalation: {label(selected.escalation_status)}</p>
                {selected.escalation_reason && <p>{selected.escalation_reason}</p>}
                {canReviewSelected && <div className="admin-escalation-controls">
                  <label htmlFor="escalation-reason">Escalation / action rationale (minimum 20 characters)</label>
                  <textarea id="escalation-reason" rows={2} maxLength={1000} value={escalationReason} onChange={(event) => setEscalationReason(event.target.value)} placeholder="Explain why this needs urgent specialist attention or record the follow-up." />
                  {selected.escalation_status === "none" ? <button type="button" className="admin-button" disabled={busy || escalationReason.trim().length < 20} onClick={() => void updateEscalation("escalate")}>Escalate serious case</button> : selected.escalation_status === "open" ? <><button type="button" className="admin-button secondary" disabled={busy || escalationReason.trim().length < 20} onClick={() => void updateEscalation("acknowledge")}>Acknowledge escalation</button><button type="button" className="admin-button secondary" disabled={busy || escalationReason.trim().length < 20} onClick={() => void updateEscalation("resolve")}>Resolve escalation</button></> : selected.escalation_status === "acknowledged" ? <button type="button" className="admin-button secondary" disabled={busy || escalationReason.trim().length < 20} onClick={() => void updateEscalation("resolve")}>Resolve escalation</button> : null}
                </div>}
                <div className="admin-escalation-controls"><label htmlFor="conflict-reason">Conflict of interest / recusal (minimum 20 characters)</label><textarea id="conflict-reason" rows={2} maxLength={1000} value={conflictReason} onChange={(event) => setConflictReason(event.target.value)} placeholder="Declare any personal, financial, or other conflict related to this report." /><button type="button" className="admin-button secondary" disabled={busy || conflictReason.trim().length < 20 || !canReviewSelected} onClick={() => void declareConflict()}>Declare conflict and recuse</button>{!canReviewSelected && <small>You are recused from this case or do not have review permission.</small>}</div>
              </div>
              <div className="admin-subsection"><h3>Private evidence</h3>{canReviewSelected && evidence.length ? evidence.map((file) => <div className="admin-evidence" key={file.id}><span>{file.content_type}</span><small>{(file.byte_size / 1024).toFixed(0)} KB · {date(file.created_at)}</small>{syntheticMode ? <span className="admin-note">Fictional evidence placeholder · no uploaded file</span> : <a className="admin-button secondary" href={`/api/admin/reports/${selected.id}/evidence/${file.id}`} target="_blank" rel="noopener noreferrer">Open securely · 60 sec link</a>}</div>) : !canReviewSelected ? <p>Evidence is hidden while you are recused from this report.</p> : <p>No attachments submitted.</p>}<small>Only unconflicted moderators can open these files. Every successful access is logged; links expire after 60 seconds and are never public.</small></div>
              {canReviewSelected && <form className="admin-review-form" onSubmit={submitDecision}>
                <h3>Review decision</h3>
                <label htmlFor="review-decision">Update status</label>
                <select id="review-decision" value={decision} onChange={(event) => setDecision(event.target.value as Status)}>
                  {actions.map((action) => <option key={action.value} value={action.value}>{action.label}</option>)}
                </select>
                <fieldset className="admin-subsection" style={{ border: 0, padding: 0, margin: "16px 0" }}>
                  <legend><h3>Verification checklist</h3></legend>
                  <label htmlFor="first-hand-basis">Source basis</label>
                  <select id="first-hand-basis" value={checklist.first_hand_basis} onChange={(event) => setChecklist((current) => ({ ...current, first_hand_basis: event.target.value as Checklist["first_hand_basis"] }))}>
                    <option value="unknown">Unknown / not established</option><option value="first_hand">First-hand observation</option><option value="direct_witness">Direct witness</option><option value="third_party">Third-party account</option>
                  </select>
                  <label><input type="checkbox" checked={checklist.time_checked} onChange={(event) => setChecklist((current) => ({ ...current, time_checked: event.target.checked }))} /> Time information checked</label>
                  <label><input type="checkbox" checked={checklist.time_verified} onChange={(event) => setChecklist((current) => ({ ...current, time_verified: event.target.checked }))} /> Time independently verified</label>
                  <label><input type="checkbox" checked={checklist.location_checked} onChange={(event) => setChecklist((current) => ({ ...current, location_checked: event.target.checked }))} /> Location information checked</label>
                  <label><input type="checkbox" checked={checklist.location_verified} onChange={(event) => setChecklist((current) => ({ ...current, location_verified: event.target.checked }))} /> Location independently verified</label>
                  <label htmlFor="corroboration">Corroboration</label>
                  <select id="corroboration" value={checklist.corroboration} onChange={(event) => setChecklist((current) => ({ ...current, corroboration: event.target.value as Checklist["corroboration"] }))}>
                    <option value="none">None</option><option value="single_source">Single source</option><option value="independent">Independent corroboration</option><option value="conflicting">Conflicting accounts</option>
                  </select>
                  <label><input type="checkbox" checked={checklist.privacy_reviewed} onChange={(event) => setChecklist((current) => ({ ...current, privacy_reviewed: event.target.checked }))} /> Privacy and identifying details reviewed</label>
                  <label><input type="checkbox" checked={checklist.evidence_reviewed} onChange={(event) => setChecklist((current) => ({ ...current, evidence_reviewed: event.target.checked }))} /> Submitted evidence reviewed (or confirmed absent)</label>
                  <label htmlFor="verification-rationale">Moderator rationale <span>(required for approve/reject, 20–2,000 characters)</span></label>
                  <textarea id="verification-rationale" rows={3} maxLength={2000} value={checklist.rationale} onChange={(event) => setChecklist((current) => ({ ...current, rationale: event.target.value }))} placeholder="Explain what was checked, what remains uncertain, and why this decision is appropriate." />
                </fieldset>
                <label htmlFor="review-note">Additional internal note <span>(optional, max 1,000 characters)</span></label>
                <textarea id="review-note" rows={3} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Record the reason for this decision. Avoid unnecessary personal information." />
                {decision === "approved" && <p className="admin-note">Approval is time-limited to 30 days by default. It does not automatically publish a public safety indicator.</p>}
                <button className="admin-button" type="submit" disabled={busy || evidenceLoadFailed}>{busy ? "Saving…" : evidenceLoadFailed ? "Evidence unavailable" : "Save review decision"}</button>
              </form>}
              <div className="admin-subsection"><h3>Review history</h3>{reviews.length ? reviews.map((review) => <div className="admin-history-item" key={review.id}><strong>{label(review.action)}</strong><small>{date(review.created_at)} · Reviewer {review.reviewer_id.slice(0, 8)}…</small>{review.note && <p>{review.note}</p>}{review.checklist?.rationale && <p><strong>Verification:</strong> {review.checklist.rationale}</p>}<small>Source: {label(review.checklist?.first_hand_basis ?? "unknown")} · Corroboration: {label(review.checklist?.corroboration ?? "none")}</small></div>) : <p>No review actions recorded yet.</p>}</div>
            </> : <div className="admin-empty detail-empty"><strong>Select a report</strong><p>Choose a report from the queue to inspect its details and review history.</p></div>}
          </section>
        </div>
      </section>
    </main>
  );
}
