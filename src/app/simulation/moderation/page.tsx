"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { markSimulatedEvidenceReviewed, readSyntheticWorkspace, updateSimulatedReport, type SimulatedReport, type SyntheticAuditEntry } from "@/lib/synthetic/workspace";

const statuses: SimulatedReport["status"][] = ["under_review", "needs_information", "approved", "rejected"];

export default function SimulationModerationPage() {
  const { enabled, records: datasetRecords, dataLoading } = useSyntheticData();
  const [reports, setReports] = useState<SimulatedReport[]>([]);
  const [audit, setAudit] = useState<SyntheticAuditEntry[]>([]);
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<SimulatedReport["status"]>("under_review");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(() => {
    const workspace = readSyntheticWorkspace();
    setReports(workspace.reports);
    setAudit(workspace.audit);
    setSelected((current) => current && workspace.reports.some((report) => report.id === current)
      ? current
      : workspace.reports[0]?.id ?? "");
  }, []);

  useEffect(() => {
    refresh();
    const sync = () => refresh();
    window.addEventListener("safepath:synthetic-workspace", sync);
    return () => window.removeEventListener("safepath:synthetic-workspace", sync);
  }, [refresh]);

  const current = reports.find((report) => report.id === selected) ?? null;

  function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!current) return;
    try {
      updateSimulatedReport(current.id, status, note.trim() || null);
      setMessage("Simulation review saved locally. No real report, moderator identity, or audit record was changed.");
      setNote("");
      refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The simulated review could not be saved.");
    }
  }

  return (
    <main id="main-content" className="admin-shell">
      <section className="admin-main">
        <header className="admin-heading">
          <div>
            <p className="admin-kicker">ILLUSTRATIVE WORKSPACE</p>
            <h1>Simulated moderation</h1>
            <p>Practice a review workflow using browser-local test submissions. This is not a real moderator console.</p>
          </div>
          <Link href="/settings" className="admin-button secondary">Settings</Link>
        </header>

        {!enabled ? (
          <section className="admin-denied">
            <h2>Illustrative mode is off</h2>
            <p>Enable it in Settings to open the isolated review simulation. Real moderation remains role-restricted.</p>
            <Link href="/settings" className="admin-button">Open settings</Link>
          </section>
        ) : (
          <>
            <section className="admin-audit-notice">
              <strong>Simulation boundary</strong>
              <p>Only observations submitted while Illustrative dataset mode is ON appear here. Actions and audit entries are saved in this browser only. Generated dataset examples are not reviewable submissions and never count as verified reports.</p>
            </section>
            <section className="admin-audit-notice">
              <strong>Illustrative dataset context</strong>
              <p>{dataLoading ? "Loading generated dataset context…" : `${datasetRecords.length} generated examples are available across the dataset. They are read-only context, not submitted reports, and cannot be approved or rejected.`}</p>
            </section>
            {message && <p className="admin-alert" role="status">{message}</p>}

            <section className="admin-overview-section">
              <div className="admin-panel-heading"><h2>Local review queue</h2><span>{reports.length} test submissions</span></div>
              {reports.length ? (
                <div className="admin-entry-grid">
                  {reports.map((report) => (
                    <button type="button" className="admin-entry-card" key={report.id} onClick={() => setSelected(report.id)} aria-pressed={selected === report.id}>
                      <strong>{report.category.replaceAll("_", " ")}</strong>
                      <p>{report.description}</p>
                      <span className="admin-entry-link">{report.status.replaceAll("_", " ")}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="admin-empty">
                  <strong>No test submissions</strong>
                  <p>Submit an observation in the simulation to populate this queue.</p>
                  <Link href="/report">Open report form →</Link>
                </div>
              )}
            </section>

            {current && (
              <section className="admin-panel">
                <h2>Review observation</h2>
                <p>{current.description}</p>
                <p>Category: {current.category.replaceAll("_", " ")} · Submitted {new Date(current.created_at).toLocaleString()}</p>
                <p>Location: {current.latitude.toFixed(5)}, {current.longitude.toFixed(5)}</p>
                <p>Evidence label: {current.evidence_name ?? "No attachment"}. {current.evidence_type ? `${current.evidence_type} · ${Math.round((current.evidence_size ?? 0) / 1024)} KB` : ""} No file content is uploaded or stored.</p>{current.evidence_name && <p>Attachment metadata review: {current.evidence_reviewed ? "Marked reviewed" : "Not reviewed"} <button type="button" className="admin-button secondary" disabled={current.evidence_reviewed} onClick={() => { markSimulatedEvidenceReviewed(current.id); refresh(); }}>Mark attachment label reviewed</button></p>}
                <form className="admin-review-form" onSubmit={saveReview}>
                  <label htmlFor="simulation-decision">Review outcome</label>
                  <select id="simulation-decision" value={status} onChange={(event) => setStatus(event.target.value as SimulatedReport["status"])}>
                    {statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
                  </select>
                  <label htmlFor="simulation-note">Review note</label>
                  <textarea id="simulation-note" rows={3} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add an illustrative review note." />
                  <button className="admin-button" type="submit">Save simulated review</button>
                </form>
              </section>
            )}

            <section className="admin-overview-section">
              <div className="admin-panel-heading"><h2>Local audit history</h2><span>{audit.length} events</span></div>
              {audit.length ? audit.map((entry) => (
                <article className="admin-history-item" key={entry.id}>
                  <strong>{entry.action.replaceAll("_", " ")}</strong>
                  <small>{new Date(entry.created_at).toLocaleString()} · {entry.reviewer_label}</small>
                  {entry.note && <p>{entry.note}</p>}
                </article>
              )) : <p>No simulated review actions recorded.</p>}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
