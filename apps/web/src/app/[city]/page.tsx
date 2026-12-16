"use client";

import Map from "@/components/Map";
import NeighborhoodDrawer from "@/components/NeighborhoodDrawer";
import { useNeighborhoods, useSchools, useIncidents } from "@/lib/queries";
import { useEffect, useState } from "react";

export default function CityPage({ params }: { params: { city: string } }) {
  const { city } = params;
  const { data: neighborhoods, isLoading, error } = useNeighborhoods(city);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<any>(null);

  const { data: schools } = useSchools(selectedId);
  const { data: incidents } = useIncidents(selectedId);

  useEffect(() => {
    if (selected && schools !== undefined) {
      setSelected({ ...selected, schools: schools || [] });
    }
    if (selected && incidents !== undefined) {
      setSelected({ ...selected, incidents: incidents || [] });
    }
  }, [selected, schools, incidents]);

  if (isLoading) {
    return <div style={{ padding: 24, color: "#8a8a92" }}>Loading neighbourhoods for {city}…</div>;
  }
  if (error) {
    return <div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>Failed to load neighbourhoods for {city}.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        <Map city={city} neighborhoods={neighborhoods || []} onSelect={(n) => { setSelectedId(n.neighborhood_id); setSelected(n); }} />
        {selected && <NeighborhoodDrawer neighborhood={selected} onClose={() => { setSelected(null); setSelectedId(null); }} />}
      </div>
    </div>
  );
}
