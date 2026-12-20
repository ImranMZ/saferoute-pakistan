"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { RouteOption, RoutePlace } from "@/lib/routes/types";

type SyntheticHazard = { id:string; title:string; description:string; severity:"low"|"medium"|"high"; latitude:number; longitude:number; city_label:string; fictional_zone:string; distance_km:number };

type Props = {
  routes: RouteOption[];
  selectedRoute: number;
  origin: RoutePlace | null;
  destination: RoutePlace | null;
  syntheticHazards?: SyntheticHazard[];
  initialCenter?: [number, number];
  mapLabel?: string;
};

export default function RouteMap({ routes, selectedRoute, origin, destination, syntheticHazards = [], initialCenter = [73.0791, 31.4504], mapLabel = "Journey planner map" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapError, setMapError] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) return;

    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: initialCenter,
      zoom: 11,
      attributionControl: true,
    });
    mapRef.current = map;
    map.on("load", () => setMapLoaded(true));
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    map.on("error", () => setMapError("Map tiles could not be loaded."));
    return () => {
      mapRef.current = null;
      map.remove();
    };
  }, [initialCenter]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const drawRoutes = () => {
      if (map.getLayer("route-lines")) map.removeLayer("route-lines");
      if (map.getSource("route-lines")) map.removeSource("route-lines");

      if (!routes.length) return;

      const features = routes.map((route, index) => ({
        type: "Feature" as const,
        properties: { selected: index === selectedRoute },
        geometry: route.geometry,
      }));

      map.addSource("route-lines", {
        type: "geojson",
        data: { type: "FeatureCollection", features },
      });
      map.addLayer({
        id: "route-lines",
        type: "line",
        source: "route-lines",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["==", ["get", "selected"], true], "#267d70", "#8b9690"],
          "line-width": ["case", ["==", ["get", "selected"], true], 6, 4],
          "line-opacity": ["case", ["==", ["get", "selected"], true], 0.95, 0.55],
        },
      });

      const coordinates = routes.flatMap((route) => route.geometry.coordinates);
      if (coordinates.length) {
        const bounds = coordinates.reduce(
          (result, point) => result.extend(point as [number, number]),
          new mapboxgl.LngLatBounds(coordinates[0] as [number, number], coordinates[0] as [number, number]),
        );
        map.fitBounds(bounds, { padding: 72, maxZoom: 15, duration: 500 });
      }
    };

    if (map.isStyleLoaded()) drawRoutes();
    else map.once("load", drawRoutes);
  }, [routes, selectedRoute]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const markers: mapboxgl.Marker[] = [];

    if (origin) {
      markers.push(new mapboxgl.Marker({ color: "#267d70" }).setLngLat(origin.coordinates).addTo(map));
    }
    if (destination) {
      markers.push(new mapboxgl.Marker({ color: "#c56b45" }).setLngLat(destination.coordinates).addTo(map));
    }

    return () => markers.forEach((marker) => marker.remove());
  }, [origin, destination, mapLoaded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const markers = syntheticHazards.map((hazard) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "route-synthetic-hazard-marker " + hazard.severity;
      element.setAttribute("aria-label", "Synthetic scenario marker. Not a real hazard location.");
      element.title = "Synthetic scenario · not a real hazard";
      element.textContent = "S";
      const popup = new mapboxgl.Popup({ offset: 16, maxWidth: "270px" }).setText(
        "SYNTHETIC DATA ONLY · " + hazard.title + " · " + hazard.city_label + " · " + hazard.fictional_zone +
        ". " + hazard.description + " Approx. " + hazard.distance_km.toFixed(1) +
        " km from selected route. This is not a real hazard or route warning."
      );
      return new mapboxgl.Marker({ element, anchor: "center" })
        .setLngLat([hazard.longitude, hazard.latitude])
        .setPopup(popup)
        .addTo(map);
    });
    return () => markers.forEach((marker) => marker.remove());
  }, [syntheticHazards, mapLoaded]);

  const hasToken = Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);

  return (
    <div className="route-map">
      <div ref={containerRef} className="mapbox-container" role="region" aria-label={mapLabel} />
      {!hasToken && (
        <div className="map-setup-state" role="status" aria-live="polite">
          <strong>Mapbox is not configured</strong>
          <p>Add the public Mapbox token to the deployment environment to view routes.</p>
        </div>
      )}
      {mapError && <div className="map-error" role="alert">{mapError}</div>}
      {hasToken && !mapLoaded && !mapError && <div className="map-setup-state" role="status" aria-live="polite"><strong>Loading map…</strong><p>Route geometry is being prepared for display.</p></div>}
      {routes.length > 0 && <div className="route-map-label">Directions · Mapbox</div>}
    </div>
  );
}
