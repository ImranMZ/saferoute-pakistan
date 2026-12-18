"use client";

import { useRef, useState, type FormEvent } from "react";
import MapCanvas from "@/components/map-canvas";
import type { MapPoint } from "@/lib/mapbox/types";

const timeOptions = ["Dawn", "Day", "Dusk", "Night"] as const;

type SearchResult = { place_id: number; display_name: string; lat: string; lon: string };

export default function Home() {
  const [time, setTime] = useState<(typeof timeOptions)[number]>("Night");
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const lastSearchAt = useRef(0);

  async function searchAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setSearchStatus("Enter an address or place to search.");
      setSearchResults([]);
      return;
    }
    if (Date.now() - lastSearchAt.current < 1100) {
      setSearchStatus("Please wait a moment before searching again.");
      return;
    }

    lastSearchAt.current = Date.now();
    setIsSearching(true);
    setSearchStatus("");
    setSearchResults([]);
    try {
      const params = new URLSearchParams({ q: query, format: "jsonv2", addressdetails: "1", limit: "5", countrycodes: "pk" });
      const response = await fetch("https://nominatim.openstreetmap.org/search?" + params, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Search unavailable");
      const results = (await response.json()) as SearchResult[];
      setSearchResults(results);
      if (results.length === 0) setSearchStatus("No matching places found in Pakistan.");
    } catch {
      setSearchStatus("Could not search right now. Please try again later.");
    } finally {
      setIsSearching(false);
    }
  }

  function chooseSearchResult(result: SearchResult) {
    setSelectedPoint({ coordinates: [Number(result.lon), Number(result.lat)], label: result.display_name });
    setSearchResults([]);
    setSearchStatus("");
    setSearchQuery(result.display_name.split(",").slice(0, 2).join(","));
  }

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
        <div className="search-area">
          <form className="search-box" onSubmit={searchAddress}>
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search area or address"
              placeholder="Search an address or place"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <button type="submit" disabled={isSearching} aria-label="Search address">
              {isSearching ? "…" : "Search"}
            </button>
          </form>
          {searchStatus && <p className="search-status" role="status">{searchStatus}</p>}
          {searchResults.length > 0 && (
            <div className="search-results" role="listbox" aria-label="Address search results">
              {searchResults.map((result) => (
                <button type="button" role="option" aria-selected="false" key={result.place_id} onClick={() => chooseSearchResult(result)}>
                  {result.display_name}
                </button>
              ))}
              <span>Search results © OpenStreetMap contributors</span>
            </div>
          )}
        </div>

        <div className="city-heading">
          <h1>Lahore</h1>
          <span className="theme-chip">Night</span>
        </div>

        <section className="area-card" aria-live="polite">
          <div className="section-kicker">Selected area</div>
          {selectedPoint ? (
            <>
              <h2>{selectedPoint.label ?? "Selected map point"}</h2>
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
              <p>Choose a point on the map or search for an address to inspect its location.</p>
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
          <a className="account-link" href="/login">Sign in / Create account</a>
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
