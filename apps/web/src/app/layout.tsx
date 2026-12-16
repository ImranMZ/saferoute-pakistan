import "../styles/globals.css";
import "../styles/design-tokens.css";
export const metadata = { title: "SafeRoute Pakistan" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ minWidth: "320px", overflowX: "hidden" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)", position: "sticky", top: 0, zIndex: 10 }}>
          <h1 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", margin: 0, fontWeight: 700, letterSpacing: "-0.01em" }}>SafeRoute Pakistan</h1>
          <nav style={{ display: "flex", gap: 6, marginLeft: 24 }}>
            <a href="/islamabad" style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", color: "var(--fg-secondary)", padding: "6px 10px", borderRadius: "var(--radius-sm)" }}>Islamabad</a>
            <a href="/multan" style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", color: "var(--fg-secondary)", padding: "6px 10px", borderRadius: "var(--radius-sm)" }}>Multan</a>
            <a href="/muzaffargarh" style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", color: "var(--fg-secondary)", padding: "6px 10px", borderRadius: "var(--radius-sm)" }}>Muzaffargarh</a>
          </nav>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
            <input placeholder="Search neighbourhood…" style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", padding: "6px 10px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", background: "var(--bg-surface)", width: 200, maxWidth: "100%" }} />
            <span style={{ fontSize: "var(--type-caption-size)", lineHeight: "var(--type-caption-lh)", color: "var(--fg-muted)", border: "1px solid var(--border-subtle)", padding: "2px 8px", borderRadius: "var(--radius-sm)", background: "var(--bg-surface)" }}>Synthetic Demo Data</span>
          </div>
        </header>
        <main style={{ padding: 0, minHeight: "calc(100vh - 120px)" }}>{children}</main>
        <footer style={{ padding: "16px 24px", borderTop: "1px solid var(--border-subtle)", fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", color: "var(--fg-muted)", background: "var(--bg-surface)", display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
          <a href="/methodology" style={{ color: "var(--accent-safety)", fontWeight: 500 }}>Methodology</a>
          <span>Emergency: 15 / 1122 / 16</span>
        </footer>
      </body>
    </html>
  );
}
