"use client";

import { useSyntheticData } from "@/components/synthetic-data-provider";

export default function AdminSyntheticModeSetting() {
  const { enabled, ready, setEnabled, records, mapPoints, dataLoading, dataError } = useSyntheticData();
  return (
    <section className="admin-panel admin-synthetic-mode-setting" aria-labelledby="admin-synthetic-mode-title">
      <div className="admin-panel-heading">
        <div><p className="admin-kicker">SHARED DATA DISPLAY</p><h2 id="admin-synthetic-mode-title">Synthetic Mode</h2></div>
        <span className={enabled ? "admin-governance-state enforced" : "admin-governance-state pending"}>{!ready ? "Loading" : enabled ? "ON · SAMPLE DATA" : "OFF · LIVE DATA"}</span>
      </div>
      <p>When enabled, supported admin pages show clearly labelled sample records. When disabled, pages return to their normal data sources.</p>
      <label className="admin-synthetic-mode-toggle">
        <span><strong>Show sample data across the admin portal</strong><small>Uses the same saved preference as the public portal on this browser.</small></span>
        <input type="checkbox" role="switch" checked={enabled} disabled={!ready} onChange={(event) => setEnabled(event.target.checked)} />
      </label>
      <p className="admin-note" role="status">{!ready ? "Loading saved setting…" : enabled ? dataLoading ? "Loading and checking sample data…" : dataError ? "Sample data unavailable: " + dataError : records.length + " sample records and " + mapPoints.length + " sample map points loaded. Changes to real records and real dispatch are disabled." : "Live data is active. Your normal staff permissions still apply."}</p>
      <p className="admin-note">This setting changes which information is displayed; it does not grant extra staff access. Sample records must never be published as real incidents. Actions remain simulated while sample data mode is on.</p>
    </section>
  );
}
