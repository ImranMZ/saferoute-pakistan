"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

export default function MapCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) return;

    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [74.3587, 31.5204],
      zoom: 11,
      attributionControl: true,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    map.on("error", () => setMapError("Map tiles could not be loaded. Check the Mapbox token and network connection."));
    return () => map.remove();
  }, []);

  const hasToken = Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);

  return (
    <div className="map-canvas">
      <div ref={containerRef} className="mapbox-container" aria-label="Map of Lahore" />
      {!hasToken && (
        <div className="map-setup-state">
          <div className="map-setup-icon">⌖</div>
          <strong>Mapbox is not configured</strong>
          <p>Add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN to your local environment to load the Lahore basemap.</p>
        </div>
      )}
      {mapError && <div className="map-error" role="status">{mapError}</div>}
    </div>
  );
}
