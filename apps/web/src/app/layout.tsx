import { Suspense } from "react";
import ClientTabs from "@/components/ClientTabs";
import ClientSearchBar from "@/components/ClientSearchBar";
import QueryProvider from "@/components/QueryProvider";
import EmergencyButton from "@/components/EmergencyButton";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body style={{ minWidth: "320px", overflowX: "hidden" }}>
        <QueryProvider>
          <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)", position: "sticky", top: 0, zIndex: 10 }}>
            <h1 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", margin: 0, fontWeight: 700, letterSpacing: "-0.01em" }}>
              <a href="/" style={{ color: "var(--fg-primary)", textDecoration: "none" }}>SafeRoute Pakistan</a>
            </h1>
            <Suspense fallback={<div style={{ width: 150, height: 28, background: "var(--border-subtle)", borderRadius: "var(--radius-sm)" }} />}>
              <ClientTabs />
            </Suspense>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
              <Suspense fallback={<div style={{ width: 220, height: 28, background: "var(--border-subtle)", borderRadius: "var(--radius-sm)" }} />}>
                <ClientSearchBar />
              </Suspense>
              <span style={{ fontSize: "var(--type-caption-size)", lineHeight: "var(--type-caption-lh)", color: "var(--fg-muted)", border: "1px solid var(--border-subtle)", padding: "2px 8px", borderRadius: "var(--radius-sm)", background: "var(--bg-surface)" }}>Synthetic Demo Data</span>
            </div>
          </header>
          <main style={{ padding: 0, minHeight: "calc(100vh - 120px)" }}>{children}</main>
          <footer style={{ padding: "16px 24px", borderTop: "1px solid var(--border-subtle)", fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", color: "var(--fg-muted)", background: "var(--bg-surface)", display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
            <a href="/methodology" style={{ color: "var(--accent-safety)", fontWeight: 500 }}>Methodology</a>
            <span>Emergency: 15 / 1122 / 16</span>
          </footer>
          <EmergencyButton />
          <PwaInstallPrompt />
        </QueryProvider>
      </body>
    </html>
  );
}
