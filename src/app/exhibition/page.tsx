"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import "./exhibition.css";

type ExhibitionRecord = {
  id: string; scenario_id: string; workflow_group: string; feature: string;
  record_type: string; title: string; status: string; city_label: string;
  fictional_zone: string; occurred_at: string; summary: string;
  related_ids: string[]; payload: Record<string, unknown>; synthetic: boolean;
  publication_status: string; disclaimer: string; dataset_version: string;
};
const DISCLAIMER = "SYNTHETIC EXHIBITION DATA — NOT A REAL PERSON, EVENT, FACILITY, PATROL, REQUEST, OR LOCATION";
const labels: Record<string, string> = {
  journey: "Journeys", ride_safety: "Ride Safety", sos: "SOS preview", facility: "Facilities",
  assistance: "Assistance", patrol: "Patrol", community: "Community",
  moderation: "Moderation", notification: "Notifications", admin: "Admin operations",
};
const featureOrder = ["journey","ride_safety","sos","facility","assistance","patrol","community","moderation","notification","admin"];

export default function ExhibitionPage() {
  const { enabled, ready, setEnabled } = useSyntheticData();
  const [records, setRecords] = useState<ExhibitionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [scenario, setScenario] = useState("all");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      // Exhibition table is introduced by a migration newer than the generated client schema.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db = createSupabaseBrowserClient() as any;
      const { data, error: queryError } = await db.from("exhibition_synthetic_records")
        .select("id,scenario_id,workflow_group,feature,record_type,title,status,city_label,fictional_zone,occurred_at,summary,related_ids,payload,synthetic,publication_status,disclaimer,dataset_version")
        .order("scenario_id").order("occurred_at");
      if (queryError) throw queryError;
      const rows = (data ?? []) as ExhibitionRecord[];
      if (rows.some(row => row.synthetic !== true || row.publication_status !== "exhibition_only" || row.disclaimer !== DISCLAIMER || !row.id.startsWith("EXH-") || !row.scenario_id.startsWith("SCN-"))) {
        throw new Error("Exhibition data integrity check failed. No records were displayed.");
      }
      const ids = new Set(rows.map(row => row.id));
      if (rows.some(row => row.related_ids.some(id => !ids.has(id)))) {
        throw new Error("A linked exhibition record is missing. No partial scenario was displayed.");
      }
      setRecords(rows);
    } catch (cause) {
      setRecords([]);
      setError(cause instanceof Error ? cause.message : "The exhibition dataset could not be loaded.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (ready && enabled) void load();
    else if (ready) { setRecords([]); setLoading(false); }
  }, [ready, enabled, load]);

  const scenarios = useMemo(() => Array.from(new Map(records.map(row => [row.scenario_id, row.workflow_group])).entries()), [records]);
  const visible = useMemo(() => records.filter(row =>
    (filter === "all" || row.feature === filter) &&
    (scenario === "all" || row.scenario_id === scenario)
  ), [records, filter, scenario]);
  const counts = useMemo(() => records.reduce<Record<string,number>>((acc,row) => {
    acc[row.feature] = (acc[row.feature] ?? 0) + 1; return acc;
  }, {}), [records]);
  const linkedCount = records.filter(row => row.related_ids.length > 0).length;

  return <main id="main-content" className="exhibition-workspace">
    <WorkspaceNavigation />
    <section className="exhibition-main">
      <header className="exhibition-header">
        <div><span className="section-kicker">SAFEPATH · EXHIBITION ENVIRONMENT</span><h1>Exhibition Mode</h1>
          <p>Interconnected sample workflows across the SafePath experience. Every record below is fictional and isolated from operational records.</p></div>
        <span className={enabled ? "exhibition-state is-on" : "exhibition-state"}>{enabled ? "SYNTHETIC MODE ON" : "SYNTHETIC MODE OFF"}</span>
      </header>

      <section className="exhibition-control">
        <div><strong>{enabled ? "Exhibition data is enabled" : "Exhibition data is currently hidden"}</strong>
          <p>Switching this mode only changes the synthetic display in this browser. It does not create a real emergency, contact a trusted person, dispatch a patrol, or publish a community report.</p></div>
        <button type="button" onClick={() => setEnabled(!enabled)}>{enabled ? "Turn exhibition mode off" : "Turn exhibition mode on"}</button>
      </section>

      {!ready ? <p className="exhibition-message">Loading mode preference…</p> : !enabled ?
        <section className="exhibition-empty"><h2>Enable Exhibition Mode to view sample workflows</h2><p>The sample records are kept hidden while the mode is off.</p><button type="button" onClick={() => setEnabled(true)}>Enable Exhibition Mode</button></section> :
        loading ? <p className="exhibition-message" role="status">Loading interconnected synthetic records…</p> :
        error ? <div className="exhibition-error" role="alert"><strong>Dataset not available</strong><p>{error}</p><button type="button" onClick={() => void load()}>Retry loading</button></div> :
        <>
          <div className="exhibition-warning" role="note"><strong>FICTIONAL EXHIBITION DATA — NOT REAL ACTIVITY</strong><span>Sample people, facilities, patrols, journeys, alerts and moderation events. No live service action is represented.</span></div>
          <div className="exhibition-metrics">
            <article><strong>{records.length}</strong><span>synthetic records</span></article>
            <article><strong>{scenarios.length}</strong><span>connected scenarios</span></article>
            <article><strong>{featureOrder.filter(key => counts[key]).length}</strong><span>feature areas</span></article>
            <article><strong>{linkedCount}</strong><span>records with links</span></article>
          </div>
          <section className="exhibition-section">
            <div className="exhibition-section-heading"><div><span className="section-kicker">CONNECTED WALKTHROUGHS</span><h2>Explore by scenario</h2></div></div>
            <div className="exhibition-scenario-grid">{scenarios.map(([id,name]) => {
              const items = records.filter(row => row.scenario_id === id);
              return <button type="button" key={id} className={scenario === id ? "exhibition-scenario selected" : "exhibition-scenario"} onClick={() => setScenario(scenario === id ? "all" : id)}>
                <span>{items.length} linked records</span><strong>{name}</strong><small>{items.map(row => labels[row.feature] ?? row.feature).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")}</small>
              </button>;
            })}</div>
          </section>
          <section className="exhibition-section">
            <div className="exhibition-section-heading"><div><span className="section-kicker">DATA INVENTORY</span><h2>Sample records</h2></div><button type="button" className="exhibition-clear" onClick={() => {setScenario("all");setFilter("all");}}>Clear filters</button></div>
            <div className="exhibition-filters"><label>Feature area<select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All feature areas</option>{featureOrder.filter(key=>counts[key]).map(key=><option key={key} value={key}>{labels[key]}</option>)}</select></label><label>Connected scenario<select value={scenario} onChange={event => setScenario(event.target.value)}><option value="all">All scenarios</option>{scenarios.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label></div>
            <div className="exhibition-record-grid">{visible.map(row => <article className="exhibition-record" key={row.id}>
              <div className="exhibition-record-top"><span>{row.id}</span><b>SIMULATED</b></div>
              <h3>{row.title}</h3><p>{row.summary}</p>
              <div className="exhibition-record-meta"><span>{labels[row.feature] ?? row.feature}</span><span>{row.city_label} · {row.fictional_zone}</span></div>
              <div className="exhibition-record-status">{row.status.replaceAll("_"," ")}</div>
              {row.related_ids.length > 0 && <small className="exhibition-links">Linked: {row.related_ids.join(", ")}</small>}
              <footer>{row.disclaimer}</footer>
            </article>)}</div>
            {!visible.length && <p className="exhibition-message">No records match these filters.</p>}
          </section>
          <p className="exhibition-integrity">Dataset version {records[0]?.dataset_version ?? "—"} · {DISCLAIMER}</p>
        </>}
      <footer className="exhibition-footer"><Link href="/settings">Settings & data preferences</Link><Link href="/data-methodology">Data methodology</Link></footer>
    </section>
  </main>;
}
