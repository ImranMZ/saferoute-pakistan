"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const CENTERS: Record<string, [number, number]> = {
  islamabad: [73.0479, 33.6844],
  multan: [71.5249, 30.1575],
  muzaffargarh: [71.1933, 30.0703],
};

function colorBySafety(safety: number): string {
  if (safety >= 65) return "#2d7d32";
  if (safety >= 50) return "#d97706";
  if (safety >= 35) return "#e65100";
  return "#c62828";
}

function radiusByPop(pop: number): number {
  if (pop >= 4000) return 10;
  if (pop >= 2500) return 8;
  if (pop >= 1000) return 6;
  return 4;
}

export default function Map({ city, neighborhoods, onSelect, flyToCoords }: { city: string; neighborhoods: any[]; onSelect: (n: any) => void; flyToCoords?: [number, number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(() => {
    if (!token || !ref.current) return;
    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: ref.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: CENTERS[city] || [73, 33],
      zoom: 11,
    });
    mapRef.current = map;

    map.on("load", () => {
      map.addSource("nbr", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: neighborhoods.map((n) => ({
            type: "Feature",
            geometry: { type: "Point", coordinates: [n.centroid_lng, n.centroid_lat] },
            properties: { id: n.neighborhood_id, safety: n.safety_index, pop: n.population_est },
          })),
        },
      });

      map.addLayer({
        id: "nbr-circles",
        type: "circle",
        source: "nbr",
        paint: {
          "circle-radius": ["step", ["get", "pop"], 4, 1000, 6, 2500, 8, 4000, 10],
          "circle-color": ["step", ["get", "safety"], "#c62828", 35, "#e65100", 50, "#d97706", 65, "#2d7d32"],
          "circle-opacity": 0.8,
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 1,
        },
      });

      map.on("click", "nbr-circles", (e) => {
        const f = e.features?.[0] as any;
        const id = f?.properties?.id;
        const n = neighborhoods.find((x) => x.neighborhood_id === id);
        if (n) onSelect(n);
      });
    });

    return () => map.remove();
  }, [city, neighborhoods, onSelect, token]);

  useEffect(() => {
    if (flyToCoords && mapRef.current) {
      mapRef.current.flyTo({ center: flyToCoords, zoom: 14, essential: true });
    }
  }, [flyToCoords]);

  if (!token) {
    return (
      <div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>
        Mapbox token missing — check .env.local
      </div>
    );
  }

  return (
    <div ref={ref} style={{ width: "100%", height: "calc(100vh - 120px)", minHeight: 400 }} />
  );
}
