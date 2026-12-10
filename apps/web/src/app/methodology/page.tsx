export default function Methodology() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: "var(--type-h1)" }}>Methodology</h1>
      <hr />
      <section><h2>1. Why synthetic</h2><p>No official street-level crime data exists in Pakistan; synthetic data tests the architecture.</p></section>
      <hr />
      <section><h2>2. District archetypes</h2><p>Islamabad (capital/low-density), Multan (commercial hub), Muzaffargarh (underserved/semi-rural).</p></section>
      <hr />
      <section><h2>3. Distance-decay</h2><p>pop ~ exp(-d/4), road ~ exp(-d/5), commercial ~ exp(-d/3).</p></section>
      <hr />
      <section><h2>4. Weights</h2><table><tbody><tr><td>Population density</td><td>0.4</td></tr><tr><td>Road density</td><td>0.3</td></tr><tr><td>Commercial density</td><td>0.2</td></tr><tr><td>Police proximity</td><td>0.1</td></tr></tbody></table></section>
      <hr />
      <section><h2>5. Safety formula</h2><p>safety_index = 100 - min(100, normalised_per100k * category_weight_sum), clamp 5-95. Category weights: Murder 5.0, Robbery 3.0, Assault 2.0, Theft 1.0, Other 0.5.</p></section>
      <hr />
      <section><h2>6. Incident generation</h2><p>prob = (100-safety)/100 * 0.6; category from cell breakdown; time from time_profile.</p></section>
      <hr />
      <section><h2>7. Limitations</h2><p>Not FIR data, not real news, synthetic only.</p></section>
      <hr />
      <section><h2>8. Reproducibility</h2><p>Seed 42. Re-run generator to reproduce identical CSVs.</p></section>
    </main>
  );
}
