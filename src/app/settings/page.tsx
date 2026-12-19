"use client";

import Link from "next/link";
import { useSyntheticData } from "@/components/synthetic-data-provider";

export default function SettingsPage() {
  const { enabled, ready, setEnabled, records, dataLoading, dataError } = useSyntheticData();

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
          <p>Switch between the real-data view and a site-wide illustrative dataset for product walkthroughs.</p>
        </header>

        <section className="synthetic-setting-card" aria-labelledby="synthetic-setting-title">
          <div className="synthetic-setting-copy">
            <span className="synthetic-setting-eyebrow">DATA DISPLAY</span>
            <h2 id="synthetic-setting-title">Illustrative dataset mode</h2>
            <p>When ON, SafePath uses an isolated browser simulation for supported workflows: maps and area context, observation submission and history, saved places and routes, notifications, profile preferences, trusted contacts, and a practice moderation queue. When OFF, these workflows use the normal real-data and account-backed paths.</p>
            <p className="synthetic-setting-note">Simulation submissions, contact details, profile preferences, review actions and evidence labels stay in this browser only. No evidence file is uploaded. The practice queue is separate from real moderation and uses no real or fabricated moderator account. Simulated entries never become verified incidents, safety scores or predictions. A site-wide notice remains visible while this mode is ON.</p>
          </div>
          <div className="synthetic-setting-control">
            <span className={ready && enabled ? "synthetic-status is-enabled" : "synthetic-status"} role="status">{!ready ? "Loading preference…" : enabled ? "Enabled" : "Disabled"}</span>
            <button type="button" role="switch" aria-checked={enabled} aria-label="Illustrative dataset mode" className={"synthetic-switch" + (enabled ? " is-on" : "")} disabled={!ready} onClick={() => setEnabled(!enabled)}>
              <span />
            </button>
            <span className="synthetic-switch-label">{enabled ? "Illustrative dataset active across SafePath" : "Real-data view"}</span>
          </div>
        </section>

        <div className="synthetic-setting-actions">
          <Link className="trip-secondary" href="/">Return to map workspace</Link>
          {enabled && <Link className="trip-secondary" href="/punjab-demo">Browse illustrative records</Link>}{enabled && <Link className="trip-secondary" href="/demo">Browse Lahore records</Link>}{enabled && <Link className="trip-secondary" href="/simulation/moderation">Practice moderation</Link>}{enabled && <Link className="trip-secondary" href="/notifications">Notifications</Link>}
        </div>
        <p className="trip-offline-note">{enabled ? (dataLoading ? "Loading the illustrative dataset…" : dataError ? dataError : `${records.length} illustrative records loaded from the isolated dataset.`) : "This browser-level preference is saved on this device and synchronizes to other open SafePath tabs."} It changes what is displayed, not database contents or permissions.</p>
      </section>
    </main>
  );
}
