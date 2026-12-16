export default function Offline() {
  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", fontWeight: 700 }}>You are offline</h1>
      <p style={{ color: "var(--fg-secondary)", marginTop: 8 }}>Showing cached data. Reconnect to refresh.</p>
      <button style={{ marginTop: 16, padding: "8px 14px", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", fontSize: "var(--type-small-size)", cursor: "pointer" }}>Back to map</button>
    </main>
  );
}
