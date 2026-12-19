"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import MapCanvas from "@/components/map-canvas";
import AccountStatus from "@/components/account-status";
import type { MapPoint } from "@/lib/mapbox/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";

const timeOptions = ["Dawn", "Day", "Dusk", "Night"] as const;

type SearchResult = { place_id: number; display_name: string; lat: string; lon: string };
type DemoMapPoint = { coordinates: [number, number]; category: string; scenario: string; incidentDate: string; zone: string; timeWindow: string };

export default function Home() {
  const { enabled: syntheticEnabled, ready: preferenceReady } = useSyntheticData();
  const [time, setTime] = useState<(typeof timeOptions)[number]>("Night");
  const [mapStyle, setMapStyle] = useState<"light" | "satellite">("light");
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState("");
  const [demoPoints, setDemoPoints] = useState<DemoMapPoint[]>([]);
  const lastSearchAt = useRef(0);

  useEffect(() => {
    if (preferenceReady && !syntheticEnabled) { setDemoMode(false); setDemoPoints([]); setDemoError(""); }
  }, [preferenceReady, syntheticEnabled]);

  const timeWindow = useMemo(() => ({ Dawn: "morning", Day: "day", Dusk: "evening", Night: "night" })[time], [time]);
  const visibleDemoPoints = useMemo(() => demoPoints.filter((point) => point.timeWindow === timeWindow), [demoPoints, timeWindow]);
  const demoCategoryCounts = useMemo(() => visibleDemoPoints.reduce<Record<string, number>>((counts, point) => {
    counts[point.category] = (counts[point.category] ?? 0) + 1;
    return counts;
  }, {}), [visibleDemoPoints]);
  const demoZoneCounts = useMemo(() => visibleDemoPoints.reduce<Record<string, number>>((counts, point) => {
    counts[point.zone] = (counts[point.zone] ?? 0) + 1;
    return counts;
  }, {}), [visibleDemoPoints]);

  async function toggleDemoMode() {
    if (!syntheticEnabled) return;
    if (demoMode) {
      setDemoMode(false);
      setDemoError("");
      return;
    }
    setDemoLoading(true);
    setDemoError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: points, error: pointsError } = await supabase.from("demo_map_points")
        .select("scenario_id,latitude,longitude,demo_zone,time_window,synthetic,disclaimer")
        .eq("synthetic", true);
      if (pointsError) throw pointsError;
      if (!points?.length) throw new Error("No synthetic map points are available in Supabase.");
      if (points.some((point) => point.disclaimer !== "SYNTHETIC DEMO MARKER — NOT A REAL INCIDENT LOCATION")) {
        throw new Error("A map record is missing its synthetic disclaimer. Demo markers were not enabled.");
      }
      const ids = points.map((point) => point.scenario_id);
      const { data: scenarios, error: scenariosError } = await supabase.from("demo_scenarios")
        .select("id,category,scenario,incident_date,synthetic,evidence_tier,publication_status")
        .in("id", ids);
      if (scenariosError) throw scenariosError;
      const byId = new Map((scenarios ?? []).map((scenario) => [scenario.id, scenario]));
      const mapped = points.flatMap((point) => {
        const scenario = byId.get(point.scenario_id);
        if (!scenario || !scenario.synthetic || scenario.evidence_tier !== "synthetic_test" || scenario.publication_status !== "test_only") return [];
        return [{
          coordinates: [point.longitude, point.latitude] as [number, number],
          category: scenario.category,
          scenario: scenario.scenario,
          incidentDate: scenario.incident_date,
          zone: point.demo_zone,
          timeWindow: point.time_window,
        }];
      });
      if (mapped.length !== points.length) throw new Error("Some map points could not be matched to safe synthetic records.");
      setDemoPoints(mapped);
      setDemoMode(true);
    } catch (cause) {
      setDemoError(cause instanceof Error ? cause.message : "Synthetic map data could not be loaded.");
    } finally {
      setDemoLoading(false);
    }
  }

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
        {syntheticEnabled && <><Link className="rail-item" href="/demo" aria-label="Lahore synthetic demo" title="Lahore demo">D</Link><Link className="rail-item" href="/punjab-demo" aria-label="Punjab synthetic dataset" title="Punjab demo">PB</Link></>}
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
          <h1>Lahore</h1>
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

        <section className="panel-section clock-section">
          <div className="section-heading">
            <h3>{demoMode ? "Synthetic demo time window" : "24-hour safety clock"}</h3>
            <span className="muted-tag">{demoMode ? "Demo only" : "No data"}</span>
          </div>
          {demoMode ? <div className="clock-empty" role="status">
            <strong>{visibleDemoPoints.length} generated markers · {time}</strong>
            <p>These sample counts demonstrate the time filter only. They are not observed incident frequency or safety readings.</p>
          </div> : <div className="clock-empty" role="status">
            <div className="clock-track" aria-hidden="true"><span /></div>
            <div className="clock-labels"><span>12a</span><span>6a</span><span>12p</span><span>6p</span><span>12a</span></div>
            <p>Time-based safety readings will appear here when verified, time-stamped data is available.</p>
          </div>}
        </section>

        <section className="panel-section factors-section">
          <div className="section-heading">
            <h3>{demoMode ? "Synthetic demo categories" : "What informs safety insights"}</h3>
            <span className="muted-tag">{demoMode ? "Fictional counts" : "Planned"}</span>
          </div>
          <div className="factor-list">
            {demoMode ? Object.entries(demoCategoryCounts).map(([category, count]) => (
              <div className="factor-row" key={category}><span>{category.replaceAll("_", " ")}</span><strong>{count}</strong></div>
            )) : ["Street lighting", "Pedestrian activity", "Transit access", "Verified community reports"].map((factor) => (
              <div className="factor-row" key={factor}><span>{factor}</span><span className="factor-unavailable">No data</span></div>
            ))}
          </div>
          <p className="empty-copy">{demoMode ? "Counts describe generated demo scenarios only. They are not real-world statistics or safety indicators." : "These are planned information categories, not current measurements or scores."}</p>
        </section>

        <section className="panel-section nearby-section">
          <div className="section-heading">
            <h3>{demoMode ? "Fictional demo zones" : "Nearby areas"}</h3>
            <span className="muted-tag">{demoMode ? "Schematic only" : "Not available"}</span>
          </div>
          {demoMode ? <div className="factor-list">
            {Object.entries(demoZoneCounts).sort(([a],[b]) => a.localeCompare(b)).map(([zone, count]) => (
              <div className="factor-row" key={zone}><span>{zone}</span><strong>{count}</strong></div>
            ))}
            <p className="empty-copy">These are fictional data groups, not actual neighbourhoods or geographic safety comparisons.</p>
          </div> : <div className="nearby-empty">
            <span className="nearby-pin" aria-hidden="true">⌖</span>
            <div><strong>Nearby comparisons are not ready</strong><p>Area boundaries and verified safety data are needed before comparisons can be shown.</p></div>
          </div>}
        </section>

        <div className="panel-footer">
          <span className="status-dot" />
          Map view · Geographic basemap only
          <AccountStatus />
        </div>
      </aside>

      <section className="map-workspace" aria-label="Lahore map workspace">
        <MapCanvas onLocationSelect={setSelectedPoint} selectedPoint={selectedPoint} mapStyle={mapStyle} demoPoints={demoMode ? visibleDemoPoints : []} />
        <div className="map-topbar">
          <div className="map-context">
            <span className="live-dot" />
            <span>{demoMode ? "Synthetic demo overlay · Lahore map" : selectedPoint ? "Selected point · Lahore, Pakistan" : "Lahore, Pakistan"}</span>
          </div>
          <div className="map-actions">
            <button type="button" className="map-action" aria-pressed={mapStyle === "light"} onClick={() => setMapStyle("light")}>Light map</button>
            <button type="button" className="map-action" aria-pressed={mapStyle === "satellite"} onClick={() => setMapStyle("satellite")}>Satellite</button>
            {syntheticEnabled && <button type="button" className="map-action" aria-pressed={demoMode} onClick={() => void toggleDemoMode()} disabled={demoLoading}>{demoLoading ? "Loading…" : demoMode ? "Hide demo" : "Show demo data"}</button>}
          </div>
        </div>

        {demoError && <div className="demo-map-error" role="alert">{demoError}</div>}
        {demoMode && <div className="demo-map-banner" role="status"><strong>DEMO MODE · SYNTHETIC MARKERS</strong><span>{visibleDemoPoints.length} fictional scenarios for {time.toLowerCase()}. These are generated demonstration points, not real incidents or risk indicators.</span></div>}
        <div className="map-legend">
          <strong>{demoMode ? "Synthetic demo map" : "Map data status"}</strong>
          {demoMode ? <>
            <p>Only the clearly labelled synthetic dataset is shown in this demo overlay.</p>
            <div className="legend-empty"><span className="status-dot" /> {visibleDemoPoints.length} demo markers · {time.toLowerCase()}</div>
            <span className="legend-note">Not real incidents · No safety score or ranking</span>
          </> : <>
            <p>No verified safety readings are currently connected for this area.</p>
            <div className="legend-empty"><span className="status-dot" /> Geographic basemap only</div>
            <span className="legend-note">No risk bands or safety score displayed</span>
          </>}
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
          <p>{demoMode ? "This time filter changes generated demo markers only; it is not a safety forecast." : "Time-based safety context will be available when verified data is connected."}</p>
        </div>
      </section>
    </main>
  );
}
