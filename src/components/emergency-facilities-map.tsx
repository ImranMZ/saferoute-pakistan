"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

export type EmergencyFacility = {
  id: string;
  name: string;
  category: "hospital" | "police" | "pharmacy" | "rescue";
  latitude: number;
  longitude: number;
  address: string;
  phone: string | null;
  website: string | null;
  source: string;
};

type Props = { center: [number, number]; facilities: EmergencyFacility[]; selectedId: string | null; onSelect: (id: string) => void };

const labels = { hospital: "Hospital / clinic", police: "Police station", pharmacy: "Pharmacy", rescue: "Rescue / emergency" };

export default function EmergencyFacilitiesMap({ center, facilities, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const initialCenterRef = useRef(center);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) return;
    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({ container: containerRef.current, style: "mapbox://styles/mapbox/light-v11", center: initialCenterRef.current, zoom: 12, attributionControl: true });
    mapRef.current = map;
    map.on("load", () => setMapReady(true));
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    return () => { markersRef.current.forEach((marker) => marker.remove()); markersRef.current = []; mapRef.current = null; map.remove(); };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({ center, zoom: 12, essential: true });
  }, [center, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = facilities.map((facility) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className = facility.id === selectedId ? "facility-map-marker selected" : "facility-map-marker";
      element.setAttribute("aria-label", `${facility.name}, ${labels[facility.category]}`);
      element.title = facility.name;
      element.textContent = facility.category === "hospital" ? "H" : facility.category === "police" ? "P" : facility.category === "pharmacy" ? "+" : "R";
      element.addEventListener("click", () => onSelect(facility.id));
      const popup = new mapboxgl.Popup({ offset: 18, closeButton: true }).setText(`${facility.name} · ${labels[facility.category]}. OpenStreetMap listing; operational status is not confirmed.`);
      return new mapboxgl.Marker({ element, anchor: "center" }).setLngLat([facility.longitude, facility.latitude]).setPopup(popup).addTo(map);
    });
    return () => { markersRef.current.forEach((marker) => marker.remove()); markersRef.current = []; };
  }, [facilities, onSelect, selectedId, mapReady]);

  const hasToken = Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);
  return <div className="nearby-map"><div ref={containerRef} className="nearby-map-canvas" aria-label="Map of nearby emergency facilities" />{!hasToken && <div className="nearby-map-fallback">Add the Mapbox public token to display the map. The facility list and directions remain available.</div>}</div>;
}
