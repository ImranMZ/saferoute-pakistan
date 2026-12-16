export default function Methodology() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24, minHeight: "calc(100vh - 120px)" }}>
      <h1 style={{ fontSize: "var(--type-display-size)", lineHeight: "var(--type-display-lh)", fontWeight: 700, marginBottom: 20 }}>Methodology</h1>
      <a href="/" style={{ display: "inline-block", marginBottom: 16, fontSize: "var(--type-small-size)", color: "var(--accent-safety)", textDecoration: "none", fontWeight: 500 }}>&larr; Back to map</a>
      <hr style={{ marginBottom: 24 }} />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>1. Why synthetic</h2>
        <p style={{ color: "var(--fg-secondary)", marginBottom: 8 }}>No official street-level crime data exists in Pakistan (SRS 7.1), so v1 is a simulation to prove the system architecture works.</p>
        <p style={{ color: "var(--fg-muted)", fontSize: "var(--type-caption-size)" }}>Every row carries <code style={{ background: "var(--bg-elevated)", padding: "1px 4px", borderRadius: "var(--radius-sm)" }}>data_source=synthetic</code>.</p>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>2. District archetypes</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-subtle)" }}>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>District</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Archetype</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Base crime /100k</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Population</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Radius km</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Islamabad</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>Capital / Low-density</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>78</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>2,352,000</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>12</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Multan</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>Commercial Hub</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>112</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>1,984,000</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>14</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Muzaffargarh</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>Underserved / Semi-rural</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>88</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>1,487,000</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>10</td>
            </tr>
          </tbody>
        </table>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>3. Distance-decay formulas</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-subtle)" }}>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Metric</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Formula</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontFamily: "var(--type-mono-size) monospace" }}>Population</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>pop ~ exp(-d/4)</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontFamily: "var(--type-mono-size) monospace" }}>Road</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>road ~ exp(-d/5)</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontFamily: "var(--type-mono-size) monospace" }}>Commercial</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>commercial ~ exp(-d/3)</td>
            </tr>
            <tr>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontFamily: "var(--type-mono-size) monospace" }}>Police</td>
              <td style={{ padding: "8px 0", color: "var(--fg-secondary)" }}>1 / (1 + d * 0.35)</td>
            </tr>
          </tbody>
        </table>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>4. Weights table</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-subtle)" }}>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Metric</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Weight</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Population density</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>0.4</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Road density</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>0.3</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Commercial density</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>0.2</td>
            </tr>
            <tr>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Police proximity</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>0.1</td>
            </tr>
          </tbody>
        </table>
        <p style={{ marginTop: 8, fontSize: "var(--type-small-size)", color: "var(--fg-secondary)" }}>cell_weight = pop×0.4 + road×0.3 + commercial×0.2 + police×0.1</p>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>5. Safety formula</h2>
        <p style={{ color: "var(--fg-secondary)", marginBottom: 8 }}><code style={{ background: "var(--bg-elevated)", padding: "2px 4px", borderRadius: "var(--radius-sm)", fontSize: "var(--type-small-size)" }}>safety_index = 100 - min(100, normalised_per100k × category_weight_sum)</code>, clamped to 5–95.</p>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-subtle)" }}>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Category</th>
              <th style={{ padding: "8px 0", color: "var(--fg-muted)", fontWeight: 600 }}>Weight</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Murder</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>5.0</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Robbery</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>3.0</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Assault</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>2.0</td>
            </tr>
            <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Theft</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>1.0</td>
            </tr>
            <tr>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)" }}>Other</td>
              <td style={{ padding: "8px 0", color: "var(--fg-primary)", fontWeight: 600 }}>0.5</td>
            </tr>
          </tbody>
        </table>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>6. Incident generation</h2>
        <ul style={{ color: "var(--fg-secondary)", marginBottom: 8, paddingLeft: 20, lineHeight: 1.8 }}>
          <li>prob = (100 - safety) / 100 × 0.85</li>
          <li>category sampled from cell breakdown_json</li>
          <li>hour sampled from time_profile_json</li>
          <li>source = <code style={{ background: "var(--bg-elevated)", padding: "1px 4px", borderRadius: "var(--radius-sm)" }}>synthetic</code>, verified = false</li>
        </ul>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>7. Limitations</h2>
        <ul style={{ color: "var(--fg-secondary)", marginBottom: 8, paddingLeft: 20, lineHeight: 1.8 }}>
          <li>NOT FIR data</li>
          <li>NOT real news / not real incident reports</li>
          <li>NOT for police or emergency decisions</li>
          <li>Demo only — synthetic-first architecture validation</li>
        </ul>
      </section>
      <hr />

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700, marginBottom: 8 }}>8. Reproducibility</h2>
        <p style={{ color: "var(--fg-secondary)", marginBottom: 8 }}>Seed <b>42</b>. Configuration in <code style={{ background: "var(--bg-elevated)", padding: "2px 4px", borderRadius: "var(--radius-sm)" }}>apps/etl/generation_config.json</code>. Re-run the generator to produce an identical dataset.</p>
        <p style={{ color: "var(--fg-muted)", fontSize: "var(--type-caption-size)" }}>Districts: 3 &nbsp;•&nbsp; Neighborhoods: 540 &nbsp;•&nbsp; Incidents: 135 &nbsp;•&nbsp; Schools: 300</p>
      </section>
    </main>
  );
}
