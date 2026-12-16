import "../styles/globals.css";
import "../styles/design-tokens.css";
export const metadata = { title: "SaferPath Pakistan" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 24px", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
          <h1 style={{ fontSize: "var(--type-h2)", margin: 0, fontWeight: 700 }}>SaferPath Pakistan</h1>
          <nav style={{ display: "flex", gap: 8 }}>
            <a href="/islamabad">Islamabad</a>
            <a href="/multan">Multan</a>
            <a href="/muzaffargarh">Muzaffargarh</a>
          </nav>
          <input placeholder="Search neighbourhood" style={{ marginLeft: "auto", padding: "6px 10px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }} />
          <span style={{ fontSize: "var(--type-caption)", color: "var(--fg-muted)", border: "1px solid var(--border-subtle)", padding: "2px 8px", borderRadius: "var(--radius-sm)" }}>Synthetic Demo Data</span>
        </header>
        <main>{children}</main>
        <footer style={{ padding: "16px 24px", borderTop: "1px solid var(--border-subtle)", fontSize: "var(--type-small)", color: "var(--fg-muted)", display: "flex", justifyContent: "space-between" }}>
          <a href="/methodology">Methodology</a>
          <span>Emergency: 15 / 1122 / 16</span>
        </footer>
      </body>
    </html>
  );
}
