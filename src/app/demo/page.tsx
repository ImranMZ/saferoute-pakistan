"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import "./demo.css";

function categoryLabel(value: string) { return value.replaceAll("_", " ").split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "); }
function categorySummary(value: string, city: string) { return `An illustrative community report concerning ${categoryLabel(value).toLowerCase()} in ${city}. This generated example does not describe a real incident.`; }

type DemoRecord = {
  id: string; synthetic: boolean; evidence_tier: string; publication_status: string;
  incident_date: string; city_label: string; locality_label: string; category: string;
  scenario: string; disclaimer: string; generation_seed: number; dataset_version: string;
};

export default function DemoPage() {
  const { enabled: syntheticEnabled, ready: preferenceReady } = useSyntheticData();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState<DemoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecords = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: queryError } = await supabase.from("demo_scenarios")
        .select("id,synthetic,evidence_tier,publication_status,incident_date,city_label,locality_label,category,scenario,disclaimer,generation_seed,dataset_version")
        .order("incident_date", { ascending: false }).order("id", { ascending: true });
      if (queryError) throw queryError;
      const safeRecords = (data ?? []).filter((record) =>
        record.synthetic === true && record.evidence_tier === "synthetic_test" &&
        record.publication_status === "test_only" && record.locality_label.startsWith("DEMO-ZONE-") &&
        record.disclaimer === "FICTIONAL TEST DATA — NOT A REAL INCIDENT"
      );
      if (safeRecords.length !== (data ?? []).length) throw new Error("A record did not meet the synthetic-data safeguards. No records were displayed.");
      setRecords(safeRecords);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load the synthetic dataset from Supabase.");
      setRecords([]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (preferenceReady && syntheticEnabled) void loadRecords();
    else if (preferenceReady) { setRecords([]); setLoading(false); }
  }, [loadRecords, preferenceReady, syntheticEnabled]);
  const categories = useMemo(() => ["all", ...Array.from(new Set(records.map((record) => record.category))).sort()], [records]);
  const visibleRecords = useMemo(() => records.filter((record) => {
    const matchesCategory = category === "all" || record.category === category;
    const text = (record.id + " " + record.category + " " + record.scenario + " " + record.locality_label).toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [records, category, query]);
  const counts = useMemo(() => records.reduce<Record<string, number>>((result, record) => {
    result[record.category] = (result[record.category] ?? 0) + 1; return result;
  }, {}), [records]);
  const zoneStats = useMemo(() => {
    const zones = new Map<string, { total: number; categories: Record<string, number> }>();
    for (const record of records) {
      const zone = zones.get(record.locality_label) ?? { total: 0, categories: {} };
      zone.total += 1;
      zone.categories[record.category] = (zone.categories[record.category] ?? 0) + 1;
      zones.set(record.locality_label, zone);
    }
    return Array.from(zones.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [records]);
  const seed = records[0]?.generation_seed ?? 6202619;
  const version = records[0]?.dataset_version ?? "1.0.0";
  if (!preferenceReady) return <main className="demo-page"><p role="status">Loading display preferences…</p></main>;
  if (!syntheticEnabled) return <main className="demo-page"><header className="demo-nav"><Link href="/" className="demo-brand"><span>S</span> SafePath</Link><nav aria-label="Settings navigation"><Link href="/settings">Settings</Link><Link href="/">Map workspace</Link></nav></header><section className="demo-hero"><div className="demo-warning">SYNTHETIC DATA IS DISABLED</div><h1>Demonstration data is hidden.</h1><p className="demo-intro">Synthetic datasets and generated map points are disabled across SafePath. Your regular app workflows remain available.</p><Link href="/settings" className="demo-workflow-card">Open Settings to enable synthetic data</Link></section></main>;


  return (
    <main className="demo-page">
      <header className="demo-nav">
        <Link href="/" className="demo-brand"><span>S</span> SafePath</Link>
        <nav aria-label="Demo navigation"><Link href="/">Map workspace</Link><Link href="/explore">Explore</Link><Link href="/punjab-demo">Punjab dataset</Link><Link href="/settings">Settings</Link><Link href="/data-methodology">Methodology</Link></nav>
      </header>
      <section className="demo-hero">
        <div className="demo-warning"><span aria-hidden="true">ⓘ</span> DEMONSTRATION ONLY · 100% SYNTHETIC DATA</div>
        <p className="demo-eyebrow">SAFEPATH · INTERACTIVE PRODUCT DEMO</p>
        <h1>Community safety, clearly presented.</h1>
        <p className="demo-intro">Explore fictional scenarios stored in SafePath&apos;s Supabase database. Search and filter sample records to see how the product organizes information. These are not real incidents and do not describe actual Lahore locations.</p>
        <div className="demo-stats">
          <article><strong>{loading ? "…" : records.length}</strong><span>fictional scenarios in Supabase</span></article>
          <article><strong>{loading ? "…" : Object.keys(counts).length}</strong><span>demo categories</span></article>
          <article><strong>0</strong><span>real-world claims</span></article>
          <article><strong>0</strong><span>verified locations</span></article>
        </div>
      </section>
      <section className="demo-content demo-workflows">
        <div className="demo-section-heading"><div><p className="demo-eyebrow">PRODUCT WALKTHROUGH</p><h2>Explore the working features</h2></div><span className="demo-count">Interactive app workflows</span></div>
        <div className="demo-workflow-grid">
          <Link href="/" className="demo-workflow-card"><span>01 · MAP</span><strong>Map & synthetic overlay</strong><p>Search locations, switch basemaps, and enable clearly labelled demo markers with time filters.</p><em>Open map workspace →</em></Link>
          <Link href="/explore" className="demo-workflow-card"><span>02 · EXPLORE</span><strong>Explore & save places</strong><p>Search for places, select a map point, and save it to your private library after signing in.</p><em>Explore places →</em></Link>
          <Link href="/routes" className="demo-workflow-card"><span>03 · ROUTES</span><strong>Plan a journey</strong><p>Compare driving, walking and cycling directions, save a route, and start an offline trip summary.</p><em>Plan a route →</em></Link>
          <Link href="/report" className="demo-workflow-card"><span>04 · REPORT</span><strong>Submit an observation</strong><p>Authenticated users can submit private reports and optional evidence for moderator review.</p><em>Open reporting →</em></Link>
          <Link href="/sos" className="demo-workflow-card"><span>05 · SOS</span><strong>Trusted contacts</strong><p>Manage consent-confirmed contacts and prepare a location share that you send yourself.</p><em>Open SOS tools →</em></Link>
          <Link href="/login" className="demo-workflow-card"><span>06 · ACCOUNT</span><strong>Sign in or register</strong><p>Email and password account creation, profile settings, and email password recovery. No SMS OTP.</p><em>Open account access →</em></Link>
          <Link href="/admin/reports" className="demo-workflow-card"><span>07 · MODERATION</span><strong>Moderator workspace</strong><p>Private review, evidence and audit workflows are available only to genuinely assigned moderators.</p><em>Open moderator console →</em></Link>
        </div>
        <p className="demo-workflow-note">Account-dependent features require a real signed-in account. The moderator console is not simulated and does not create demo moderator identities.</p>
      </section>

      <section className="demo-content demo-zone-section">
        <div className="demo-section-heading"><div><p className="demo-eyebrow">AREA SUMMARY</p><h2>Area summaries</h2></div><span className="demo-count">Schematic · not geographic</span></div>
        <p className="demo-zone-note">These labelled tiles are abstract dataset groupings, not real neighbourhoods, boundaries, map coordinates or safety rankings.</p>
        <div className="demo-zone-grid">
          {zoneStats.map(([zone, stats]) => <article className="demo-zone-card" key={zone}>
            <div><span>{zone}</span><strong>{stats.total}</strong></div><p>synthetic scenarios</p>
            <div className="demo-zone-categories">{Object.entries(stats.categories).sort((a,b) => b[1]-a[1]).map(([name,count]) => <span key={name}>{name.replaceAll("_"," ")} · {count}</span>)}</div>
          </article>)}
          {!loading && zoneStats.length === 0 && <div className="demo-no-results">Zone summaries appear when Supabase records are loaded.</div>}
        </div>
      </section>

      <section className="demo-content">
        <div className="demo-section-heading"><div><p className="demo-eyebrow">COMMUNITY OBSERVATIONS</p><h2>Browse community observations</h2></div><span className="demo-count">{loading ? "Loading…" : `${visibleRecords.length} of ${records.length} shown`}</span></div>
        {error && <div className="demo-no-results" role="alert"><strong>Demo data could not be loaded</strong><p>{error}</p><button type="button" onClick={() => void loadRecords()}>Retry database connection</button></div>}
        {!error && <>
          <div className="demo-controls">
            <label>Search community observations<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search category, description, or city" /></label>
            <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((value) => <option key={value} value={value}>{value === "all" ? "All categories" : value.replaceAll("_", " ")}</option>)}</select></label>
          </div>
          <div className="demo-category-grid">{Object.entries(counts).map(([name, count]) => <button key={name} type="button" className={category === name ? "demo-category active" : "demo-category"} onClick={() => setCategory(category === name ? "all" : name)}><span>{name.replaceAll("_", " ")}</span><strong>{count}</strong></button>)}</div>
          <div className="demo-record-grid">
            {loading ? <div className="demo-no-results" role="status">Loading synthetic records from Supabase…</div> : visibleRecords.map((record) => <article className="demo-record" key={record.id}>
              <div className="demo-record-top"><span className="demo-record-id">Community observation</span><span className="demo-synthetic-tag">Illustrative example</span></div>
              <h3>{categoryLabel(record.category)} concern</h3><p>{categorySummary(record.category, record.city_label)}</p>
              <div className="demo-record-meta"><span>{record.city_label}</span><span>Example date · {record.incident_date}</span></div>
              <div className="demo-record-disclaimer">Illustrative dataset · Not a verified real-world incident</div>
            </article>)}
            {!loading && visibleRecords.length === 0 && <div className="demo-no-results"><strong>{records.length ? "No matching demo records" : "No demo records found"}</strong><p>{records.length ? "Try another search term or select a different category." : "The synthetic dataset has not been seeded into Supabase yet."}</p><button type="button" onClick={() => { setCategory("all"); setQuery(""); }}>Clear filters</button></div>}
          </div>
        </>}
      </section>
      <section className="demo-boundary">
        <div><p className="demo-eyebrow">IMPORTANT DATA BOUNDARY</p><h2>Demo records never become live reports.</h2><p>This dataset is stored in a dedicated read-only Supabase table. It is isolated from community reports, evidence storage and moderation workflows. It contains no real coordinates, source links, reporter identities, verification claims, risk scores, or safety predictions. Real-world safety status remains unknown wherever verified evidence is unavailable.</p></div>
        <Link href="/data-methodology">Read the full data methodology →</Link>
      </section>
      <footer className="demo-footer">SafePath · Synthetic presentation environment · Dataset v{version} · Seed {seed} · Supabase-backed</footer>
    </main>
  );
}
