"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AdminNavigation from "@/components/admin-navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import fixture from "@/data/synthetic-punjab-fixture.json";

type Status = "pending" | "under_review" | "needs_information" | "approved" | "rejected";
type DemoReport = { id: string; city: string; category: string; description: string; date: string; status: Status; assignee: string; escalated: boolean; note: string };
type DemoAudit = { id: string; at: string; actor: string; action: string; target: string; detail: string };
type DemoState = { reports: DemoReport[]; audit: DemoAudit[]; alerts: { id: string; title: string; detail: string; state: "open" | "acknowledged" | "closed" }[]; patrol: { id: string; unit: string; city: string; state: "available" | "on_duty" | "maintenance" }[] };
const STORAGE_KEY = "safepath-admin-synthetic-demo-v1";
const staff = ["DEMO-STAFF-01", "DEMO-STAFF-02", "DEMO-STAFF-03", "DEMO-STAFF-04"];
const statuses: Status[] = ["pending", "under_review", "needs_information", "approved", "rejected"];
const label = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase());

function initialState(): DemoState {
  const reports = fixture.records.map((record, index) => ({
    id: record.id,
    city: record.city_label.replace(" (synthetic demonstration context)", ""),
    category: record.category,
    description: record.scenario,
    date: record.incident_date,
    status: (["pending", "under_review", "needs_information", "approved", "rejected"][index % 5]) as Status,
    assignee: index % 4 === 0 ? "" : staff[index % staff.length],
    escalated: index % 17 === 0,
    note: "",
  }));
  const audit: DemoAudit[] = [{
    id: "DEMO-EVT-0001", at: new Date().toISOString(), actor: "SYSTEM-DEMO", action: "DEMO_INITIALISED",
    target: "SYNTHETIC-PUNJAB-DATASET", detail: "Loaded 144 fictional records from the versioned Punjab fixture.",
  }];
  return {
    reports,
    audit,
    alerts: [
      { id: "DEMO-ALT-001", title: "Synthetic queue threshold", detail: "Illustrative queue alert for workflow demonstration.", state: "open" },
      { id: "DEMO-ALT-002", title: "Demo patrol unit check-in", detail: "A fictional unit status changed in the training scenario.", state: "acknowledged" },
    ],
    patrol: [
      { id: "DEMO-UNIT-01", unit: "Patrol Alpha", city: "Lahore", state: "on_duty" },
      { id: "DEMO-UNIT-02", unit: "Patrol Bravo", city: "Faisalabad", state: "available" },
      { id: "DEMO-UNIT-03", unit: "Patrol Charlie", city: "Multan", state: "maintenance" },
      { id: "DEMO-UNIT-04", unit: "Patrol Delta", city: "Rawalpindi", state: "available" },
    ],
  };
}

export default function SyntheticAdminDemoPage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DemoState | null>(null);
  const [tab, setTab] = useState<"reports" | "verification" | "team" | "patrol" | "alerts" | "data" | "health" | "scoring" | "settings" | "audit">("reports");
  const params = useSearchParams();
  const [demoControls, setDemoControls] = useState({ publicPublishing: false, automatedDispatch: false, retentionPolicy: true });
  const [scoreWeights, setScoreWeights] = useState({ evidence: 40, freshness: 30, corroboration: 30 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [newCategory, setNewCategory] = useState("theft");
  const [newCity, setNewCity] = useState(fixture.cities[1].city_label);
  const [newDescription, setNewDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const db = createSupabaseBrowserClient();
        const { data: auth, error: authError } = await db.auth.getUser();
        if (authError || !auth.user) { if (active) setAllowed(false); return; }
        const { data: access, error: accessError } = await db.rpc("has_moderator_access");
        if (accessError || !access) { if (active) setAllowed(false); return; }
        if (!active) return;
        setAllowed(true);
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          setData(saved ? JSON.parse(saved) as DemoState : initialState());
        } catch { setData(initialState()); }
      } catch { if (active) setAllowed(false); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (data && allowed) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, allowed]);

  const record = useCallback((current: DemoState, action: string, target: string, detail: string): DemoState => ({
    ...current,
    audit: [{ id: "DEMO-EVT-" + Date.now(), at: new Date().toISOString(), actor: "DEMO-ADMIN-01", action, target, detail }, ...current.audit].slice(0, 500),
  }), []);

  const metrics = useMemo(() => {
    const reports = data?.reports ?? [];
    return {
      total: reports.length,
      pending: reports.filter(r => r.status === "pending").length,
      review: reports.filter(r => r.status === "under_review").length,
      escalated: reports.filter(r => r.escalated).length,
      approved: reports.filter(r => r.status === "approved").length,
      rejected: reports.filter(r => r.status === "rejected").length,
    };
  }, [data]);

  const visibleReports = useMemo(() => (data?.reports ?? []).filter(r =>
    (filter === "all" || r.status === filter) &&
    (!search || [r.id, r.city, r.category, r.description, r.assignee].join(" ").toLowerCase().includes(search.toLowerCase()))
  ), [data, filter, search]);

  function updateReport(id: string, patch: Partial<DemoReport>, action: string, detail: string) {
    setData(current => current ? record({ ...current, reports: current.reports.map(r => r.id === id ? { ...r, ...patch } : r) }, action, id, detail) : current);
    setNotice("Synthetic record updated. No production data was changed.");
  }

  function addReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newDescription.trim().length < 12 || !data) return;
    const id = "SYN-DEMO-" + Date.now().toString().slice(-8);
    const item: DemoReport = { id, city: newCity, category: newCategory, description: newDescription.trim(), date: new Date().toISOString().slice(0, 10), status: "pending", assignee: "", escalated: false, note: "" };
    setData(record({ ...data, reports: [item, ...data.reports] }, "REPORT_CREATED", id, "Created fictional training scenario."));
    setNewDescription("");
    setNotice("Synthetic report created in this browser's demo workspace.");
  }

  function resetDemo() {
    if (!window.confirm("Reset all synthetic demo changes to the original 144-record fixture?")) return;
    setData(initialState());
    setNotice("Synthetic demo workspace reset. Production data was not touched.");
  }

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state">Checking authorised workspace access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><h1>Moderator access required</h1><p>The synthetic admin demo is available only inside the authorised staff workspace.</p><Link href="/admin" className="admin-button secondary">Back to admin</Link></section></main>;
  if (!data) return <main className="admin-shell"><p className="admin-state">Loading synthetic workspace…</p></main>;

  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">
      <header className="admin-heading">
        <div><p className="admin-kicker">SAFEPath · TRAINING ENVIRONMENT</p><h1>Synthetic Admin Demo</h1><p>Interactive end-to-end admin workflows using fictional Punjab scenarios.</p></div>
        <button type="button" className="admin-button secondary" onClick={resetDemo}>Reset demo data</button>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>DEMONSTRATION ONLY — NOT REAL INCIDENTS OR OPERATIONS</strong><span>All records, people, patrol units, alerts, decisions and audit events on this page are synthetic. Changes are saved only in this browser's local storage. They do not write to Supabase, publish safety information, contact responders or affect real accounts.</span></aside>
      {notice && <p className="admin-alert success" role="status">{notice}</p>}
      <div className="admin-verification-metrics">
        <article><span>Synthetic scenarios</span><strong>{metrics.total}</strong><small>Fictional Punjab fixture + demo entries</small></article>
        <article><span>Pending review</span><strong>{metrics.pending}</strong><small>Demo queue</small></article>
        <article><span>Under review</span><strong>{metrics.review}</strong><small>Demo workflow</small></article>
        <article><span>Escalated examples</span><strong>{metrics.escalated}</strong><small>Not emergency dispatches</small></article>
        <article><span>Approved / rejected</span><strong>{metrics.approved} / {metrics.rejected}</strong><small>Training decisions only</small></article>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading"><h2>Interactive workspaces</h2><span>Browser-local demo state</span></div>
        <div className="admin-audit-toolbar" role="tablist" aria-label="Synthetic admin workspaces">
          {(["reports", "verification", "team", "patrol", "alerts", "data", "health", "scoring", "settings", "audit"] as const).map(item => <button key={item} type="button" className={"admin-button " + (tab === item ? "" : "secondary")} role="tab" aria-selected={tab === item} onClick={() => setTab(item)}>{label(item)}</button>)}
        </div>
        {tab === "reports" && <div className="admin-dataset-panel">
          <form className="admin-team-fields" onSubmit={addReport}>
            <label>City context<select value={newCity} onChange={e => setNewCity(e.target.value)}>{fixture.cities.map(city => <option key={city.city_code} value={city.city_label}>{city.city_label}</option>)}</select></label>
            <label>Scenario category<select value={newCategory} onChange={e => setNewCategory(e.target.value)}>{["theft", "harassment", "assault", "robbery", "road_safety", "property_damage"].map(c => <option key={c} value={c}>{label(c)}</option>)}</select></label>
            <label>Fictional scenario<textarea required minLength={12} maxLength={600} value={newDescription} onChange={e => setNewDescription(e.target.value)} placeholder="Describe a fictional training scenario…" /></label>
            <button className="admin-button" type="submit" disabled={newDescription.trim().length < 12}>Create synthetic report</button>
          </form>
          <div className="admin-audit-toolbar">
            <label className="admin-audit-search">Search demo records<input value={search} onChange={e => setSearch(e.target.value)} placeholder="ID, city, category, text or assignee" /></label>
            <label className="admin-audit-filter">Status<select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option>{statuses.map(s => <option key={s} value={s}>{label(s)}</option>)}</select></label>
          </div>
          <div className="admin-dataset-list">{visibleReports.slice(0, 60).map(r => <article key={r.id}>
            <div><strong>{r.id}</strong><small>{r.city} · {r.category} · {r.date}</small><p>{r.description}</p></div>
            <div className="admin-team-fields">
              <label>Status<select value={r.status} onChange={e => updateReport(r.id, { status: e.target.value as Status }, "STATUS_CHANGED", "Demo status changed to " + e.target.value)}>{statuses.map(s => <option key={s} value={s}>{label(s)}</option>)}</select></label>
              <label>Assign to<select value={r.assignee} onChange={e => updateReport(r.id, { assignee: e.target.value }, "ASSIGNEE_CHANGED", "Demo assignment changed to " + (e.target.value || "unassigned"))}><option value="">Unassigned</option>{staff.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
              <button type="button" className="admin-button secondary" onClick={() => updateReport(r.id, { escalated: !r.escalated }, r.escalated ? "ESCALATION_CLEARED" : "ESCALATED", r.escalated ? "Demo escalation cleared." : "Fictional case marked escalated.")}>{r.escalated ? "Clear demo escalation" : "Escalate demo case"}</button>
            </div>
            <span className="admin-governance-state pending">SYNTHETIC · {label(r.status)}</span>
          </article>)}</div>
          <p className="admin-note">Showing {Math.min(visibleReports.length, 60)} of {visibleReports.length} matching records. Every entry is fictional and has no live coordinates or source provenance.</p>
        </div>}
        {tab === "team" && <div className="admin-team-request-list">{staff.map((id, index) => <article key={id}><div className="admin-team-request-top"><div><span className="admin-kicker">DEMO ACCOUNT · NOT A REAL USER</span><h3>{["Demo Lead", "Demo Moderator", "Demo Reviewer", "Demo Auditor"][index]}</h3></div><span className="admin-governance-state enforced">{["Admin (simulated)", "Moderator (simulated)", "Data reviewer (simulated)", "Read-only auditor (simulated)"][index]}</span></div><p>{id}</p><p>Fictional staff identity used to demonstrate assignment and role visibility. No Auth account or permission is created.</p></article>)}</div>}
        {tab === "patrol" && <div className="admin-team-request-list">{data.patrol.map(unit => <article key={unit.id}><div className="admin-team-request-top"><div><span className="admin-kicker">{unit.id} · SYNTHETIC UNIT</span><h3>{unit.unit}</h3></div><span className="admin-governance-state pending">{label(unit.state)}</span></div><p>Illustrative unit · {unit.city} context only. No GPS tracking or dispatch connection.</p><label>Unit state<select value={unit.state} onChange={e => setData(current => current ? record({ ...current, patrol: current.patrol.map(p => p.id === unit.id ? { ...p, state: e.target.value as typeof unit.state } : p) }, "PATROL_STATE_CHANGED", unit.id, "Demo unit state set to " + e.target.value) : current)}><option value="available">Available</option><option value="on_duty">On duty</option><option value="maintenance">Maintenance</option></select></label></article>)}</div>}
        {tab === "alerts" && <div className="admin-team-request-list">{data.alerts.map(alert => <article key={alert.id}><div className="admin-team-request-top"><div><span className="admin-kicker">{alert.id} · SYNTHETIC ALERT</span><h3>{alert.title}</h3></div><span className="admin-governance-state pending">{label(alert.state)}</span></div><p>{alert.detail}</p><div className="admin-team-fields"><button className="admin-button secondary" type="button" onClick={() => setData(current => current ? record({ ...current, alerts: current.alerts.map(a => a.id === alert.id ? { ...a, state: "acknowledged" } : a) }, "ALERT_ACKNOWLEDGED", alert.id, "Synthetic alert acknowledged.") : current)}>Acknowledge</button><button className="admin-button secondary" type="button" onClick={() => setData(current => current ? record({ ...current, alerts: current.alerts.map(a => a.id === alert.id ? { ...a, state: "closed" } : a) }, "ALERT_CLOSED", alert.id, "Synthetic alert closed.") : current)}>Close alert</button></div></article>)}</div>}
        {tab === "verification" && <div className="admin-dataset-list">{data.reports.filter(r => ["approved","rejected","needs_information"].includes(r.status)).slice(0,50).map(r => <article key={r.id}><div><strong>{r.id}</strong><small>{r.city} · {r.category}</small><p>{r.description}</p></div><div className="admin-team-fields"><label>Review outcome<select value={r.status} onChange={e => updateReport(r.id,{status:e.target.value as Status},"VERIFICATION_OUTCOME_CHANGED","Synthetic verification outcome changed.")}><option value="needs_information">Needs information</option><option value="approved">Approved (demo)</option><option value="rejected">Rejected (demo)</option><option value="under_review">Re-open review</option></select></label><span className="admin-governance-state pending">SIMULATED REVIEW</span></div></article>)}</div>}
        {tab === "data" && <div className="admin-panel"><h3>Synthetic data inventory</h3><div className="admin-verification-metrics"><article><span>Punjab fixture</span><strong>144</strong><small>Fictional scenario records</small></article><article><span>Lahore fixture</span><strong>48</strong><small>Fictional scenario records</small></article><article><span>Local additions</span><strong>{Math.max(0,data.reports.length-144)}</strong><small>Created in this browser</small></article></div><p className="admin-note">Dataset version: punjab-synthetic-v1. All scenario records are non-geolocated training examples and are excluded from live incident tables.</p><button className="admin-button secondary" type="button" onClick={resetDemo}>Restore fixture dataset</button></div>}
        {tab === "health" && <div className="admin-team-request-list">{["Synthetic fixture loaded","Browser storage available","Demo audit trail active","Production database write isolation"].map((item,index)=><article key={item}><div className="admin-team-request-top"><h3>{item}</h3><span className="admin-governance-state enforced">{index===3?"ISOLATED":"SIMULATED OK"}</span></div><p>{["144 fictional Punjab records loaded into demo state.","Local browser storage is used for this training session.","Synthetic changes create local audit events.","This workspace does not issue production mutations."][index]}</p></article>)}<p className="admin-note">These are demo-environment checks, not live infrastructure or deployment health checks.</p></div>}
        {tab === "scoring" && <div className="admin-panel"><h3>Methodology sandbox</h3><p>Adjust illustrative weights to demonstrate how a hypothetical model could be configured. No safety score is calculated, published or shown to users.</p>{Object.entries(scoreWeights).map(([key,value])=><label key={key} style={{display:"block",margin:"1rem 0"}}>{label(key)}: {value}%<input type="range" min="0" max="100" value={value} onChange={e=>setScoreWeights(current=>({...current,[key]:Number(e.target.value)}))}/></label>)}<p>Total illustrative weight: {Object.values(scoreWeights).reduce((a,b)=>a+b,0)}%</p><button className="admin-button secondary" type="button" onClick={()=>setScoreWeights({evidence:40,freshness:30,corroboration:30})}>Reset weights</button><p className="admin-note">Sandbox only. Weights are not a validated methodology and have no effect on real safety data.</p></div>}
        {tab === "settings" && <div className="admin-team-request-list">{Object.entries(demoControls).map(([key,value])=><article key={key}><div className="admin-team-request-top"><h3>{label(key)}</h3><span className="admin-governance-state pending">DEMO ONLY</span></div><label><input type="checkbox" checked={value} onChange={e=>{setDemoControls(current=>({...current,[key]:e.target.checked}));setData(current=>current?record(current,"DEMO_SETTING_CHANGED",key,"Synthetic setting changed to "+e.target.checked):current);}}/> Enable simulated {label(key).toLowerCase()}</label><p>Changing this switch affects only this page session. It does not configure platform settings, publication or dispatch.</p></article>)}</div>}
        {tab === "audit" && <div className="admin-audit-list">{data.audit.map(event => <article className="admin-audit-entry" key={event.id}><div className="admin-audit-entry-head"><div><span className="admin-status-pill">{label(event.action)}</span><time>{new Date(event.at).toLocaleString()}</time></div><span className="admin-audit-id">{event.id}</span></div><div className="admin-audit-meta"><span>Actor <strong>{event.actor}</strong></span><span>Target <strong>{event.target}</strong></span></div><p>{event.detail}</p></article>)}</div>}
      </section>
      <footer className="admin-audit-footer"><span>Local synthetic workspace · no production writes · no real-world dispatch.</span><Link href="/admin">← Back to admin overview</Link></footer>
    </section>
  </main>;
}
