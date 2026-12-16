"use client";

export function Skeleton({ width = "100%", height = 16 }: { width?: string | number; height?: string | number }) {
  return (
    <div
      style={{
        width,
        height,
        background: "linear-gradient(90deg, #e0ddd6 25%, #f4f2ee 50%, #e0ddd6 75%)",
        backgroundSize: "200% 100%",
        animation: "skeleton 1.4s ease-in-out infinite",
        borderRadius: "4px",
      }}
    />
  );
}

export function MapSkeleton() {
  return (
    <div style={{ width: "100%", height: "calc(100vh - 120px)", minHeight: 400, background: "var(--bg-elevated)", borderRadius: "8px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 50, left: 50, right: 50, bottom: 50, background: "#e0ddd6", opacity: 0.6 }} />
    </div>
  );
}

export function DrawerSkeleton() {
  return (
    <div style={{ width: 380, background: "var(--bg-surface)", borderLeft: "1px solid var(--border-subtle)", padding: 16, display: "flex", flexDirection: "column", gap: 16, height: "100%" }}>
      <Skeleton width="60%" height="32" />
      <Skeleton width="80%" height="24" />
      <hr style={{ margin: "8px 0" }} />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
          <Skeleton width="40%" height="16" />
          <Skeleton width="60%" height="8" />
        </div>
      ))}
      <hr style={{ margin: "8px 0" }} />
      <Skeleton width="50%" height="120" />
      <hr style={{ margin: "8px 0" }} />
      <Skeleton width="40%" height="200" />
    </div>
  );
}
