"use client";
import React from "react";

export default function NeighborhoodDrawer({ neighborhood, schools = [], incidents = [] }: { neighborhood: any; schools?: any[]; incidents?: any[] }) {
  if (!neighborhood) return null;
  const cb = neighborhood.category_breakdown_json || {};
  const tp = neighborhood.time_profile_json || {};
  const risk = neighborhood.risk_band || "";
  return (
    <aside style={{ width: 380, maxWidth: "100%", padding: 16, borderLeft: "1px solid var(--border-subtle)", background: "var(--bg-surface)", overflowY: "auto" }}>
      <h2 style={{ fontSize: "var(--type-h2)", margin: "0 0 8px" }}>{neighborhood.neighbourhood_name}</h2>
      <div style={{ fontSize: "var(--type-display)", fontWeight: 700, color: "var(--accent-safety)" }}>{neighborhood.safety_index}</div>
      <div style={{ fontSize: "var(--type-small)", color: "var(--fg-muted)" }}>Safety Index — {risk}</div>
      <div style={{ marginTop: 12 }}>
        {Object.entries(cb).map(([k, v]: any) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--type-small)" }}>
            <span>{k}</span><span>{(v * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: "var(--type-small)", fontWeight: 500 }}>24h profile</div>
        <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 60 }}>
          {Array.from({ length: 24 }).map((_, h) => (
            <div key={h} style={{ flex: 1, height: `${(tp[h] || 0) * 100}%`, background: "var(--accent-safety)", opacity: 0.6 }} />
          ))}
        </div>
      </div>
      <div style={{ marginTop: 12, fontSize: "var(--type-small)" }}>
        <div>Lighting: {neighborhood.lighting_score}</div>
        <div>Population: {neighborhood.population_est}</div>
        <div>Distance from centre: {neighborhood.distance_from_centre_km} km</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: "var(--type-small)", fontWeight: 500 }}>Schools within 2km</div>
        {schools.map((s) => <div key={s.school_id} style={{ fontSize: "var(--type-caption)" }}>{s.name} ({s.level})</div>)}
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: "var(--type-small)", fontWeight: 500 }}>Recent incidents</div>
        {incidents.map((i) => (
          <div key={i.incident_id} style={{ fontSize: "var(--type-caption)", marginBottom: 4 }}>
            {i.title} — {i.category} (sev {i.severity}) {new Date(i.occurred_at).toLocaleDateString()} {i.verified ? "" : "unverified"}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, fontSize: "var(--type-caption)", color: "var(--fg-muted)" }}>Data: synthetic</div>
    </aside>
  );
}
