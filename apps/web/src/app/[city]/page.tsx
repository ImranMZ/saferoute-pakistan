"use client";

import Map from "@/components/Map";
import { useNeighborhoods } from "@/lib/queries";
import { useEffect, useState } from "react";

export default function CityPage({ params }: { params: { city: string } }) {
  const { city } = params;
  const { data, isLoading, error } = useNeighborhoods(city);
  const [selected, setSelected] = useState<any>(null);

  if (isLoading) {
    return (
      <div style={{ padding: 24, color: "#8a8a92" }}>
        Loading neighbourhoods for {city}…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>
        Failed to load neighbourhoods for {city}.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Map city={city} neighborhoods={data || []} onSelect={setSelected} />
      </div>
      {selected && (
        <div style={{ padding: 16, borderTop: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
          <h3 style={{ marginBottom: 8 }}>{selected.neighbourhood_name}</h3>
          <p style={{ margin: 0, fontSize: "var(--type-small-size)" }}>Safety Index: {selected.safety_index}</p>
          <button onClick={() => setSelected(null)} style={{ marginTop: 8, padding: "6px 12px", fontSize: "var(--type-small-size)" }}>Close</button>
        </div>
      )}
    </div>
  );
}
