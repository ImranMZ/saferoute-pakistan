import Link from "next/link";
import "../methodology.css";

const principles = [
  ["Not real incidents", "Every row is generated for software testing and product walkthroughs. No row describes a known or alleged real-world event."],
  ["Not a crime map", "When illustrative dataset mode is ON, generated records and map points appear across SafePath map and area views. They remain visibly identified as illustrative and are never treated as verified safety information."],
  ["Never mixed with live data", "Synthetic records remain stored in isolated read-only datasets. When the global illustrative mode is ON, they appear in map and area views for product walkthroughs. They are never inserted into real community reports, personal report histories, evidence storage, or moderator queues."],
  ["Not for prediction", "Do not train, validate, or publish real-world crime predictions from this artificial dataset."],
];

const categories = [
  ["Theft", "32"],
  ["Harassment", "32"],
  ["Assault", "32"],
  ["Robbery", "32"],
  ["Road safety", "32"],
  ["Property damage", "32"],
];

export const metadata = {
  title: "Synthetic Data & Methodology | SafePath",
  description: "How SafePath creates, labels, limits, and separates synthetic test data from real-world safety information.",
};

export default function DataMethodologyPage() {
  return (
    <main className="methodology-page">
      <header className="methodology-nav">
        <Link href="/" className="methodology-brand"><span>S</span> SafePath</Link>
        <nav aria-label="Page navigation">
          <Link href="/">Map</Link>
          <Link href="/explore">Explore</Link>
          <Link href="/data-methodology" aria-current="page">Data methodology</Link>
        </nav>
      </header>

      <section className="methodology-hero">
        <span className="methodology-eyebrow">TRANSPARENCY · DATA INTEGRITY</span>
        <div className="methodology-alert"><span aria-hidden="true">ⓘ</span><strong>THIS DATA IS 100% SYNTHETIC — NOT REAL CRIME DATA</strong></div>
        <h1>SafePath data declaration</h1>
        <p>SafePath provides an optional illustrative dataset mode. When enabled in Settings, generated records appear across maps and relevant area views so visitors can experience the interface with populated examples. These examples are not real incidents, community submissions, or measured safety conditions. They remain stored separately from real user-submitted reports and verified evidence; where verified evidence is unavailable, the interface does not claim an area is safe.</p>
        <div className="methodology-meta"><span>Optional illustrative mode</span><span>·</span><span>Lahore and Punjab illustrative datasets</span><span>·</span><span>192 illustrative records across 12 Punjab city contexts</span></div>
      </section>

      <section className="methodology-section">
        <div className="methodology-section-heading"><span>01 / NON-NEGOTIABLES</span><h2>What this dataset is — and is not</h2></div>
        <div className="methodology-principles">
          {principles.map(([title, body], index) => <article className="methodology-principle" key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}
        </div>
      </section>

      <section className="methodology-section methodology-dark">
        <div className="methodology-section-heading"><span>02 / GENERATION APPROACH</span><h2>Controlled, reproducible test scenarios</h2></div>
        <p className="methodology-section-intro">Synthetic test fixtures are generated deterministically for software validation. Their dates, labels, coordinates and category distributions are artificial and must never be interpreted as incident frequency or geographic risk.</p>
        <div className="methodology-stats"><div><strong>192</strong><span>illustrative records across Lahore and Punjab</span></div><div><strong>12</strong><span>city / district contexts</span></div><div><strong>192</strong><span>illustrative map points</span></div><div><strong>0</strong><span>source articles</span></div></div>
        <div className="methodology-category-list">{categories.map(([name, count]) => <div key={name}><span>{name}</span><strong>{count}</strong></div>)}</div>
        <p className="methodology-footnote">Category counts combine the Lahore and Punjab illustrative fixtures. They are design choices only and must never be interpreted as incident totals, prevalence, trends, or comparative risk.</p>
      </section>

      <section className="methodology-section">
        <div className="methodology-section-heading"><span>03 / EVIDENCE SEPARATION</span><h2>Four distinct evidence tiers</h2></div>
        <div className="methodology-tiers">
          <article><span className="tier-number">01</span><div><h3>Observed media reports</h3><p>Real published reports with traceable sources, dates, careful wording, and human review. A report is not automatically a confirmed crime.</p><small>Real-world evidence · provenance required</small></div></article>
          <article><span className="tier-number">02</span><div><h3>Research-derived aggregates</h3><p>University, NGO, and civil-society findings retained with their sample, method, geography, period, and limitations. Never converted into individual incidents.</p><small>Aggregate research · study context required</small></div></article>
          <article><span className="tier-number">03</span><div><h3>Modelled estimates</h3><p>Not enabled in the pilot. Any future estimate requires adequate representative observations, independent validation, uncertainty, and transparent bias limitations.</p><small>Future only · not a recorded incident</small></div></article>
          <article className="tier-synthetic"><span className="tier-number">04</span><div><h3>Synthetic test data</h3><p>Fictional records generated for testing and product walkthroughs. Always labelled, isolated, and excluded from real-world analytics and model training.</p><small>Current fixture · fictional by design</small></div></article>
        </div>
      </section>

      <section className="methodology-section methodology-boundary">
        <div className="methodology-section-heading"><span>04 / DATA BOUNDARY</span><h2>How we prevent accidental misuse</h2></div>
        <ul>
          <li>Each generated record carries <code>synthetic: true</code> and <code>evidence_tier: &quot;synthetic_test&quot;</code>.</li>
          <li>Fictional zone labels are not actual neighbourhoods. The base scenario records have null coordinates. Separate read-only Lahore and Punjab demo map tables contain generated presentation coordinates; every pin is labelled synthetic and does not identify an actual incident location.</li>
          <li>The JSON fixtures are version controlled and mirrored into dedicated read-only Supabase tables. They are never inserted into the live community-report table or moderation queue.</li>
          <li>Production incident feeds must explicitly exclude synthetic records; a missing source or verification record is not silently accepted.</li>
          <li>When the global setting is ON, illustrative records appear across map and area views. They remain segregated from real user-generated reports, evidence, personal report histories, and moderation workflows.</li>
        </ul>
      </section>

      <footer className="methodology-footer">
        <div><strong>SafePath data integrity commitment</strong><p>We would rather show “data unavailable” than present invented information as fact. Missing data does not mean an area is safe.</p></div>
        <Link href="/">Return to SafePath map →</Link>
      </footer>
    </main>
  );
}
