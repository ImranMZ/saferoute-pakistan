"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const dimensions = [
  { title: "Verified community reports", description: "Privacy-reviewed, corroborated reports with known event time and generalized location.", requirements: "Moderation status, corroboration, freshness, duplicate handling" },
  { title: "Official statistics", description: "Published crime or public-safety statistics with a traceable issuing authority and collection period.", requirements: "Source authority, denominator, geographic unit, period and revision history" },
  { title: "Environmental context", description: "Potential context such as lighting or street infrastructure, only where a reliable and lawful source exists.", requirements: "Source provenance, geographic coverage, observation date and measurement method" },
  { title: "Mobility and access", description: "Transport and pedestrian-access context. Availability must not be mistaken for personal safety.", requirements: "Provider, coverage, time window and known sampling bias" },
  { title: "Time-sensitive conditions", description: "Short-lived conditions must have explicit timestamps and rapid expiry rules.", requirements: "Observed-at time, expiry, update cadence and stale-data suppression" },
];

const gates = [
  "A documented purpose, geographic unit and time window",
  "Source register with provenance, licensing and collection dates",
  "Coverage and missingness assessment for every target city",
  "Duplicate, bias, denominator and uncertainty methodology",
  "Privacy review, sparse-area suppression and retention rules",
  "Independent review, versioning and rollback process",
];

export default function ScoringLabPage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const checkAccess = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { setAllowed(false); return; }
      const { data, error: accessError } = await supabase.rpc("has_moderator_access");
      if (accessError) throw accessError;
      setAllowed(Boolean(data));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not verify moderator access.");
      setAllowed(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void checkAccess(); }, [checkAccess]);

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><span className="admin-brand-mark">S</span><p className="admin-kicker">SAFEPATH ADMIN</p><h1>Moderator access required</h1><p>This methodology workspace is restricted to assigned moderators and administrators.</p>{error && <p className="admin-alert error" role="alert">{error}</p>}<Link href="/" className="admin-button secondary">Return to map</Link></section></main>;

  return (
    <main className="admin-shell scoring-shell">
      <aside className="admin-rail">
        <Link href="/" className="admin-brand"><span className="admin-brand-mark">S</span><span><strong>SafeRoute</strong><small>Admin console</small></span></Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin" className="admin-nav-item">▦ <span>Overview</span></Link>
          <Link href="/admin/reports" className="admin-nav-item">▤ <span>Moderation queue</span></Link>
          <span className="admin-nav-item active" aria-current="page">◈ <span>Scoring Lab</span></span>
          <Link href="/admin/audit" className="admin-nav-item">≡ <span>Audit log</span></Link>
          <Link href="/" className="admin-nav-item">⌂ <span>Map workspace</span></Link>
        </nav>
        <div className="admin-rail-footer"><span className="admin-status-dot" /> Private methodology workspace</div>
      </aside>

      <section className="admin-main scoring-main">
        <header className="admin-heading">
          <div><p className="admin-kicker">SAFEPATH METHODOLOGY</p><h1>Scoring Lab</h1><p>Define evidence standards and data-quality gates before any area-level indicator is considered.</p></div>
          <span className="scoring-state-pill">Not published · scoring disabled</span>
        </header>
        {error && <p className="admin-alert error" role="alert">{error}</p>}

        <section className="scoring-alert">
          <span aria-hidden="true">!</span>
          <div><strong>No safety score is being calculated.</strong><p>This workspace is a methodology draft only. No city dataset, validated weights, area ranking, heatmap or public safety indicator is connected. An empty area must never be interpreted as safe.</p></div>
        </section>

        <div className="scoring-layout">
          <section className="admin-panel">
            <div className="admin-panel-heading"><h2>Candidate evidence dimensions</h2><span>Proposed · unweighted</span></div>
            <p className="scoring-intro">These are possible evidence categories for future research, not approved scoring factors. Their inclusion, definitions and relative importance require validation.</p>
            <div className="scoring-dimensions">
              {dimensions.map((item, index) => <article className="scoring-dimension" key={item.title}>
                <div className="scoring-dimension-top"><span className="scoring-index">{String(index + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><span className="scoring-unset">Unweighted</span></div>
                <div className="scoring-requirement"><strong>Evidence required</strong><span>{item.requirements}</span></div>
              </article>)}
            </div>
          </section>

          <aside className="scoring-side">
            <section className="admin-panel">
              <div className="admin-panel-heading"><h2>Dataset readiness</h2><span>Current status</span></div>
              <div className="scoring-readiness">
                <div><span>Pakistan city dataset</span><strong>Not connected</strong></div>
                <div><span>Source coverage audit</span><strong>Not assessed</strong></div>
                <div><span>Validated methodology</span><strong>Not approved</strong></div>
                <div><span>Independent review</span><strong>Not started</strong></div>
              </div>
              <p className="admin-note">The city-level crime intelligence dataset is scheduled after core frontend and backend completion. No placeholder or synthetic records are used here.</p>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><h2>Publication gates</h2><span>Required before scoring</span></div>
              <ul className="scoring-gates">{gates.map((gate) => <li key={gate}><span aria-hidden="true">○</span>{gate}</li>)}</ul>
              <div className="scoring-disabled-actions"><button className="admin-button" type="button" disabled title="Scoring remains disabled until all methodology and data gates are met">Scoring disabled</button><p>Weight editing, preview maps and publication controls remain unavailable until a validated dataset and approved methodology exist.</p></div>
            </section>
          </aside>
        </div>

        <footer className="scoring-footer"><Link href="/admin">← Back to overview</Link><span>Methodology workspace · no public data access</span></footer>
      </section>
    </main>
  );
}
