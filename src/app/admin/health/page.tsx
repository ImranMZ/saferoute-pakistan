"use client";

import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Check = { label: string; state: "ok" | "warn" | "error" | "unknown"; detail: string };
export default function AdminSystemHealthPage() {
  const { enabled: syntheticMode, adminReports: syntheticReports, dataLoading: syntheticLoading, dataError: syntheticError } = useSyntheticData();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [checks, setChecks] = useState<Check[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [accessError, setAccessError] = useState("");

  const runChecks = useCallback(async () => {
    setLoading(true); setAccessError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { setAllowed(false); return; }
      // The permission RPC is newer than the generated client schema.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: access, error: gateError } = await (supabase as any).rpc("has_permission", { p_permission: "system_health.read" });
      if (gateError) throw gateError;
      if (!access) { setAllowed(false); return; }
      setAllowed(true);
      if (syntheticMode) { if (syntheticLoading) return; const next: Check[] = [{label:"Synthetic fixture integrity",state:syntheticError?"error":"ok",detail:syntheticError||"Synthetic fixture loaded and validated; "+syntheticReports.length+" fictional admin records are available."},{label:"Synthetic read source",state:syntheticError?"error":"ok",detail:syntheticError||"Admin read views are using isolated fictional records."},{label:"Production database access",state:"unknown",detail:"Not probed in Synthetic Mode."},{label:"External map and routing providers",state:"unknown",detail:"Not probed in Synthetic Mode."},{label:"Dispatch integrations",state:"unknown",detail:"Not probed; no real dispatch operation is permitted in Synthetic Mode."}];setChecks(next);setCheckedAt(new Date().toISOString());return;}

      const [reports, demo, punjab] = await Promise.all([
        supabase.from("community_reports").select("id", { count: "exact", head: true }),
        supabase.from("demo_scenarios").select("id", { count: "exact", head: true }),
        supabase.from("punjab_demo_scenarios").select("id", { count: "exact", head: true }),
      ]);
      const next: Check[] = [
        { label: "Supabase authentication", state: "ok", detail: "Authenticated session returned for the current moderator." },
        { label: "Supabase database", state: reports.error ? "error" : "ok", detail: reports.error ? "Community-report query failed: " + reports.error.message : "Community-report table query succeeded." },
        { label: "Lahore demo dataset", state: demo.error ? "warn" : "ok", detail: demo.error ? "Dataset query unavailable: " + demo.error.message : (demo.count ?? 0) + " illustrative rows reported by the database." },
        { label: "Punjab demo dataset", state: punjab.error ? "warn" : "ok", detail: punjab.error ? "Dataset query unavailable: " + punjab.error.message : (punjab.count ?? 0) + " illustrative rows reported by the database." },
        { label: "Map rendering provider", state: "unknown", detail: "Not probed by this server/database check. A configured browser token does not prove provider availability." },
        { label: "Geocoding and routing providers", state: "unknown", detail: "Not probed here. Provider fallback and route calculation require a separate live request check." },
        { label: "External incident ingestion", state: "warn", detail: "No dedicated source registry or live incident-feed table is configured in the inspected database schema." },
      ];
      setChecks(next);
      setCheckedAt(new Date().toISOString());
    } catch (cause) {
      setAllowed(false);
      setAccessError(cause instanceof Error ? cause.message : "Health checks could not be completed.");
      setChecks([]);
    } finally { setLoading(false); }
  }, [syntheticMode, syntheticReports, syntheticLoading, syntheticError]);

  useEffect(() => { void runChecks(); }, [runChecks]);

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><h1>Moderator access required</h1><p>System health information is restricted to moderators and administrators, or access could not be confirmed.</p>{accessError && <p className="admin-alert error" role="alert">{accessError}</p>}<Link className="admin-button secondary" href="/">Return to map</Link></section></main>;

  const icon = (state: Check["state"]) => state === "ok" ? "✓" : state === "error" ? "!" : state === "warn" ? "!" : "—";
  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">

      <header className="admin-heading"><div><p className="admin-kicker">PLATFORM OPERATIONS · {syntheticMode ? "SAMPLE DATA MODE" : "LIVE DATA"}</p><h1>System health</h1><p>{syntheticMode ? "Synthetic fixture and simulated service-state checks. No live infrastructure is probed." : "View the service checks available for this environment. Items that are not monitored are listed below."}</p></div><button className="admin-button secondary" type="button" onClick={() => void runChecks()} disabled={loading}>{syntheticMode ? "Refresh sample checks" : "Run checks"}</button></header>
      <aside className="admin-review-boundary" role="note"><strong>Scope of these checks</strong><span>These are read-only checks initiated from this admin page. They are not continuous monitoring, uptime guarantees, provider SLAs or emergency-service monitoring.</span></aside>
      {accessError && <p className="admin-alert error" role="alert">{accessError}</p>}
      {checkedAt && <p className="admin-health-timestamp">Last checked {new Date(checkedAt).toLocaleString()}</p>}
      <section className="admin-panel admin-health-panel">
        <div className="admin-panel-heading"><h2>Service checks</h2><span>{checks.filter((c) => c.state === "ok").length} successful · {checks.filter((c) => c.state === "warn" || c.state === "error").length} attention · {checks.filter((c) => c.state === "unknown").length} not checked</span></div>
        <div className="admin-health-list">{checks.map((check) => <article key={check.label}>
          <span className={"admin-health-indicator " + check.state} aria-label={check.state}>{icon(check.state)}</span>
          <div><strong>{check.label}</strong><p>{check.detail}</p></div>
          <span className={"admin-health-state " + check.state}>{check.state === "ok" ? "Responding" : check.state === "error" ? "Error" : check.state === "warn" ? "Attention" : "Not checked"}</span>
        </article>)}</div>
      </section>
      <section className="admin-panel admin-health-footnote"><h2>Not currently monitored</h2><p>Background-job cadence, email delivery, SMS delivery, storage availability, production deployment health, database saturation and external provider latency are not exposed by these checks. No automatic alerts or on-call escalation are configured by this page.</p></section>
      <footer className="admin-audit-footer"><span>Manual snapshot only · no system configuration changed.</span><Link href="/admin/data">Open Data Centre →</Link></footer>
    </section>
  </main>;
}
