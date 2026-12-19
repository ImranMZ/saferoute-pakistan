"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MapCanvas from "@/components/map-canvas";
import AccountStatus from "@/components/account-status";
import type { MapPoint } from "@/lib/mapbox/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { getCityCenter, readStartPreferences } from "@/lib/start-preferences";

const timeOptions = ["Dawn", "Day", "Dusk", "Night"] as const;

type SearchResult = { place_id: number; display_name: string; lat: string; lon: string };

export default function Home() {
  const { enabled: syntheticEnabled, records: syntheticRecords, dataLoading: syntheticLoading } = useSyntheticData();
  const [city, setCity] = useState("Faisalabad");
  const cityCenter = getCityCenter(city);
  const [time, setTime] = useState<(typeof timeOptions)[number]>("Night");
  const [mapStyle, setMapStyle] = useState<"light" | "satellite">("light");
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const lastSearchAt = useRef(0);
  useEffect(() => { const preferences = readStartPreferences(); if (preferences.city) setCity(preferences.city); }, []);
  const syntheticCategoryCounts = syntheticRecords.reduce<Record<string, number>>((counts, record) => { counts[record.category] = (counts[record.category] ?? 0) + 1; return counts; }, {});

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
      const response = await fetch("/api/places?q=" + encodeURIComponent(query), { cache: "force-cache" });
      const payload = (await response.json()) as { results?: SearchResult[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Search unavailable");
      const results = payload.results ?? [];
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
    <main id="main-content" className="workspace">
      <nav className="nav-rail" aria-label="Main navigation">
        <div className="brand-mark" aria-label="SafePath">S</div>
        <div className="rail-divider" />
        <button className="rail-item active" aria-current="page" aria-label="Map" title="Map">⌖</button>
        <Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item" href="/trip" aria-label="Trip mode" title="Trip">◷</Link>
        <Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link>
                <Link className="rail-item" href="/saved" aria-label="Saved places and routes" title="Saved">☆</Link>
        <Link className="rail-item" href="/settings" aria-label="Settings" title="Settings">⚙</Link>
        <Link className="rail-item" href="/data-methodology" aria-label="Data methodology" title="Data methodology">ⓘ</Link>
        <Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
        <div className="rail-spacer" />
        <Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </nav>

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
          <h1>{city}</h1>
          <span className="theme-chip">{time}</span>
        </div>

        <section className="area-card" aria-live="polite">
          <div className="section-kicker">Selected area</div>
          {selectedPoint ? (
            <>
              <h2>{selectedPoint.label ?? "Selected map point"}</h2>
              <p className="coordinate-value">
                {selectedPoint.coordinates[1].toFixed(5)}, {selectedPoint.coordinates[0].toFixed(5)}
              </p>
              <Link className="report-location-link" href={`/report?lat=${selectedPoint.coordinates[1]}&lng=${selectedPoint.coordinates[0]}`}>
                Report an observation at this location
              </Link>
              <div className="data-status">
                <span className="status-dot" />
                Location selected · {syntheticEnabled ? "Illustrative dataset active · not a verified safety assessment" : "Safety data unavailable"}
              </div>
            </>
          ) : (
            <>
              <h2>No area selected</h2>
              <p>Choose a point on the map or search for an address to inspect its location.</p>
              <div className="data-status">
                <span className="status-dot" />
                {syntheticEnabled ? `${syntheticLoading ? "Loading" : syntheticRecords.length} illustrative reports across Punjab` : "Safety data not connected"}
              </div>
            </>
          )}
        </section>

        <section className="panel-section clock-section">
          <div className="section-heading">
            <h3>24-hour safety clock</h3>
            <span className="muted-tag">{syntheticEnabled ? "Illustrative records" : "No data"}</span>
          </div>
          <div className="clock-empty" role="status">
            <div className="clock-track" aria-hidden="true"><span /></div>
            <div className="clock-labels"><span>12a</span><span>6a</span><span>12p</span><span>6p</span><span>12a</span></div>
            <p>{syntheticEnabled ? `${syntheticRecords.length} illustrative reports are available for product walkthroughs. They are not verified incidents or a safety forecast.` : "Time-based safety readings will appear here when verified, time-stamped data is available."}</p>
          </div>
        </section>

        <section className="panel-section factors-section">
          <div className="section-heading">
            <h3>{syntheticEnabled ? "Community report categories" : "What informs safety insights"}</h3>
            <span className="muted-tag">{syntheticEnabled ? "Illustrative dataset" : "Planned"}</span>
          </div>
          <div className="factor-list">
            {syntheticEnabled
              ? Object.entries(syntheticCategoryCounts).map(([category, count]) => (
                  <div className="factor-row" key={category}><span>{category.replaceAll("_", " ")}</span><span className="factor-unavailable">{count} records</span></div>
                ))
              : ["Street lighting", "Pedestrian activity", "Transit access", "Verified community reports"].map((factor) => (
                  <div className="factor-row" key={factor}><span>{factor}</span><span className="factor-unavailable">No data</span></div>
                ))}
          </div>
          <p className="empty-copy">{syntheticEnabled ? "Counts describe the illustrative dataset only, not real incident frequency or local risk." : "These are planned information categories, not current measurements or scores."}</p>
        </section>

        <section className="panel-section nearby-section">
          <div className="section-heading">
            <h3>Nearby areas</h3>
            <span className="muted-tag">{syntheticEnabled ? "Illustrative coverage" : "Not available"}</span>
          </div>
          <div className="nearby-empty">
            <span className="nearby-pin" aria-hidden="true">⌖</span>
            <div><strong>{syntheticEnabled ? "Illustrative reports are available across Punjab" : "Nearby comparisons are not ready"}</strong><p>{syntheticEnabled ? `${syntheticRecords.length} generated records are loaded for the active dataset. Their map locations are illustrative only and do not represent real incident locations.` : "Area boundaries and verified safety data are needed before comparisons can be shown."}</p></div>
          </div>
        </section>

        <div className="panel-footer">
          <span className="status-dot" />
          {syntheticEnabled ? "Map view · Illustrative records active" : "Map view · Geographic basemap only"}
          <AccountStatus />
        </div>
      </aside>

      <section className="map-workspace" aria-label={`${city} map workspace`}>
        <MapCanvas onLocationSelect={setSelectedPoint} selectedPoint={selectedPoint} mapStyle={mapStyle} initialCenter={cityCenter} mapLabel={`Interactive map of ${city}, Pakistan`} />
        <div className="map-topbar">
          <div className="map-context">
            <span className="live-dot" />
            <span>{selectedPoint ? `Selected point · ${city}, Pakistan` : `${city}, Pakistan`}</span>
          </div>
          <div className="map-actions">
            <button type="button" className="map-action" aria-pressed={mapStyle === "light"} onClick={() => setMapStyle("light")}>Light map</button>
            <button type="button" className="map-action" aria-pressed={mapStyle === "satellite"} onClick={() => setMapStyle("satellite")}>Satellite</button>
          </div>
        </div>

        <div className="map-legend">
          <strong>{syntheticEnabled ? "Illustrative community reports" : "Map data status"}</strong>
          <p>{syntheticEnabled ? `${syntheticRecords.length} generated records are available across Punjab. Map pins are illustrative, not real incident locations.` : "No verified safety readings are currently connected for this area."}</p>
          <div className="legend-empty"><span className="status-dot" /> {syntheticEnabled ? "Illustrative locations · not verified" : "Geographic basemap only"}</div>
          <span className="legend-note">No verified risk score or safety ranking</span>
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
