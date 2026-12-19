"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import AccountStatus from "@/components/account-status";
import RouteMap from "@/components/route-map";
import type { RouteMode, RouteOption, RoutePlace } from "@/lib/routes/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { saveActiveTrip } from "@/lib/trips/storage";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSimulatedSavedItem } from "@/lib/synthetic/workspace";

type PlaceResult = { place_id: number; display_name: string; lat: string; lon: string };
type Field = "origin" | "destination";

const modes: { value: RouteMode; label: string }[] = [
  { value: "driving", label: "Drive" },
  { value: "walking", label: "Walk" },
  { value: "cycling", label: "Cycle" },
];

function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hr ${minutes % 60} min`;
}

function formatDistance(meters: number) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

export default function RoutesPage() {
  const { enabled: syntheticEnabled, records: syntheticRecords, dataLoading: syntheticLoading } = useSyntheticData();
  const [originQuery, setOriginQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [origin, setOrigin] = useState<RoutePlace | null>(null);
  const [destination, setDestination] = useState<RoutePlace | null>(null);
  const [activeField, setActiveField] = useState<Field | null>(null);
  const [placeResults, setPlaceResults] = useState<PlaceResult[]>([]);
  const [searchingField, setSearchingField] = useState<Field | null>(null);
  const [mode, setMode] = useState<RouteMode>("driving");
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const lastSearchAt = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const readPoint = (prefix: "origin" | "destination"): RoutePlace | null => {
      const label = params.get(prefix + "Label");
      const lng = Number(params.get(prefix + "Lng"));
      const lat = Number(params.get(prefix + "Lat"));
      return label && params.has(prefix + "Lng") && params.has(prefix + "Lat") && Number.isFinite(lng) && Number.isFinite(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90 ? { label, coordinates: [lng, lat] } : null;
    };
    const savedOrigin = readPoint("origin");
    const savedDestination = readPoint("destination");
    if (savedOrigin && savedDestination) {
      setOrigin(savedOrigin); setDestination(savedDestination);
      setOriginQuery(savedOrigin.label); setDestinationQuery(savedDestination.label);
      const savedMode = params.get("mode");
      if (savedMode === "driving" || savedMode === "walking" || savedMode === "cycling") setMode(savedMode);
      setStatus("Saved route loaded. Compare routes to refresh current directions.");
    }
  }, []);

  async function searchPlace(field: Field) {
    const query = (field === "origin" ? originQuery : destinationQuery).trim();
    if (!query) {
      setStatus("Enter a place or address to search.");
      return;
    }
    if (Date.now() - lastSearchAt.current < 1100) {
      setStatus("Please wait a moment before searching again.");
      return;
    }

    lastSearchAt.current = Date.now();
    setSearchingField(field);
    setActiveField(field);
    setPlaceResults([]);
    setStatus("");
    try {
      const response = await fetch("/api/places?q=" + encodeURIComponent(query), { cache: "no-store" });
      const data = (await response.json()) as { results?: PlaceResult[]; error?: string };
      if (!response.ok) throw new Error(data.error || "Place search is unavailable.");
      const results = data.results ?? [];
      setPlaceResults(results);
      if (!results.length) setStatus("No matching places found in Pakistan.");
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Place search is unavailable right now. Try again later.");
    } finally {
      setSearchingField(null);
    }
  }

  function choosePlace(result: PlaceResult) {
    const place = {
      label: result.display_name,
      coordinates: [Number(result.lon), Number(result.lat)] as [number, number],
    };
    if (activeField === "origin") {
      setOrigin(place);
      setOriginQuery(result.display_name);
    } else if (activeField === "destination") {
      setDestination(place);
      setDestinationQuery(result.display_name);
    }
    setPlaceResults([]);
    setActiveField(null);
    setRoutes([]);
    setStatus("");
  }

  async function calculateRoutes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!origin || !destination) {
      setStatus("Search for and select both the starting point and destination.");
      return;
    }
    setLoading(true);
    setRoutes([]);
    setStatus("");
    try {
      const response = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: origin.coordinates, destination: destination.coordinates, mode }),
      });
      const data = (await response.json()) as { routes?: RouteOption[]; error?: string };
      if (!response.ok) throw new Error(data.error || "Could not calculate routes.");
      if (!data.routes?.length) throw new Error("No route options were returned for these locations.");
      setRoutes(data.routes);
      setSelectedRoute(0);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not calculate routes.");
    } finally {
      setLoading(false);
    }
  }

  async function saveSelectedRoute() {
    if (!origin || !destination || !routes[selectedRoute]) return;
    try {
      if (syntheticEnabled) {
        createSimulatedSavedItem({ item_type: "route", title: `${origin.label} → ${destination.label}`.slice(0, 160), payload: { originLabel: origin.label, destinationLabel: destination.label, originCoordinates: origin.coordinates, destinationCoordinates: destination.coordinates, mode, distance: routes[selectedRoute].distance, duration: routes[selectedRoute].duration } });
        setStatus("Route saved to your illustrative browser library."); return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Sign in to save routes.");
      const title = `${origin.label} → ${destination.label}`.slice(0, 160);
      const { error } = await supabase.from("saved_items").insert({ user_id: user.id, item_type: "route", title, payload: { originLabel: origin.label, destinationLabel: destination.label, originCoordinates: origin.coordinates, destinationCoordinates: destination.coordinates, mode, distance: routes[selectedRoute].distance, duration: routes[selectedRoute].duration } });
      if (error) throw error;
      setStatus("Route saved to your private library.");
    } catch (cause) { setStatus(cause instanceof Error ? cause.message : "Could not save this route."); }
  }

  function startTrip() {
    if (!origin || !destination || !routes[selectedRoute]) return;
    try {
      saveActiveTrip({ id: crypto.randomUUID(), origin, destination, mode, route: routes[selectedRoute], startedAt: new Date().toISOString(), status: "active" });
      window.location.href = "/trip";
    } catch {
      setStatus("This browser could not store the trip offline. Check available site storage and try again.");
    }
  }

  function swapPlaces() {
    setOrigin(destination);
    setDestination(origin);
    setOriginQuery(destinationQuery);
    setDestinationQuery(originQuery);
    setRoutes([]);
  }

  return (
    <main id="main-content" className="route-workspace" data-theme="cream-teal">
      <nav className="nav-rail" aria-label="Main navigation">
        <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link>
        <div className="rail-divider" />
        <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link>
        <Link className="rail-item active" aria-current="page" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item" href="/trip" aria-label="Trip mode" title="Trip">◷</Link>
        <Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link>
        <Link className="rail-item" href="/saved" aria-label="Saved places and routes" title="Saved">☆</Link>
        <Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
        <div className="rail-spacer" />
        <Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </nav>

      <aside className="route-panel">
        <header className="route-heading">
          <div className="section-kicker">PLAN A JOURNEY</div>
          <h1>Where to?</h1>
          <p>Compare real directions by travel time and distance.</p>
        </header>

        <form className="route-form" onSubmit={calculateRoutes}>
          <div className="route-location-fields">
            <div className="route-location-field">
              <span className="route-point-dot origin-dot" aria-hidden="true" />
              <label htmlFor="route-origin">From</label>
              <input id="route-origin" value={originQuery} placeholder="Starting point in Pakistan" onChange={(event) => { setOriginQuery(event.target.value); setOrigin(null); setRoutes([]); }} />
              <button type="button" onClick={() => searchPlace("origin")} disabled={searchingField === "origin"}>{searchingField === "origin" ? "…" : "Find"}</button>
            </div>
            <button type="button" className="route-swap" onClick={swapPlaces} aria-label="Swap start and destination">⇅</button>
            <div className="route-location-field">
              <span className="route-point-dot destination-dot" aria-hidden="true" />
              <label htmlFor="route-destination">To</label>
              <input id="route-destination" value={destinationQuery} placeholder="Destination in Pakistan" onChange={(event) => { setDestinationQuery(event.target.value); setDestination(null); setRoutes([]); }} />
              <button type="button" onClick={() => searchPlace("destination")} disabled={searchingField === "destination"}>{searchingField === "destination" ? "…" : "Find"}</button>
            </div>
          </div>

          {placeResults.length > 0 && activeField && (
            <div className="route-place-results" role="listbox" aria-label="Place search results">
              {placeResults.map((result) => (
                <button type="button" role="option" aria-selected="false" key={result.place_id} onClick={() => choosePlace(result)}>
                  {result.display_name}
                </button>
              ))}
              <span>Search results © OpenStreetMap contributors</span>
            </div>
          )}

          <div className="route-mode-row" aria-label="Travel mode">
            {modes.map((item) => (
              <button type="button" key={item.value} className={mode === item.value ? "selected" : ""} aria-pressed={mode === item.value} onClick={() => { setMode(item.value); setRoutes([]); }}>
                {item.label}
              </button>
            ))}
          </div>
          <button className="route-submit" type="submit" disabled={loading}>
            {loading ? "Finding routes…" : "Compare routes"}
          </button>
        </form>

        {status && <p className="route-status" role="status">{status}</p>}

        <section className="route-results" aria-live="polite">
          <div className="route-results-heading">
            <h2>{routes.length ? "Route options" : "Your route options"}</h2>
            {routes.length > 0 && <span>{routes.length} found</span>}
          </div>
          {routes.length > 0 ? (
            <div className="route-cards">
              {routes.map((route, index) => (
                <button type="button" key={index} className={selectedRoute === index ? "route-card selected" : "route-card"} aria-pressed={selectedRoute === index} onClick={() => setSelectedRoute(index)}>
                  <span className="route-card-top">
                    <strong>{index === 0 ? "Suggested route" : `Alternative ${index}`}</strong>
                    <span>{formatDuration(route.duration)}</span>
                  </span>
                  <span className="route-card-meta">{formatDistance(route.distance)} · {mode}</span>
                  <span className="route-card-note">{selectedRoute === index ? "Shown on map" : "Select to view on map"}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="route-empty">
              <span className="route-empty-icon">↗</span>
              <strong>Ready when you are</strong>
              <p>Choose two places, select how you travel, and compare available directions.</p>
            </div>
          )}
        </section>

        {routes.length > 0 && <div className="route-action-row"><button type="button" className="route-save-button" onClick={() => void saveSelectedRoute()}>☆ Save selected route</button><button type="button" className="trip-start-button" onClick={startTrip}>Start trip →</button></div>}

        <div className="route-safety-note">
          <strong>{syntheticEnabled ? "Illustrative area context — not a route safety assessment" : "Safety information is not available yet"}</strong>
          <p>{syntheticEnabled ? (syntheticLoading ? "Loading the illustrative dataset. " : `${syntheticRecords.length} generated records are available across Punjab for product walkthroughs. `) + "These records do not measure conditions along this route or rank route safety. Directions are based on travel time and distance only." : "These options use travel time and distance only. SafePath does not currently have verified area data to identify a safer route."}</p>
        </div>

        <footer className="route-footer">
          <span className="status-dot" /> OpenStreetMap search & community routing
          <AccountStatus />
        </footer>
      </aside>

      <section className="route-map-workspace" aria-label="Route map">
        <RouteMap routes={routes} selectedRoute={selectedRoute} origin={origin} destination={destination} />
        <div className="route-map-topbar">
          <Link href="/" className="route-back-link">← Map workspace</Link>
          <span>Pakistan · Directions preview</span>
        </div>
        {routes.length === 0 && (
          <div className="route-map-empty">
            <span>↗</span>
            <strong>Your map will appear here</strong>
            <p>Choose a start and destination to draw available routes.</p>
          </div>
        )}
        {routes.length > 0 && (
          <div className="route-map-legend">
            <span><i className="route-legend-selected" />Selected route</span>
            <span><i className="route-legend-alt" />Alternative</span>
          </div>
        )}
      </section>
    </main>
  );
}
