"use client";

import { useEffect, useRef, useState } from "react";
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

export default function Map({ city, neighborhoods, onSelect, flyToCoords, schools = [], showSchools = false, onToggleSchools }: { city: string; neighborhoods: any[]; onSelect: (n: any) => void; flyToCoords?: [number, number]; schools?: any[]; showSchools?: boolean; onToggleSchools?: (checked: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const [layerReady, setLayerReady] = useState(false);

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

      map.addSource("schools", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: schools.map((s) => ({
            type: "Feature",
            geometry: { type: "Point", coordinates: [s.lng, s.lat] },
            properties: { id: s.school_id, name: s.name, level: s.level, nearest: s.nearest_neighborhood_id },
          })),
        },
      });

      map.addLayer({
        id: "school-dots",
        type: "circle",
        source: "schools",
        layout: { visibility: showSchools ? "visible" : "none" },
        paint: {
          "circle-radius": 5,
          "circle-color": "#1d4ed8",
          "circle-opacity": 0.8,
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 1,
        },
      });

      map.on("click", "school-dots", (e) => {
        const f = e.features?.[0] as any;
        const p = f?.properties;
        if (p && popupRef.current) {
          const coords = (f.geometry as any)?.coordinates as [number, number] | undefined;
          if (coords) {
            popupRef.current.setLngLat(coords);
            popupRef.current.setHTML(`<div style="font-family:system-ui,-apple-system,sans-serif;font-size:12px"><div style="font-weight:600">${p.name}</div><div style="color:#666">${p.level}</div><div style="color:#999">Nearest: ${p.nearest}</div></div>`);
            popupRef.current.addTo(map);
          }
        }
      });

      map.on("click", "nbr-circles", (e) => {
        const f = e.features?.[0] as any;
        const id = f?.properties?.id;
        const n = neighborhoods.find((x) => x.neighborhood_id === id);
        if (n) onSelect(n);
      });

      setLayerReady(true);
    });

    return () => {
      if (popupRef.current) popupRef.current.remove();
      map.remove();
    };
  }, [city, neighborhoods, schools, showSchools, token]);

  useEffect(() => {
    if (flyToCoords && mapRef.current) {
      mapRef.current.flyTo({ center: flyToCoords, zoom: 14, essential: true });
    }
  }, [flyToCoords]);

  useEffect(() => {
    if (layerReady && mapRef.current) {
      mapRef.current.setLayoutProperty("school-dots", "visibility", showSchools ? "visible" : "none");
    }
  }, [showSchools, layerReady]);

  if (!token) {
    return (
      <div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>
        Mapbox token missing — check .env.local
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100vh - 120px)", minHeight: 400 }}>
      <div ref={ref} style={{ width: "100%", height: "100%" }} />
      {popupRef.current && (
        <div style={{ position: "absolute", bottom: 10, right: 10, zIndex: 50 }} />
      )}
    </div>
  );
}
