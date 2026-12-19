"use client";

import Link from "next/link";
import { useSyntheticData } from "@/components/synthetic-data-provider";

export default function SettingsPage() {
  const { enabled, ready, setEnabled } = useSyntheticData();

  return (
    <main id="main-content" className="saved-workspace" data-theme="cream-teal">
      <nav className="nav-rail" aria-label="Main navigation">
        <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link>
        <div className="rail-divider" />
        <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link>
        <Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link>
        <Link className="rail-item" href="/saved" aria-label="Saved" title="Saved">☆</Link>
        <div className="rail-spacer" />
        <Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </nav>
      <section className="saved-panel account-panel">
        <header className="saved-header">
          <span className="section-kicker">PREFERENCES</span>
          <h1>Settings</h1>
          <p>Normal SafePath use keeps demonstration datasets off. This setting is reserved for an intentional internal walkthrough.</p>
        </header>

        <section className="synthetic-setting-card" aria-labelledby="synthetic-setting-title">
          <div className="synthetic-setting-copy">
            <span className="synthetic-setting-eyebrow">DATA DISPLAY</span>
            <h2 id="synthetic-setting-title">Internal demonstration datasets</h2>
            <p>Controls the isolated Lahore and Punjab demonstration explorers. These datasets are not part of the normal map, Explore, reporting, or moderation experience.</p>
            <p className="synthetic-setting-note">Keep this disabled for normal visitors and exhibitions of the real workflows. When enabled, the separate demonstration pages can be opened intentionally. Records remain isolated in read-only tables and are never converted into real reports or safety indicators.</p>
          </div>
          <div className="synthetic-setting-control">
            <span className={ready && enabled ? "synthetic-status is-enabled" : "synthetic-status"} role="status">{!ready ? "Loading preference…" : enabled ? "Enabled" : "Disabled"}</span>
            <button type="button" role="switch" aria-checked={enabled} aria-label="Internal demonstration datasets" className={"synthetic-switch" + (enabled ? " is-on" : "")} disabled={!ready} onClick={() => setEnabled(!enabled)}>
              <span />
            </button>
            <span className="synthetic-switch-label">{enabled ? "Demonstration data enabled" : "Normal system only"}</span>
          </div>
        </section>

        <div className="synthetic-setting-actions">
          <Link className="trip-secondary" href="/">Return to map workspace</Link>
          {enabled && <Link className="trip-secondary" href="/punjab-demo">Open Punjab demonstration</Link>}
        </div>
        <p className="trip-offline-note">This is a browser-level exhibition preference saved on this device. It follows you across SafePath pages and synchronizes to other open SafePath tabs in the same browser. It does not change database contents or permissions.</p>
      </section>
    </main>
  );
}
