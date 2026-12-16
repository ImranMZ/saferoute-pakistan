"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Map from "@/components/Map";
import NeighborhoodDrawer from "@/components/NeighborhoodDrawer";
import { MapSkeleton, DrawerSkeleton } from "@/components/Skeleton";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useNeighborhoods, useSchools, useIncidents, useSchoolsByCity } from "@/lib/queries";

const VALID_CITIES = ["islamabad", "multan", "muzaffargarh"];

export default function CityPage({ params }: { params: { city: string } }) {
  const { city } = params;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nid = searchParams.get("nid");
  const fly = searchParams.get("fly");

  const [neighborhoods, setNeighborhoods] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [flyToCoords, setFlyToCoords] = useState<[number, number] | undefined>(undefined);
  const [showSchools, setShowSchools] = useState(false);
  const [mapError, setMapError] = useState(false);

  const { data, isLoading, error } = useNeighborhoods(city);
  const { data: citySchools } = useSchoolsByCity(city);
  const { data: schools } = useSchools(selectedId);
  const { data: incidents } = useIncidents(selectedId);

  useEffect(() => {
    if (city && !VALID_CITIES.includes(city)) {
      router.replace("/islamabad");
    }
  }, [city, router]);

  useEffect(() => {
    if (data) setNeighborhoods(data);
  }, [data]);

  useEffect(() => {
    if (nid && neighborhoods.length > 0) {
      const n = neighborhoods.find((x) => x.neighborhood_id === nid);
      if (n) {
        setSelectedId(n.neighborhood_id);
        setSelected(n);
        if (fly === "1") {
          setFlyToCoords([n.centroid_lng, n.centroid_lat]);
        }
      }
    }
  }, [nid, fly, neighborhoods]);

  useEffect(() => {
    if (selected && schools !== undefined) setSelected({ ...selected, schools: schools || [] });
    if (selected && incidents !== undefined) setSelected({ ...selected, incidents: incidents || [] });
  }, [selected, schools, incidents]);

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
        <MapSkeleton />
        {neighborhoods.length > 0 && <DrawerSkeleton />}
      </div>
    );
  }
  if (error) {
    return (
      <div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>
        Failed to load neighbourhoods for {city}. <button onClick={() => router.refresh()} style={{ marginLeft: 8, background: "none", border: "none", color: "var(--accent-safety)", cursor: "pointer", fontWeight: 600 }}>Retry</button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        <ErrorBoundary fallback={<div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>Map failed to load. <button onClick={() => setMapError(false)} style={{ marginLeft: 8, background: "none", border: "none", color: "var(--accent-safety)", cursor: "pointer", fontWeight: 600 }}>Retry</button></div>}>
          <Map
            city={city}
            neighborhoods={neighborhoods}
            onSelect={(n) => { setSelectedId(n.neighborhood_id); setSelected(n); router.push(`/${city}?nid=${n.neighborhood_id}&fly=1`); }}
            flyToCoords={flyToCoords}
            schools={citySchools || []}
            showSchools={showSchools}
            onToggleSchools={setShowSchools}
          />
        </ErrorBoundary>
        {selected && <NeighborhoodDrawer neighborhood={selected} onClose={() => { setSelected(null); setSelectedId(null); setFlyToCoords(undefined); router.push(`/${city}`); }} />}
      </div>
    </div>
  );
}
