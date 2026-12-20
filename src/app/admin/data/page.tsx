"use client";

import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type SourceRow = { id: string; evidence_tier: string | null; publication_status: string | null; verification_status: string | null; generated_by: string | null; dataset_version: string | null; synthetic: boolean; source_reference: string | null };
type Snapshot = { count: number | null; rows: SourceRow[]; error: string };
const blank = (): Snapshot => ({ count: null, rows: [], error: "" });

export default function AdminDataCentrePage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<number | null>(null);
  const [lahore, setLahore] = useState<Snapshot>(blank());
  const [punjab, setPunjab] = useState<Snapshot>(blank());
  const [safetySyntheticCount, setSafetySyntheticCount] = useState<number | null>(null);
  const [exhibitionCount, setExhibitionCount] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { setAllowed(false); return; }
      // This permission RPC is deployed by the database migration but is not yet in generated client types.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: access, error: accessError } = await (supabase as any).rpc("has_permission", { p_permission: "data.read" });
      if (accessError) throw accessError;
      if (!access) { setAllowed(false); return; }
      setAllowed(true);

      // These two read-only tables are created by migrations but are not yet in generated client types.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const untypedSupabase = supabase as any;
      const [reportResult, lahoreResult, punjabResult, safetyResult, exhibitionResult] = await Promise.all([
        supabase.from("community_reports").select("id", { count: "exact", head: true }),
        supabase.from("demo_scenarios").select("id,evidence_tier,publication_status,verification_status,generated_by,dataset_version,synthetic,source_reference", { count: "exact" }).limit(250),
        supabase.from("punjab_demo_scenarios").select("id,evidence_tier,publication_status,verification_status,generated_by,dataset_version,synthetic,source_reference", { count: "exact" }).limit(500),
        untypedSupabase.from("safety_synthetic_records").select("id", { count: "exact", head: true }).eq("synthetic", true).eq("publication_status", "synthetic_only"),
        untypedSupabase.from("exhibition_synthetic_records").select("id", { count: "exact", head: true }).eq("synthetic", true).eq("publication_status", "exhibition_only"),
      ]);
      if (reportResult.error) setError("Community-report counts are unavailable: " + reportResult.error.message);
      setReports(reportResult.error ? null : reportResult.count ?? 0);
      setLahore(lahoreResult.error ? { ...blank(), error: lahoreResult.error.message } : { count: lahoreResult.count ?? (lahoreResult.data ?? []).length, rows: (lahoreResult.data ?? []) as SourceRow[], error: "" });
      setPunjab(punjabResult.error ? { ...blank(), error: punjabResult.error.message } : { count: punjabResult.count ?? (punjabResult.data ?? []).length, rows: (punjabResult.data ?? []) as SourceRow[], error: "" });
      setSafetySyntheticCount(safetyResult.error ? null : safetyResult.count ?? 0);
      setExhibitionCount(exhibitionResult.error ? null : exhibitionResult.count ?? 0);
    } catch (cause) {
      setAllowed(false);
      setError(cause instanceof Error ? cause.message : "Data inventory could not be loaded.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><h1>Moderator access required</h1><p>This data inventory is restricted to moderators and administrators, or access could not be confirmed.</p>{error && <p className="admin-alert error" role="alert">{error}</p>}<Link className="admin-button secondary" href="/">Return to map</Link></section></main>;

  const renderDataset = (title: string, detail: string, snapshot: Snapshot) => <section className="admin-panel admin-dataset-panel">
    <div className="admin-panel-heading"><div><h2>{title}</h2><p>{detail}</p></div><strong>{snapshot.count === null ? "Unavailable" : snapshot.count + " records"}</strong></div>
    {snapshot.error ? <p className="admin-alert error" role="alert">Dataset query unavailable: {snapshot.error}</p> : <div className="admin-dataset-list">
      {snapshot.rows.slice(0, 8).map((row) => <article key={row.id}>
        <div><strong>{row.id}</strong><small>Version {row.dataset_version ?? "Not recorded"} · Generator {row.generated_by ?? "Not recorded"}</small></div>
        <span>{row.evidence_tier ?? "Tier not recorded"}</span>
        <small>{row.publication_status ?? "Publication state not recorded"} · {row.verification_status ?? "Verification state not recorded"}</small>
        <small>{row.synthetic ? "Synthetic record" : "Synthetic flag not set"}</small>
      </article>)}
      {!snapshot.rows.length && <p className="admin-empty">No records returned for this dataset.</p>}
    </div>}
    <p className="admin-note">Showing up to 8 metadata records from a bounded query. This is an inventory preview, not an incident feed.</p>
  </section>;

  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">
      <aside className="admin-review-boundary" role="note"><strong>SYNTHETIC MODE AVAILABLE · DATA CENTRE</strong><span>Use the isolated training workspace to operate fictional data centre data, test workflows and view simulated outcomes. These actions never modify real records or operational systems. <a href="/admin/demo?tab=data">Open synthetic data centre workspace →</a></span></aside>
      
      <header className="admin-heading"><div><p className="admin-kicker">DATA PROVENANCE</p><h1>Data Centre</h1><p>Inventory, provenance and readiness of the data currently stored by SafePath.</p></div><button className="admin-button secondary" type="button" onClick={() => void load()} disabled={loading}>Refresh inventory</button></header>
      <aside className="admin-review-boundary" role="note"><strong>Synthetic data is not live incident intelligence</strong><span>Generated safety scenarios are separate from genuine community submissions. Their volume, map positions or sample severity must not be interpreted as actual hazards, verified incidents, crime prevalence or area safety.</span></aside>
      {error && <p className="admin-alert error" role="alert">{error}</p>}
      <div className="admin-verification-metrics">
        <article><span>Community submissions</span><strong>{reports === null ? "—" : reports}</strong><small>Real report table · moderator-visible count</small></article>
        <article><span>Lahore synthetic dataset</span><strong>{lahore.count === null ? "—" : lahore.count}</strong><small>Illustrative scenarios only</small></article>
        <article><span>Punjab synthetic dataset</span><strong>{punjab.count === null ? "—" : punjab.count}</strong><small>Illustrative scenarios only</small></article>
        <article><span>Safety scenarios</span><strong>{safetySyntheticCount === null ? "—" : safetySyntheticCount}</strong><small>Generated hazard examples · synthetic only</small></article>
        <article><span>Exhibition workflows</span><strong>{exhibitionCount === null ? "—" : exhibitionCount}</strong><small>Interconnected examples · exhibition only</small></article>
      </div>
      {renderDataset("Lahore synthetic dataset", "Stored in demo_scenarios", lahore)}
      {renderDataset("Punjab synthetic dataset", "Stored in punjab_demo_scenarios", punjab)}
      <section className="admin-panel admin-dataset-panel"><div className="admin-panel-heading"><div><h2>Interconnected Exhibition Mode</h2><p>Isolated synthetic workflows, not operational records.</p></div><strong>{exhibitionCount === null ? "Unavailable" : exhibitionCount + " records"}</strong></div><p className="admin-note">These records cover journey, Ride Safety, SOS preview, facilities, assistance, patrol, community, moderation, notifications and admin walkthroughs. They are read-only and remain separate from real operational tables.</p><Link className="admin-button secondary" href="/exhibition">Open Exhibition Mode →</Link></section>
      <section className="admin-panel admin-source-readiness">
        <div className="admin-panel-heading"><h2>External source readiness</h2><span>Not operational</span></div>
        <p>No dedicated external-source registry or live incident-feed table was found in the current database schema. SafePath therefore cannot yet report source owners, licences, refresh schedules, ingestion freshness or independent source verification from a central register.</p>
        <ul><li>Official source catalogue and accountable source owner</li><li>Licensing, collection period and geographic coverage</li><li>Automated ingestion status and last successful refresh</li><li>Data quality, duplicate handling and revision history</li><li>Privacy review and public-release approval</li></ul>
        <p className="admin-note">Safety scenarios are generated and isolated from the real community_reports table.</p>
      </section>
      <footer className="admin-audit-footer"><span>Read-only inventory · no source records modified.</span><Link href="/admin/scoring">Open methodology gates →</Link></footer>
    </section>
  </main>;
}
