"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { MapPoint } from "@/lib/mapbox/types";
import { useSyntheticData } from "@/components/synthetic-data-provider";

const DEFAULT_MAP_CENTER: [number, number] = [74.3587, 31.5204];

type DemoMapPoint = { coordinates: [number, number]; category: string; scenario: string; incidentDate: string; zone: string; timeWindow: string };

type MapCanvasProps = {
  onLocationSelect: (point: MapPoint) => void;
  selectedPoint: MapPoint | null;
  mapStyle?: "light" | "satellite";
  demoPoints?: DemoMapPoint[];
  initialCenter?: [number, number];
  initialZoom?: number;
  mapLabel?: string;
};

export default function MapCanvas({ onLocationSelect, selectedPoint, mapStyle = "light", initialCenter = DEFAULT_MAP_CENTER, initialZoom = 11, mapLabel = "Interactive map of Lahore" }: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const demoMarkersRef = useRef<mapboxgl.Marker[]>([]);
  const currentStyleRef = useRef<"light" | "satellite">(mapStyle);
  const initialMapStyleRef = useRef<"light" | "satellite">(mapStyle);
  const { enabled: syntheticEnabled, mapPoints: sharedSyntheticPoints } = useSyntheticData();
  const activeDemoPoints = sharedSyntheticPoints;
  const visibleSyntheticPoints = useMemo(() => syntheticEnabled ? activeDemoPoints : [], [syntheticEnabled, activeDemoPoints]);
  const [mapError, setMapError] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) return;

    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: initialMapStyleRef.current === "satellite" ? "mapbox://styles/mapbox/satellite-streets-v12" : "mapbox://styles/mapbox/light-v11",
      center: initialCenter,
      zoom: initialZoom,
      attributionControl: true,
    });

    mapRef.current = map;
    map.on("load", () => setMapLoaded(true));
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    map.on("error", () => {
      setMapError("Map tiles could not be loaded. Check the Mapbox token and network connection.");
    });
    map.on("click", (event) => {
      onLocationSelect({
        coordinates: [event.lngLat.lng, event.lngLat.lat],
      });
    });

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      demoMarkersRef.current.forEach((marker) => marker.remove());
      demoMarkersRef.current = [];
      mapRef.current = null;
      map.remove();
    };
  }, [onLocationSelect, initialCenter, initialZoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || currentStyleRef.current === mapStyle) return;
    currentStyleRef.current = mapStyle;
    map.setStyle(mapStyle === "satellite" ? "mapbox://styles/mapbox/satellite-streets-v12" : "mapbox://styles/mapbox/light-v11");
  }, [mapStyle]);

  useEffect(() => {
    demoMarkersRef.current.forEach((marker) => marker.remove());
    demoMarkersRef.current = [];
    const map = mapRef.current;
    if (!map || !mapLoaded || visibleSyntheticPoints.length === 0) return;

    demoMarkersRef.current = visibleSyntheticPoints.map((point) => {
      const category = point.category.replaceAll("_", " ");
      const element = document.createElement("button");
      element.type = "button";
      element.className = "demo-map-marker";
      element.setAttribute("aria-label", `Illustrative ${category} report in ${point.zone}, ${point.timeWindow}. Not a verified incident.`);
      element.title = `${category} · ${point.zone}`;
      Object.assign(element.style, {
        width: "20px", height: "20px", borderRadius: "50%", border: "3px solid white",
        background: "#c47b32", boxShadow: "0 2px 8px rgb(0 0 0 / 35%)", cursor: "pointer",
      });
      const popup = new mapboxgl.Popup({ offset: 22, closeButton: true, maxWidth: "260px" })
        .setText(`Illustrative ${category} report · ${point.zone} · ${point.timeWindow} · ${point.incidentDate}. Generated example only; not a verified incident or actual incident location.`);
      return new mapboxgl.Marker({ element, anchor: "center" })
        .setLngLat(point.coordinates)
        .setPopup(popup)
        .addTo(map);
    });

    return () => {
      demoMarkersRef.current.forEach((marker) => marker.remove());
      demoMarkersRef.current = [];
    };
  }, [visibleSyntheticPoints, mapLoaded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPoint) return;

    map.flyTo({
      center: selectedPoint.coordinates,
      zoom: Math.max(map.getZoom(), 14),
      essential: true,
    });

    markerRef.current?.remove();
    markerRef.current = new mapboxgl.Marker({ color: "#7c6cff" })
      .setLngLat(selectedPoint.coordinates)
      .addTo(map);
  }, [selectedPoint, mapLoaded]);

  const hasToken = Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);

  return (
    <div className="map-canvas">
      <div
        ref={containerRef}
        className="mapbox-container"
        role="region"
        aria-label={`${mapLabel}. Select a point to inspect its coordinates.`}
      />
      {!hasToken && (
        <div className="map-setup-state" role="status" aria-live="polite">
          <div className="map-setup-icon">⌖</div>
          <strong>Mapbox is not configured</strong>
          <p>Add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN to the deployment environment to load the map basemap.</p>
        </div>
      )}
      {hasToken && !mapLoaded && !mapError && <div className="map-setup-state" role="status" aria-live="polite"><strong>Loading map…</strong><p>The map will appear when map tiles finish loading.</p></div>}
      {mapError && <div className="map-error" role="alert">{mapError}</div>}
    </div>
  );
}
