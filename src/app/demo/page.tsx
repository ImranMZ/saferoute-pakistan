"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import fixture from "@/data/synthetic-lahore-fixture.json";
import "./demo.css";

type DemoRecord = (typeof fixture.records)[number];
const categories = ["all", ...Array.from(new Set(fixture.records.map((record) => record.category)))];

export default function DemoPage() {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const records = useMemo(() => fixture.records.filter((record) => {
    const matchesCategory = category === "all" || record.category === category;
    const text = (record.id + " " + record.category + " " + record.scenario + " " + record.locality_label).toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [category, query]);

  const counts = useMemo(() => fixture.records.reduce<Record<string, number>>((result, record) => {
    result[record.category] = (result[record.category] ?? 0) + 1;
    return result;
  }, {}), []);

  return (
    <main className="demo-page">
      <header className="demo-nav">
        <Link href="/" className="demo-brand"><span>S</span> SafePath</Link>
        <nav aria-label="Demo navigation"><Link href="/">Map workspace</Link><Link href="/explore">Explore</Link><Link href="/data-methodology">Methodology</Link></nav>
      </header>

      <section className="demo-hero">
        <div className="demo-warning"><span aria-hidden="true">ⓘ</span> DEMONSTRATION ONLY · 100% SYNTHETIC DATA</div>
        <p className="demo-eyebrow">SAFEPATH · INTERACTIVE PRODUCT DEMO</p>
        <h1>Community safety, clearly presented.</h1>
        <p className="demo-intro">Explore a fictional dataset that demonstrates how SafePath can organize community observations, support category filtering, and communicate data limitations. These are not real incidents and do not describe actual Lahore locations.</p>
        <div className="demo-stats">
          <article><strong>{fixture.record_count}</strong><span>fictional scenarios</span></article>
          <article><strong>{Object.keys(counts).length}</strong><span>demo categories</span></article>
          <article><strong>0</strong><span>real-world claims</span></article>
          <article><strong>0</strong><span>verified locations</span></article>
        </div>
      </section>

      <section className="demo-content">
        <div className="demo-section-heading"><div><p className="demo-eyebrow">SAMPLE DATA EXPLORER</p><h2>Browse fictional reports</h2></div><span className="demo-count">{records.length} of {fixture.record_count} shown</span></div>
        <div className="demo-controls">
          <label>Search demo records<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search category, scenario, or demo zone" /></label>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((value) => <option key={value} value={value}>{value === "all" ? "All categories" : value.replaceAll("_", " ")}</option>)}</select></label>
        </div>
        <div className="demo-category-grid">
          {Object.entries(counts).map(([name, count]) => <button key={name} type="button" className={category === name ? "demo-category active" : "demo-category"} onClick={() => setCategory(category === name ? "all" : name)}><span>{name.replaceAll("_", " ")}</span><strong>{count}</strong></button>)}
        </div>
        <div className="demo-record-grid">
          {records.map((record: DemoRecord) => <article className="demo-record" key={record.id}>
            <div className="demo-record-top"><span className="demo-record-id">{record.id}</span><span className="demo-synthetic-tag">SYNTHETIC</span></div>
            <h3>{record.category.replaceAll("_", " ")}</h3>
            <p>{record.scenario}</p>
            <div className="demo-record-meta"><span>{record.locality_label}</span><span>Fictional date · {record.incident_date}</span></div>
            <div className="demo-record-disclaimer">FICTIONAL TEST DATA — NOT A REAL INCIDENT</div>
          </article>)}
          {records.length === 0 && <div className="demo-no-results"><strong>No matching demo records</strong><p>Try another search term or select a different category.</p><button type="button" onClick={() => { setCategory("all"); setQuery(""); }}>Clear filters</button></div>}
        </div>
      </section>

      <section className="demo-boundary">
        <div><p className="demo-eyebrow">IMPORTANT DATA BOUNDARY</p><h2>Demo records never become live reports.</h2><p>This demonstration dataset is isolated from the production community-report feed and moderation queue. It contains no real coordinates, source links, reporter identities, verification claims, risk scores, or safety predictions. Real-world safety status remains unknown wherever verified evidence is unavailable.</p></div>
        <Link href="/data-methodology">Read the full data methodology →</Link>
      </section>
      <footer className="demo-footer">SafePath · Synthetic presentation environment · Dataset v{fixture.dataset_version} · Seed {fixture.generation_seed}</footer>
    </main>
  );
}
