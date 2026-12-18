"use client";

import { useState } from "react";
import MapCanvas from "@/components/map-canvas";

const timeOptions = ["Dawn", "Day", "Dusk", "Night"] as const;

type SelectedPoint = {
  coordinates: [number, number];
};

export default function Home() {
  const [time, setTime] = useState<(typeof timeOptions)[number]>("Night");
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint | null>(null);

  return (
    <main className="workspace" data-theme="night">
      <aside className="nav-rail" aria-label="Main navigation">
        <div className="brand-mark" aria-label="SafePath">S</div>
        <div className="rail-divider" />
        <button className="rail-item active" aria-label="Map" title="Map">⌖</button>
        <button className="rail-item" aria-label="Routes" title="Routes" disabled>↗</button>
        <button className="rail-item" aria-label="Saved places" title="Saved places" disabled>☆</button>
        <div className="rail-spacer" />
        <button className="rail-sos" aria-label="SOS" disabled>SOS</button>
        <button className="rail-item" aria-label="More" title="More" disabled>···</button>
      </aside>

      <aside className="area-panel">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input
            aria-label="Search area or address"
            placeholder="Address search not enabled"
            disabled
            title="Address search needs additional permission on the Mapbox public token."
          />
        </label>

        <div className="city-heading">
          <h1>Lahore</h1>
          <span className="theme-chip">Night</span>
        </div>

        <section className="area-card" aria-live="polite">
          <div className="section-kicker">Selected area</div>
          {selectedPoint ? (
            <>
              <h2>Selected map point</h2>
              <p className="coordinate-value">
                {selectedPoint.coordinates[1].toFixed(5)}, {selectedPoint.coordinates[0].toFixed(5)}
              </p>
              <div className="data-status">
                <span className="status-dot" />
                Location selected · Safety data unavailable
              </div>
            </>
          ) : (
            <>
              <h2>No area selected</h2>
              <p>Choose a point on the map to view available area information.</p>
              <div className="data-status">
                <span className="status-dot" />
                Safety data not connected
              </div>
            </>
          )}
        </section>

        <section className="panel-section">
          <div className="section-heading">
            <h3>Safety information</h3>
            <span className="muted-tag">Unavailable</span>
          </div>
          <p className="empty-copy">Area indicators will appear when verified reports and coverage data are available. No data does not mean an area is safe.</p>
        </section>

        <section className="panel-section nearby-section">
          <div className="section-heading"><h3>Nearby areas</h3></div>
          <p className="empty-copy">Nearby area information will appear when verified geographic data is connected.</p>
        </section>

        <div className="panel-footer">
          <span className="status-dot" />
          Map view · Geographic basemap only
        </div>
      </aside>

      <section className="map-workspace" aria-label="Lahore map workspace">
        <MapCanvas onLocationSelect={setSelectedPoint} selectedPoint={selectedPoint} />
        <div className="map-topbar">
          <div className="map-context">
            <span className="live-dot" />
            <span>{selectedPoint ? "Selected point · Lahore, Pakistan" : "Lahore, Pakistan"}</span>
          </div>
          <div className="map-actions">
            <button type="button" className="map-action" disabled>Filters</button>
            <button type="button" className="map-action" disabled>Layers</button>
          </div>
        </div>

        <div className="map-legend">
          <strong>Safety bands</strong>
          <p>Indicators will appear when verified data is available.</p>
          <div className="legend-row"><i className="legend-dot safer" />Safer</div>
          <div className="legend-row"><i className="legend-dot moderate" />Moderate</div>
          <div className="legend-row"><i className="legend-dot elevated" />Elevated</div>
          <div className="legend-row"><i className="legend-dot high" />High concern</div>
          <span className="legend-note">No live safety overlay</span>
        </div>

        <div className="time-card">
          <div className="time-copy">
            <span>Time context</span>
            <strong>{time}</strong>
            <div className="time-options" aria-label="Time context">
              {timeOptions.map((option) => (
                <button
                  type="button"
                  key={option}
                  className={time === option ? "time-option selected" : "time-option"}
                  aria-pressed={time === option}
                  onClick={() => setTime(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <p>Time-based safety context will be available when verified data is connected.</p>
        </div>
      </section>
    </main>
  );
}
