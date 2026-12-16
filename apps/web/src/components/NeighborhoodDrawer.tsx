"use client";

import { useEffect, useState } from "react";
import { riskBand, clampSafety } from "../lib/safety";

const CATS: Array<{ key: string; label: string; color: string }> = [
  { key: "murder", label: "Murder", color: "#c62828" },
  { key: "robbery", label: "Robbery", color: "#d97706" },
  { key: "assault", label: "Assault", color: "#e65100" },
  { key: "theft", label: "Theft", color: "#2d7d32" },
  { key: "other", label: "Other", color: "#1d4ed8" },
];

function normPct(cb: any, key: string, total: number): number {
  const v = Number(cb[key]) || 0;
  return total > 0 ? (v / total) * 100 : 0;
}

export default function NeighborhoodDrawer({ neighborhood, onClose }: { neighborhood: any; onClose: () => void }) {
  if (!neighborhood) return null;

  const cb = neighborhood.category_breakdown_json || {};
  const tp = neighborhood.time_profile_json || {};
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" && window.innerWidth < 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const total = CATS.reduce((s, c) => s + (Number(cb[c.key]) || 0), 0);

  return (
    <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "380px", maxWidth: "100%", background: "var(--bg-surface)", borderLeft: "1px solid var(--border-subtle)", zIndex: 50, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "var(--shadow-elev)" }}>
      <div style={{ padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0 }}>
        <h2 style={{ fontSize: "var(--type-h2-size)", lineHeight: "var(--type-h2-lh)", margin: 0, fontWeight: 700, flex: 1 }}>{neighborhood.neighbourhood_name}</h2>
        <button onClick={onClose} style={{ padding: 8, background: "none", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", cursor: "pointer", fontSize: "var(--type-caption-size)" }}>Close</button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: "var(--type-display-size)", lineHeight: "var(--type-display-lh)", fontWeight: 700, color: "var(--accent-safety)" }}>{clampSafety(neighborhood.safety_index)}</div>
          <div style={{ fontSize: "var(--type-body-size)", color: "var(--fg-secondary)", marginTop: 4 }}>Safety Index</div>
          <div style={{ fontSize: "var(--type-small-size)", color: neighborhood.is_hotspot ? "#c62828" : neighborhood.is_safe_zone ? "#2d7d32" : "var(--fg-muted)", marginTop: 2, fontWeight: 600 }}>{riskBand(neighborhood.safety_index)}</div>
          <hr style={{ margin: "12px 0" }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: "var(--type-h3-size)", lineHeight: "var(--type-h3-lh)", marginBottom: 12, fontWeight: 600 }}>Category breakdown</h3>
          {CATS.map((c) => (
            <div key={c.key} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--type-small-size)", marginBottom: 4 }}>
                <span style={{ color: "var(--fg-primary)" }}>{c.label}</span>
                <span style={{ color: "var(--fg-muted)" }}>{normPct(cb, c.key, total).toFixed(0)}%</span>
              </div>
              <div style={{ height: 8, background: "var(--border-subtle)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                <div style={{ width: `${normPct(cb, c.key, total)}%`, background: c.color, height: "100%" }} />
              </div>
            </div>
          ))}
          <hr style={{ margin: "12px 0" }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: "var(--type-h3-size)", lineHeight: "var(--type-h3-lh)", marginBottom: 12, fontWeight: 600 }}>24h profile</h3>
          <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 80, marginBottom: 8 }}>
            {Array.from({ length: 24 }).map((_, h) => {
              const v = Number(tp[String(h)]) || 0;
              const isPeak = h >= 18 && h <= 22;
              return <div key={h} style={{ flex: 1, height: `${v * 100}%`, background: isPeak ? "#c62828" : "var(--accent-safety)", opacity: isPeak ? 1 : 0.5, borderRadius: "2px 2px 0 0" }} />;
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--type-caption-size)", color: "var(--fg-muted)" }}>
            <span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span>
          </div>
          <div style={{ fontSize: "var(--type-caption-size)", color: "var(--fg-muted)", marginTop: 2 }}>Peak hours 18-22h highlighted</div>
          <hr style={{ margin: "12px 0" }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: "var(--type-h3-size)", lineHeight: "var(--type-h3-lh)", marginBottom: 12, fontWeight: 600 }}>Details</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: "var(--type-small-size)" }}>
            <div style={{ color: "var(--fg-muted)" }}>Lighting</div>
            <div style={{ color: "var(--fg-primary)", fontWeight: 600 }}>{neighborhood.lighting_score}</div>
            <div style={{ color: "var(--fg-muted)" }}>Population</div>
            <div style={{ color: "var(--fg-primary)", fontWeight: 600 }}>{neighborhood.population_est}</div>
            <div style={{ color: "var(--fg-muted)" }}>Distance from centre</div>
            <div style={{ color: "var(--fg-primary)", fontWeight: 600 }}>{neighborhood.distance_from_centre_km} km</div>
          </div>
          {neighborhood.is_hotspot && (
            <div style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", background: "#fdf0f0", color: "#c62828", borderRadius: "var(--radius-sm)", fontSize: "var(--type-caption-size)", fontWeight: 600 }}>
              <span style={{ width: 6, height: 6, background: "#c62828", borderRadius: "50%" }} /> Hotspot
            </div>
          )}
          {neighborhood.is_safe_zone && (
            <div style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", background: "#f0f7f0", color: "#2d7d32", borderRadius: "var(--radius-sm)", fontSize: "var(--type-caption-size)", fontWeight: 600 }}>
              <span style={{ width: 6, height: 6, background: "#2d7d32", borderRadius: "50%" }} /> Safe zone
            </div>
          )}
          <hr style={{ margin: "12px 0" }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: "var(--type-h3-size)", lineHeight: "var(--type-h3-lh)", marginBottom: 12, fontWeight: 600 }}>Schools nearby</h3>
          {(neighborhood.schools || []).map((s: any) => (
            <div key={s.school_id} style={{ paddingBottom: 8, borderBottom: "1px solid var(--border-subtle)", fontSize: "var(--type-small-size)" }}>
              <div style={{ color: "var(--fg-primary)", fontWeight: 600 }}>{s.name}</div>
              <div style={{ color: "var(--fg-muted)" }}>{s.level}</div>
            </div>
          ))}
          {(neighborhood.schools || []).length === 0 && <div style={{ color: "var(--fg-muted)" }}>No schools within 2km</div>}
          <hr style={{ margin: "12px 0" }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: "var(--type-h3-size)", lineHeight: "var(--type-h3-lh)", marginBottom: 12, fontWeight: 600 }}>Recent incidents</h3>
          {(neighborhood.incidents || []).slice(0, 5).map((i: any) => (
            <div key={i.incident_id} style={{ paddingBottom: 10, borderBottom: "1px solid var(--border-subtle)", fontSize: "var(--type-small-size)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--fg-primary)", fontWeight: 600 }}>
                <span>{i.title}</span>
                <span style={{ color: "#c62828" }}>{i.category}</span>
              </div>
              <div style={{ color: "var(--fg-muted)", fontSize: "var(--type-caption-size)" }}>{i.severity} / 5 &nbsp;•&nbsp; {new Date(i.occurred_at).toLocaleDateString()} &nbsp;•&nbsp; Verified: No</div>
            </div>
          ))}
          {(neighborhood.incidents || []).length === 0 && <div style={{ color: "var(--fg-muted)" }}>No recent reports for this neighbourhood</div>}
          <hr style={{ margin: "12px 0" }} />
        </div>

        <div style={{ fontSize: "var(--type-caption-size)", color: "var(--fg-muted)", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 8, height: 8, background: "var(--accent-info)", borderRadius: "50%" }} /> synthetic
          <span style={{ fontWeight: 600 }}>Synthetic Demo Data — not real FIR data</span>
        </div>
      </div>
    </div>
  );
}
