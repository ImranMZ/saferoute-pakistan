"use client";

import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Metrics = {
  total: number;
  pending: number;
  underReview: number;
  needsInformation: number;
  approved: number;
  rejected: number;
  seriousOpen: number;
  reviewDue: number;
};

const emptyMetrics: Metrics = {
  total: 0, pending: 0, underReview: 0, needsInformation: 0,
  approved: 0, rejected: 0, seriousOpen: 0, reviewDue: 0,
};

export default function AdminOverviewPage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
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

      const { data, error: reportsError } = await supabase
        .from("community_reports")
        .select("status,serious_case,escalation_status,expires_at");
      if (reportsError) throw reportsError;
      const rows = data ?? [];
      const now = Date.now();
      setMetrics(rows.reduce((result, report) => {
        result.total += 1;
        if (report.status === "pending") result.pending += 1;
        if (report.status === "under_review") result.underReview += 1;
        if (report.status === "needs_information") result.needsInformation += 1;
        if (report.status === "approved") result.approved += 1;
        if (report.status === "rejected") result.rejected += 1;
        if (report.serious_case && report.escalation_status !== "resolved") result.seriousOpen += 1;
        if (report.status === "approved" && report.expires_at && new Date(report.expires_at).getTime() <= now) result.reviewDue += 1;
        return result;
      }, { ...emptyMetrics }));
    } catch (cause) {
      if (!accessVerified) setAllowed(false);
      setError(cause instanceof Error ? cause.message : "Could not load the admin overview.");
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading || allowed === null) return <main id="main-content" className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return (
    <main id="main-content" className="admin-shell">
      <section className="admin-denied">
        <span className="admin-brand-mark">S</span>
        <p className="admin-kicker">SAFEPATH ADMIN</p>
        <h1>Moderator access required</h1>
        <p>This overview contains private operational information and is restricted to assigned moderators and administrators.</p>{error && <p className="admin-alert error" role="alert">{error}</p>}
        <Link href="/" className="admin-button secondary">Return to map</Link>
      </section>
    </main>
  );

  const cards = [
    { label: "Pending", value: metrics?.pending, note: "Awaiting first review" },
    { label: "Under review", value: metrics?.underReview, note: "Currently being assessed" },
    { label: "Needs information", value: metrics?.needsInformation, note: "Awaiting clarification" },
    { label: "Review due", value: metrics?.reviewDue, note: "Expired approvals" },
  ];

  return (
    <main id="main-content" className="admin-shell">
      <AdminNavigation />

      <section className="admin-main">
        <header className="admin-heading">
          <div><p className="admin-kicker">SAFEPATH OPERATIONS</p><h1>Overview</h1><p>Current moderation workload and operational entry points.</p></div>
          <button type="button" className="admin-button secondary" onClick={() => void load()} disabled={loading}>Refresh data</button>
        </header>

        {error && <p className="admin-alert error" role="alert">{error}</p>}

        <section className="admin-overview-section">
          <div className="admin-panel-heading"><h2>Report workload</h2><span>{metrics ? metrics.total + " records visible to your role" : "Data unavailable"}</span></div>
          {metrics ? (
            <div className="admin-metric-grid">
              {cards.map((card) => <article className="admin-metric-card" key={card.label}><span>{card.label}</span><strong>{card.value}</strong><small>{card.note}</small></article>)}
            </div>
          ) : <div className="admin-panel admin-empty"><strong>Metrics unavailable</strong><p>Operational counts are not shown until the authorized database query succeeds.</p></div>}
          {metrics && <div className="admin-summary-row"><span>Serious cases not resolved <strong>{metrics.seriousOpen}</strong></span><span>Approved <strong>{metrics.approved}</strong></span><span>Rejected <strong>{metrics.rejected}</strong></span></div>}
        </section>

        <section className="admin-overview-section">
          <div className="admin-panel-heading"><h2>Workspaces</h2><span>Role-restricted tools</span></div>
          <div className="admin-entry-grid">
            <Link href="/admin/reports" className="admin-entry-card"><span className="admin-entry-icon">▤</span><strong>Moderation queue</strong><p>Review submissions, inspect private evidence, record verification decisions, and manage escalations.</p><span className="admin-entry-link">Open queue →</span></Link>
            <Link href="/admin/verification" className="admin-entry-card"><span className="admin-entry-icon">✓</span><strong>Verification workspace</strong><p>Track human review outcomes, evidence-checklist metadata and re-review due dates.</p><span className="admin-entry-link">Open verification →</span></Link>
            <Link href="/admin/team" className="admin-entry-card"><span className="admin-entry-icon">♙</span><strong>Team & permissions</strong><p>Review the existing moderator/admin authorization boundary and governance gaps.</p><span className="admin-entry-link">Open team governance →</span></Link>
            <Link href="/admin/data" className="admin-entry-card"><span className="admin-entry-icon">▧</span><strong>Data Centre</strong><p>Inspect real report counts, illustrative dataset metadata and source readiness.</p><span className="admin-entry-link">Open data inventory →</span></Link>
            <Link href="/admin/health" className="admin-entry-card"><span className="admin-entry-icon">⌁</span><strong>System Health</strong><p>Run read-only database checks and see which provider statuses remain unknown.</p><span className="admin-entry-link">Open system health →</span></Link>
            <Link href="/admin/scoring" className="admin-entry-card"><span className="admin-entry-icon">◈</span><strong>Scoring Lab</strong><p>Review candidate evidence dimensions, dataset readiness and publication gates. No safety score is enabled.</p><span className="admin-entry-link">Open methodology workspace →</span></Link>
            <Link href="/admin/settings" className="admin-entry-card"><span className="admin-entry-icon">⚙</span><strong>Settings & governance</strong><p>Review active safeguards, policy boundaries and controls that are not yet configured.</p><span className="admin-entry-link">Open governance register →</span></Link>
            <Link href="/admin/audit" className="admin-entry-card"><span className="admin-entry-icon">≡</span><strong>Audit log</strong><p>Inspect immutable moderation status changes and their verification snapshots.</p><span className="admin-entry-link">Open review history →</span></Link>
          </div>
        </section>

        <aside className="admin-policy-note"><strong>Data integrity</strong><p>These are counts of reports visible to your moderator role, not crime rates or measures of area safety. Missing data is not evidence that an area is safe. Public safety scoring remains disabled until its dataset, coverage and methodology are validated.</p></aside>
      </section>
    </main>
  );
}
