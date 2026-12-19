"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MapCanvas from "@/components/map-canvas";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import "../demo/demo.css";
import "./punjab-demo.css";

const PUNJAB_CENTER: [number, number] = [72.6, 31.7];

function categoryLabel(value: string) { return value.replaceAll("_", " ").split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "); }
function categorySummary(value: string, city: string) { return `An illustrative community report concerning ${categoryLabel(value).toLowerCase()} in ${city}. This generated example does not describe a real incident.`; }
const RECORD_DISCLAIMER = "SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT";
const MAP_DISCLAIMER = "SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION";

type Scenario = {
  id: string; city_code: string; city_label: string; district_label: string;
  locality_label: string; category: string; scenario: string; incident_date: string;
  synthetic: boolean; evidence_tier: string; publication_status: string; disclaimer: string;
};
type MapRow = {
  scenario_id: string; latitude: number; longitude: number; demo_area: string;
  time_window: string; synthetic: boolean; disclaimer: string;
};
type Marker = {
  coordinates: [number, number]; category: string; scenario: string;
  incidentDate: string; zone: string; timeWindow: string;
};

export default function PunjabDemoPage() {
  const { enabled: syntheticEnabled, ready: preferenceReady } = useSyntheticData();
  const [records, setRecords] = useState<Scenario[]>([]);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const [scenarioResult, mapResult] = await Promise.all([
        supabase.from("punjab_demo_scenarios")
          .select("id,city_code,city_label,district_label,locality_label,category,scenario,incident_date,synthetic,evidence_tier,publication_status,disclaimer")
          .order("city_code").order("id"),
        supabase.from("punjab_demo_map_points")
          .select("scenario_id,latitude,longitude,demo_area,time_window,synthetic,disclaimer"),
      ]);
      if (scenarioResult.error) throw scenarioResult.error;
      if (mapResult.error) throw mapResult.error;
      const rows = (scenarioResult.data ?? []) as Scenario[];
      const points = (mapResult.data ?? []) as MapRow[];
      if (rows.some((row) => row.synthetic !== true || row.evidence_tier !== "synthetic_test" || row.publication_status !== "test_only" || row.disclaimer !== RECORD_DISCLAIMER || row.locality_label.startsWith("DEMO-AREA-") === false)) {
        throw new Error("A Punjab scenario failed synthetic-data safeguards. No records were displayed.");
      }
      if (points.some((point) => point.synthetic !== true || point.disclaimer !== MAP_DISCLAIMER || !["morning","day","evening","night"].includes(point.time_window))) {
        throw new Error("A Punjab map point failed synthetic-data safeguards. No map markers were displayed.");
      }
      const byId = new Map(rows.map((row) => [row.id, row]));
      const mapped = points.flatMap((point) => {
        const row = byId.get(point.scenario_id);
        if (!row || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return [];
        return [{
          coordinates: [point.longitude, point.latitude] as [number, number],
          category: row.category, scenario: row.scenario, incidentDate: row.incident_date,
          zone: row.city_label.replace(" (synthetic demonstration context)", "") + " · " + point.demo_area,
          timeWindow: point.time_window,
        }];
      });
      if (rows.length !== points.length || mapped.length !== points.length) throw new Error("Punjab scenarios and demonstration map points do not match.");
      setRecords(rows); setMarkers(mapped);
    } catch (cause) {
      setRecords([]); setMarkers([]);
      setError(cause instanceof Error ? cause.message : "Could not load the Punjab synthetic dataset from Supabase.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (preferenceReady && syntheticEnabled) void load();
    else if (preferenceReady) { setRecords([]); setMarkers([]); setLoading(false); }
  }, [load, preferenceReady, syntheticEnabled]);

  const cities = useMemo(() => Array.from(new Map(records.map((record) => [record.city_code, record.city_label.replace(" (synthetic demonstration context)", "")])).entries()).sort((a,b) => a[1].localeCompare(b[1])), [records]);
  const categories = useMemo(() => Array.from(new Set(records.map((record) => record.category))).sort(), [records]);
  const cityCounts = useMemo(() => records.reduce<Record<string, number>>((acc, record) => { acc[record.city_code] = (acc[record.city_code] ?? 0) + 1; return acc; }, {}), [records]);
  const categoryCounts = useMemo(() => records.reduce<Record<string, number>>((acc, record) => { acc[record.category] = (acc[record.category] ?? 0) + 1; return acc; }, {}), [records]);
  const visible = useMemo(() => records.filter((record) => {
    const cityMatch = city === "all" || record.city_code === city;
    const categoryMatch = category === "all" || record.category === category;
    const haystack = [record.id, record.city_label, record.district_label, record.locality_label, record.category, record.scenario].join(" ").toLowerCase();
    return cityMatch && categoryMatch && haystack.includes(query.trim().toLowerCase());
  }), [records, city, category, query]);
  const selectNothing = useCallback(() => undefined, []);


  if (!preferenceReady) return <main className="demo-page"><p role="status">Loading display preferences…</p></main>;
  if (!syntheticEnabled) return <main className="demo-page"><header className="demo-nav"><Link href="/" className="demo-brand"><span>S</span> SafePath</Link><nav aria-label="Settings navigation"><Link href="/settings">Settings</Link><Link href="/">Map workspace</Link></nav></header><section className="demo-hero"><div className="demo-warning">SYNTHETIC DATA IS DISABLED</div><h1>Punjab demonstration data is hidden.</h1><p className="demo-intro">The Punjab dataset and its generated map points are disabled across SafePath. Your regular app workflows remain available.</p><Link href="/settings" className="demo-workflow-card">Open Settings to enable synthetic data</Link></section></main>;
  return (
    <main id="main-content" className="demo-page punjab-demo-page">
      <header className="demo-nav">
        <Link href="/" className="demo-brand"><span>S</span> SafePath</Link>
        <nav aria-label="Demo navigation"><Link href="/demo">Lahore demo</Link><Link href="/settings">Settings</Link><Link href="/data-methodology">Methodology</Link><Link href="/">Map workspace</Link></nav>
      </header>
      <section className="demo-hero">
        <div className="demo-warning"><span aria-hidden="true">ⓘ</span> DEMONSTRATION ONLY · 100% SYNTHETIC DATA</div>
        <p className="demo-eyebrow">SAFEPATH · PUNJAB DATASET</p>
        <h1>Punjab-wide product demonstration.</h1>
        <p className="demo-intro">Explore 144 generated scenarios across 12 Punjab city and district contexts. Every scenario and map point is fictional. City names provide broad presentation context only; no record describes a real incident, neighbourhood, or measured safety condition.</p>
        <div className="demo-stats">
          <article><strong>{loading ? "…" : records.length}</strong><span>synthetic scenarios in Supabase</span></article>
          <article><strong>{loading ? "…" : cities.length}</strong><span>city / district contexts</span></article>
          <article><strong>{loading ? "…" : categories.length}</strong><span>demo categories</span></article>
          <article><strong>0</strong><span>verified incidents or safety claims</span></article>
        </div>
      </section>
      <section className="demo-content punjab-map-section">
        <div className="demo-section-heading"><div><p className="demo-eyebrow">ILLUSTRATIVE MAP</p><h2>Punjab demonstration coverage</h2></div><span className="demo-count">Generated points · not incident locations</span></div>
        <div className="punjab-map-frame">
          <MapCanvas onLocationSelect={selectNothing} selectedPoint={null} initialCenter={PUNJAB_CENTER} initialZoom={6.1} mapLabel="Illustrative map of Punjab with synthetic demonstration markers" demoPoints={markers} />
        </div>
        <p className="punjab-map-note">Map points are generated around approximate city contexts to demonstrate geographic interface behaviour. They are not addresses, incident coordinates, or a representation of actual event distribution.</p>
      </section>
      <section className="demo-content punjab-dataset-section">
        <div className="demo-section-heading"><div><p className="demo-eyebrow">DATA EXPLORER</p><h2>Search Punjab scenarios</h2></div><span className="demo-count">{loading ? "Loading Supabase data…" : `${visible.length} of ${records.length} records`}</span></div>
        {error && <div className="punjab-error" role="alert">{error}<button type="button" onClick={() => void load()}>Retry</button></div>}
        <div className="demo-controls">
          <label>Search records<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search city, category or description…" /></label>
          <label>City / district<select value={city} onChange={(event) => setCity(event.target.value)}><option value="all">All Punjab contexts</option>{cities.map(([code, label]) => <option value={code} key={code}>{label}</option>)}</select></label>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((value) => <option key={value} value={value}>{value.replaceAll("_"," ")}</option>)}</select></label>
        </div>
        <div className="punjab-summary-grid">
          {cities.map(([code,label]) => <button type="button" key={code} className={city === code ? "active" : ""} aria-pressed={city === code} onClick={() => setCity(city === code ? "all" : code)}><span>{label}</span><strong>{cityCounts[code] ?? 0}</strong></button>)}
        </div>
        <div className="demo-category-grid">
          {categories.map((value) => <button type="button" key={value} className={"demo-category" + (category === value ? " active" : "")} aria-pressed={category === value} onClick={() => setCategory(category === value ? "all" : value)}><span>{value.replaceAll("_"," ")}</span><strong>{categoryCounts[value] ?? 0}</strong></button>)}
        </div>
        <div className="demo-record-grid">
          {loading ? <div className="demo-no-results">Loading community observations…</div> : visible.length ? visible.slice(0, 36).map((record) => (
            <article className="demo-record" key={record.id}>
              <div className="demo-record-top"><span className="demo-record-id">Community observation</span><span className="demo-synthetic-tag">Illustrative example</span></div>
              <h3>{categoryLabel(record.category)} concern</h3>
              <p>{categorySummary(record.category, record.city_label.replace(" (synthetic demonstration context)", ""))}</p>
              <div className="demo-record-meta"><span>{record.city_label.replace(" (synthetic demonstration context)", "")}</span><span>{record.incident_date}</span></div>
              <div className="demo-record-disclaimer">Illustrative dataset · Not a verified real-world incident</div>
            </article>
          )) : <div className="demo-no-results">No records match those filters. Adjust the search or filters.</div>}
        </div>
        {visible.length > 36 && <p className="punjab-pagination-note">Showing 36 matching records. Narrow the city, category or search to explore the rest of the dataset.</p>}
      </section>
      <section className="demo-boundary"><div><p className="demo-eyebrow">DATA INTEGRITY</p><h2>Never mixed with live reports.</h2><p>These illustrative records are stored separately from real community reports. They are not used for moderation, verified safety scoring or prediction.</p></div><Link href="/data-methodology">Read the data methodology →</Link></section>
    </main>
  );
}
