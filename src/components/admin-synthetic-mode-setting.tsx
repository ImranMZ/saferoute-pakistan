"use client";

import { useSyntheticData } from "@/components/synthetic-data-provider";

export default function AdminSyntheticModeSetting() {
  const { enabled, ready, setEnabled, records, mapPoints, dataLoading, dataError } = useSyntheticData();
  return (
    <section className="admin-panel admin-synthetic-mode-setting" aria-labelledby="admin-synthetic-mode-title">
      <div className="admin-panel-heading">
        <div><p className="admin-kicker">GLOBAL ADMIN DATA SOURCE</p><h2 id="admin-synthetic-mode-title">Synthetic Mode</h2></div>
        <span className={enabled ? "admin-governance-state enforced" : "admin-governance-state pending"}>{!ready ? "Loading" : enabled ? "ON · SYNTHETIC" : "OFF · LIVE DATA"}</span>
      </div>
      <p>When enabled, admin pages must use clearly labelled fictional records for their read views. When disabled, pages use their normal authorised live-data sources.</p>
      <label className="admin-synthetic-mode-toggle">
        <span><strong>Use synthetic data across the admin portal</strong><small>Shared with the public Synthetic Mode preference on this browser.</small></span>
        <input type="checkbox" role="switch" checked={enabled} disabled={!ready || dataLoading} onChange={(event) => setEnabled(event.target.checked)} />
      </label>
      <p className="admin-note" role="status">{!ready ? "Loading saved preference…" : enabled ? dataLoading ? "Loading and validating synthetic datasets…" : dataError ? "Synthetic data unavailable: " + dataError : records.length + " fictional records and " + mapPoints.length + " synthetic map points loaded. No production writes or dispatches are permitted in this mode." : "Live-data mode is active. Normal role and database permissions remain enforced."}</p>
      <p className="admin-note">Synthetic Mode is a read-source preference, not a permission grant. Synthetic records must never be published as real incidents, and actions must remain simulated while this mode is on.</p>
    </section>
  );
}
