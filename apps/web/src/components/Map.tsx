"use client";
import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const CENTERS: Record<string, [number, number]> = {
  islamabad: [73.0479, 33.6844],
  multan: [71.5249, 30.1575],
  muzaffargarh: [71.1933, 30.0703],
};

export default function Map({ city, neighborhoods, onSelect, schools = [], showSchools = false }: { city: string; neighborhoods: any[]; onSelect: (n: any) => void; schools?: any[]; showSchools?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  useEffect(() => {
    if (!token || !ref.current) return;
    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({ container: ref.current, style: "mapbox://styles/mapbox/light-v11", center: CENTERS[city] || [73, 33], zoom: 11 });
    map.on("load", () => {
      map.addSource("nbr", { type: "geojson", data: { type: "FeatureCollection", features: neighborhoods.map((n) => ({ type: "Feature", geometry: { type: "Point", coordinates: [n.centroid_lng, n.centroid_lat] }, properties: { id: n.neighborhood_id, safety: n.safety_index } })) } });
      map.addLayer({ id: "nbr-circles", type: "circle", source: "nbr", paint: { "circle-radius": 8, "circle-color": ["step", ["get", "safety"], "#c62828", 35, "#e65100", 50, "#f9a825", 65, "#2d7d32"] } });
      map.addSource("schools", { type: "geojson", data: { type: "FeatureCollection", features: schools.map((s) => ({ type: "Feature", geometry: { type: "Point", coordinates: [s.lng, s.lat] }, properties: { name: s.name, level: s.level } })) } });
      map.addLayer({ id: "school-dots", type: "circle", source: "schools", layout: { visibility: showSchools ? "visible" : "none" }, paint: { "circle-radius": 5, "circle-color": "#1d4ed8" } });
      map.on("click", "school-dots", (e) => { const p = e.features?.[0]?.properties as any; if (p) alert(`${p.name} (${p.level})`); });
      map.on("click", "nbr-circles", (e) => {
        const id = (e.features?.[0]?.properties as any)?.id;
        const n = neighborhoods.find((x) => x.neighborhood_id === id);
        if (n) onSelect(n);
      });
    });
    return () => map.remove();
  }, [city, neighborhoods, onSelect, token]);
  if (!token) return <div style={{ padding: 24 }}>Mapbox token missing. Set NEXT_PUBLIC_MAPBOX_TOKEN.</div>;
  return <div ref={ref} style={{ width: "100%", height: "calc(100vh - 120px)" }} />;
}
