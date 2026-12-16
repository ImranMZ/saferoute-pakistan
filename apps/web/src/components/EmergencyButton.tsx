"use client";

import { useEffect, useState } from "react";

export default function EmergencyButton({ drawerOpen = false }: { drawerOpen?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!document.getElementById("emergency-container")?.contains(target)) {
        setExpanded(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const zIndex = drawerOpen ? 40 : 60;

  return (
    <div id="emergency-container" style={{ position: "fixed", bottom: 16, right: 16, zIndex, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 14px",
          background: "#c62828",
          color: "#fff",
          border: "none",
          borderRadius: "var(--radius-md)",
          fontSize: "var(--type-small-size)",
          fontWeight: 600,
          cursor: "pointer",
          boxShadow: "var(--shadow-elev)",
        }}
      >
        <span style={{ width: 10, height: 10, background: "#fff", borderRadius: "50%", display: "inline-block" }} />
        Emergency
      </button>
      {expanded && !drawerOpen && (
        <div style={{ position: "absolute", bottom: 52, right: 0, display: "flex", flexDirection: "column", gap: 6 }}>
          <a href="tel:15" style={{ padding: "8px 12px", background: "#c62828", color: "#fff", borderRadius: "var(--radius-md)", fontSize: "var(--type-small-size)", textDecoration: "none", boxShadow: "var(--shadow-elev)" }}>Police 15</a>
          <a href="tel:1122" style={{ padding: "8px 12px", background: "#d97706", color: "#fff", borderRadius: "var(--radius-md)", fontSize: "var(--type-small-size)", textDecoration: "none", boxShadow: "var(--shadow-elev)" }}>Rescue 1122</a>
          <a href="tel:16" style={{ padding: "8px 12px", background: "#1d4ed8", color: "#fff", borderRadius: "var(--radius-md)", fontSize: "var(--type-small-size)", textDecoration: "none", boxShadow: "var(--shadow-elev)" }}>Fire 16</a>
        </div>
      )}
    </div>
  );
}
