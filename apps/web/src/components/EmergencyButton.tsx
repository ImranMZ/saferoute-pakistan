"use client";
export default function EmergencyButton() {
  return (
    <div style={{ position: "fixed", bottom: 16, right: 16, display: "flex", flexDirection: "column", gap: 8, zIndex: 10 }}>
      <a href="tel:15" style={{ padding: "8px 12px", background: "var(--accent-danger)", color: "#fff", borderRadius: "var(--radius-md)", fontSize: "var(--type-small)" }}>Police 15</a>
      <a href="tel:1122" style={{ padding: "8px 12px", background: "var(--accent-warning)", color: "#fff", borderRadius: "var(--radius-md)", fontSize: "var(--type-small)" }}>Rescue 1122</a>
      <a href="tel:16" style={{ padding: "8px 12px", background: "var(--accent-info)", color: "#fff", borderRadius: "var(--radius-md)", fontSize: "var(--type-small)" }}>Fire 16</a>
    </div>
  );
}
