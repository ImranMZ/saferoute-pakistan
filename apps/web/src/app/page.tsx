export default function Page() {
  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto" }}>
      <h1 style={{ fontSize: "var(--type-display-size)", lineHeight: "var(--type-display-lh)", fontWeight: 700, marginBottom: 16 }}>SafeRoute Pakistan</h1>
      <hr />
      <h2 style={{ fontSize: "var(--type-h1-size)", lineHeight: "var(--type-h1-lh)", marginTop: 24, marginBottom: 12, fontWeight: 700 }}>Neighbourhood safety map</h2>
      <p style={{ color: "var(--fg-secondary)", marginBottom: 16 }}>Select a city to view neighbourhood safety scores. All data is synthetic — see <a href="/methodology">Methodology</a>.</p>
      <hr />
      <h2 style={{ fontSize: "var(--type-h1-size)", lineHeight: "var(--type-h1-lh)", marginTop: 24, marginBottom: 12, fontWeight: 700 }}>Cities</h2>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <li><a href="/islamabad" style={{ padding: "8px 14px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--fg-primary)", fontSize: "var(--type-small-size)" }}>Islamabad</a></li>
        <li><a href="/multan" style={{ padding: "8px 14px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--fg-primary)", fontSize: "var(--type-small-size)" }}>Multan</a></li>
        <li><a href="/muzaffargarh" style={{ padding: "8px 14px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", color: "var(--fg-primary)", fontSize: "var(--type-small-size)" }}>Muzaffargarh</a></li>
      </ul>
    </div>
  );
}
