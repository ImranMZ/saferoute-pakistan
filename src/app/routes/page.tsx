"use client";

import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import AccountStatus from "@/components/account-status";
import RouteMap from "@/components/route-map";
import type { RouteMode, RouteOption, RoutePlace } from "@/lib/routes/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { saveActiveTrip } from "@/lib/trips/storage";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSimulatedSavedItem } from "@/lib/synthetic/workspace";
import { getCityCenter, readStartPreferences } from "@/lib/start-preferences";

type PlaceResult = { place_id: number; display_name: string; lat: string; lon: string };
type Field = "origin" | "destination";
type SyntheticRouteHazard = { id:string; category:string; title:string; description:string; severity:"low"|"medium"|"high"; city_label:string; fictional_zone:string; latitude:number; longitude:number; sample_date:string; time_window:string; synthetic:true; publication_status:"synthetic_only"; verification_status:"not_applicable_synthetic"; disclaimer:string };

function distanceToRouteKm(point:[number,number], line:[number,number][]) {
  if (!line.length) return Number.POSITIVE_INFINITY;
  if (line.length===1) return Math.hypot((point[0]-line[0][0])*111.32*Math.cos(point[1]*Math.PI/180),(point[1]-line[0][1])*110.57);
  let best=Number.POSITIVE_INFINITY;
  for(let i=1;i<line.length;i++){
    const lat0=point[1]*Math.PI/180, scaleX=111.32*Math.cos(lat0), scaleY=110.57;
    const ax=(line[i-1][0]-point[0])*scaleX, ay=(line[i-1][1]-point[1])*scaleY;
    const bx=(line[i][0]-point[0])*scaleX, by=(line[i][1]-point[1])*scaleY;
    const dx=bx-ax,dy=by-ay,denom=dx*dx+dy*dy;
    const t=denom===0?0:Math.max(0,Math.min(1,-(ax*dx+ay*dy)/denom));
    best=Math.min(best,Math.hypot(ax+t*dx,ay+t*dy));
  }
  return best;
}
const modes: { value: RouteMode; label: string; detail: string }[] = [
  { value: "driving", label: "Drive", detail: "By car" },
  { value: "walking", label: "Walk", detail: "On foot" },
  { value: "cycling", label: "Cycle", detail: "By bicycle" },
];

function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return minutes + " min";
  return Math.floor(minutes / 60) + " hr " + (minutes % 60) + " min";
}
function formatDistance(meters: number) {
  return meters >= 1000 ? (meters / 1000).toFixed(1) + " km" : Math.round(meters) + " m";
}

async function photonSearch(query: string): Promise<PlaceResult[]> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 9000);
  try {
    const params = new URLSearchParams({ q: query, limit: "10", lang: "en" });
    const response = await fetch("https://photon.komoot.io/api/?" + params.toString(), {
      cache: "no-store",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("The place search service is temporarily unavailable.");
    const payload = await response.json() as { features?: Array<{ properties?: Record<string, unknown>; geometry?: { coordinates?: unknown } }> };
    return (payload.features ?? []).flatMap((feature, index) => {
      const p = feature.properties;
      const coordinates = feature.geometry?.coordinates;
      if (!p || String(p.country ?? "").toLowerCase() !== "pakistan" || !Array.isArray(coordinates)) return [];
      const lon = coordinates[0], lat = coordinates[1];
      if (typeof lon !== "number" || typeof lat !== "number" || !Number.isFinite(lon) || !Number.isFinite(lat)) return [];
      const parts = [p.name, p.street, p.district, p.city, p.state, p.country]
        .filter((part): part is string => typeof part === "string" && Boolean(part.trim()));
      const display_name = parts.filter((part, i) => parts.indexOf(part) === i).join(", ");
      return display_name ? [{ place_id: typeof p.osm_id === "number" ? p.osm_id : index + 1, display_name, lat: String(lat), lon: String(lon) }] : [];
    }).slice(0, 7);
  } finally {
    window.clearTimeout(timeout);
  }
}

export default function RoutesPage() {
  const { enabled: syntheticEnabled } = useSyntheticData();
  const [city, setCity] = useState("Faisalabad");
  const [cityCenter, setCityCenter] = useState<[number, number]>([73.0791, 31.4504]);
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
  const [searchError, setSearchError] = useState("");
  const [syntheticRouteRecords, setSyntheticRouteRecords] = useState<SyntheticRouteHazard[]>([]);
  const [routeContextLoading, setRouteContextLoading] = useState(false);
  const [routeContextError, setRouteContextError] = useState("");
  const requestRef = useRef(0);
  const lastSearchAt = useRef(0);
  const selectedRouteHazards = useMemo(() => {
    const selected = routes[selectedRoute];
    if (!selected) return [];
    return syntheticRouteRecords.map(record => ({ record, distance: distanceToRouteKm([record.longitude,record.latitude],selected.geometry.coordinates) }))
      .filter(item => item.distance <= 1.5).sort((a,b)=>a.distance-b.distance).slice(0,24).map(item=>({...item.record,distance_km:item.distance}));
  },[routes,selectedRoute,syntheticRouteRecords]);

  useEffect(() => {
    const preferences = readStartPreferences();
    if (preferences.city) {
      setCity(preferences.city);
      setCityCenter(getCityCenter(preferences.city));
      setOriginQuery(preferences.city + ", Pakistan");
    }
    const params = new URLSearchParams(window.location.search);
    const readPoint = (prefix: "origin" | "destination"): RoutePlace | null => {
      const label = params.get(prefix + "Label");
      const lng = Number(params.get(prefix + "Lng"));
      const lat = Number(params.get(prefix + "Lat"));
      return label && params.has(prefix + "Lng") && params.has(prefix + "Lat") &&
        Number.isFinite(lng) && Number.isFinite(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90
        ? { label, coordinates: [lng, lat] } : null;
    };
    const a = readPoint("origin"), b = readPoint("destination");
    if (a && b) {
      setOrigin(a); setDestination(b); setOriginQuery(a.label); setDestinationQuery(b.label);
      const savedMode = params.get("mode");
      if (savedMode === "driving" || savedMode === "walking" || savedMode === "cycling") setMode(savedMode);
      setStatus("Saved journey loaded. Compare routes to refresh directions.");
    }
  }, []);

  async function searchPlace(field: Field) {
    const query = (field === "origin" ? originQuery : destinationQuery).trim();
    if (query.length < 2) {
      setStatus("Enter at least two characters for the place name.");
      return;
    }
    if (Date.now() - lastSearchAt.current < 800) {
      setStatus("Please wait a moment, then search again.");
      return;
    }
    lastSearchAt.current = Date.now();
    const requestId = ++requestRef.current;
    setSearchingField(field);
    setActiveField(field);
    setPlaceResults([]);
    setSearchError("");
    setStatus("Searching places in Pakistan…");
    try {
      let results: PlaceResult[] = [];
      let apiMessage = "";
      try {
        const response = await fetch("/api/places?q=" + encodeURIComponent(query), { cache: "no-store" });
        const data = await response.json() as { results?: PlaceResult[]; error?: string };
        if (response.ok) results = data.results ?? [];
        else apiMessage = data.error || "The server search could not complete.";
      } catch {
        apiMessage = "The server search could not be reached.";
      }
      // Independent browser-side fallback keeps Find usable if the app's geocoding
      // endpoint is unavailable or its upstream provider returns no matches.
      if (!results.length) {
        try { results = await photonSearch(query); }
        catch { if (!apiMessage) apiMessage = "The place search service could not be reached."; }
      }
      if (requestId !== requestRef.current) return;
      setPlaceResults(results);
      if (!results.length) {
        setSearchError(apiMessage || "No matching places were found in Pakistan. Try a nearby landmark, town, or a more specific address.");
        setStatus("");
      } else {
        setStatus(results.length + " matching place" + (results.length === 1 ? "" : "s") + " found. Select the correct result.");
      }
    } finally {
      if (requestId === requestRef.current) setSearchingField(null);
    }
  }

  function choosePlace(result: PlaceResult) {
    const place = { label: result.display_name, coordinates: [Number(result.lon), Number(result.lat)] as [number, number] };
    if (activeField === "origin") { setOrigin(place); setOriginQuery(result.display_name); }
    if (activeField === "destination") { setDestination(place); setDestinationQuery(result.display_name); }
    setPlaceResults([]); setActiveField(null); setSearchError(""); setRoutes([]); setSyntheticRouteRecords([]); setRouteContextError(""); setRouteContextLoading(false); setStatus("Place selected.");
  }

  async function calculateRoutes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!origin || !destination) {
      setStatus("Use Find and select a result for both locations before comparing routes.");
      return;
    }
    setLoading(true); setRoutes([]); setSyntheticRouteRecords([]); setRouteContextError(""); setRouteContextLoading(false); setStatus("");
    try {
      const response = await fetch("/api/routes", {
        method: "POST", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: origin.coordinates, destination: destination.coordinates, mode }),
      });
      const data = await response.json() as { routes?: RouteOption[]; error?: string };
      if (!response.ok) throw new Error(data.error || "Could not calculate directions.");
      if (!data.routes?.length) throw new Error("No route options were returned for these places.");
      setRoutes(data.routes); setSelectedRoute(0); setStatus("Directions calculated. Select a route to preview it on the map.");
      setRouteContextLoading(true);
      void (async()=>{
        try{
          const db=createSupabaseBrowserClient();
          const {data:rows,error:contextError}=await db.from("safety_synthetic_records")
            .select("id,category,title,description,severity,city_label,fictional_zone,latitude,longitude,sample_date,time_window,synthetic,publication_status,verification_status,disclaimer")
            .eq("synthetic",true).eq("publication_status","synthetic_only").eq("verification_status","not_applicable_synthetic");
          if(contextError)throw contextError;
          const valid=(rows??[]).filter(row=>row.synthetic===true&&row.publication_status==="synthetic_only"&&row.verification_status==="not_applicable_synthetic"&&row.disclaimer==="SYNTHETIC DATA — NOT A REAL HAZARD, REPORT, OR INCIDENT LOCATION"&&(row.severity==="low"||row.severity==="medium"||row.severity==="high")&&Number.isFinite(row.latitude)&&Number.isFinite(row.longitude)) as unknown as SyntheticRouteHazard[];
          setSyntheticRouteRecords(valid);
        }catch(cause){setRouteContextError(cause instanceof Error?cause.message:"Synthetic route context could not be loaded.");}
        finally{setRouteContextLoading(false);}
      })();
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Could not calculate directions. Please try again.");
    } finally { setLoading(false); }
  }

  async function saveSelectedRoute() {
    if (!origin || !destination || !routes[selectedRoute]) return;
    const payload = { originLabel: origin.label, destinationLabel: destination.label, originCoordinates: origin.coordinates, destinationCoordinates: destination.coordinates, mode, distance: routes[selectedRoute].distance, duration: routes[selectedRoute].duration };
    try {
      if (syntheticEnabled) {
        createSimulatedSavedItem({ item_type: "route", title: (origin.label + " → " + destination.label).slice(0, 160), payload });
        setStatus("Route saved to your illustrative browser library."); return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Sign in to save routes.");
      const { error } = await supabase.from("saved_items").insert({ user_id: user.id, item_type: "route", title: (origin.label + " → " + destination.label).slice(0, 160), payload });
      if (error) throw error;
      setStatus("Route saved to your private library.");
    } catch (cause) { setStatus(cause instanceof Error ? cause.message : "Could not save this route."); }
  }

  function startTrip() {
    if (!origin || !destination || !routes[selectedRoute]) return;
    try {
      saveActiveTrip({ id: crypto.randomUUID(), origin, destination, mode, route: routes[selectedRoute], startedAt: new Date().toISOString(), status: "active" });
      window.location.href = "/trip";
    } catch { setStatus("This browser could not store the trip offline. Check site storage and try again."); }
  }
  function swapPlaces() {
    setOrigin(destination); setDestination(origin);
    setOriginQuery(destinationQuery); setDestinationQuery(originQuery);
    setRoutes([]); setSyntheticRouteRecords([]); setRouteContextError(""); setPlaceResults([]); setSearchError("");
  }
  function changeQuery(field: Field, value: string) {
    if (field === "origin") { setOriginQuery(value); setOrigin(null); }
    else { setDestinationQuery(value); setDestination(null); }
    setRoutes([]); setSyntheticRouteRecords([]); setRouteContextError(""); setRouteContextLoading(false); setPlaceResults([]); setSearchError(""); setStatus("");
  }

  return (
    <main id="main-content" className="route-workspace" data-theme="cream-teal">
      <WorkspaceNavigation />

      <aside className="route-panel">
        <header className="route-heading">
          <div className="section-kicker">JOURNEY PLANNER · {city.toUpperCase()}, PAKISTAN</div>
          <h1>Plan your journey</h1>
          <p>Find places, compare available directions, and preview your route.</p>
        </header>

        <form className="route-form" onSubmit={calculateRoutes}>
          <div className="journey-search-stack">
            <div className="journey-place-card">
              <label htmlFor="route-origin">FROM</label>
              <div className="journey-input-row">
                <span className="journey-marker journey-marker-start" aria-hidden="true" />
                <input
                  id="route-origin"
                  type="text"
                  value={originQuery}
                  placeholder="Enter starting place"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={event => changeQuery("origin", event.currentTarget.value)}
                />
                <button type="button" onClick={() => void searchPlace("origin")} disabled={searchingField !== null}>
                  {searchingField === "origin" ? "…" : "Find"}
                </button>
              </div>
            </div>
            <div className="journey-swap-row">
              <span>Journey locations</span>
              <button type="button" onClick={swapPlaces} disabled={!origin && !destination}>Swap places ↕</button>
            </div>
            <div className="journey-place-card">
              <label htmlFor="route-destination">TO</label>
              <div className="journey-input-row">
                <span className="journey-marker journey-marker-end" aria-hidden="true" />
                <input
                  id="route-destination"
                  type="text"
                  value={destinationQuery}
                  placeholder="Enter destination"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={event => changeQuery("destination", event.currentTarget.value)}
                />
                <button type="button" onClick={() => void searchPlace("destination")} disabled={searchingField !== null}>
                  {searchingField === "destination" ? "…" : "Find"}
                </button>
              </div>
            </div>
          </div>

          {placeResults.length > 0 && activeField && (
            <div className="route-place-results" role="listbox" aria-label="Place search results">
              {placeResults.map(result => (
                <button type="button" role="option" aria-selected="false" key={result.place_id + result.display_name} onClick={() => choosePlace(result)}>
                  <strong>{result.display_name.split(",")[0]}</strong>
                  <span>{result.display_name}</span>
                </button>
              ))}
              <small>Place names © OpenStreetMap contributors · Select a result to set the location.</small>
            </div>
          )}
          {searchError && <p className="route-status route-status-error" role="alert">{searchError}</p>}

          <div className="route-mode-row" aria-label="Travel mode">
            {modes.map(item => <button type="button" key={item.value} className={mode === item.value ? "selected" : ""} aria-pressed={mode === item.value} onClick={() => { setMode(item.value); setRoutes([]); setSyntheticRouteRecords([]); setRouteContextError(""); setRouteContextLoading(false); }}><strong>{item.label}</strong><small>{item.detail}</small></button>)}
          </div>
          <button className="route-submit" type="submit" disabled={loading || searchingField !== null}>
            {loading ? "Calculating directions…" : "Compare available routes"}
          </button>
        </form>

        {status && <p className="route-status" role="status">{status}</p>}

        <section className="route-results" aria-live="polite">
          <div className="route-results-heading"><h2>{routes.length ? "Available routes" : "Route options" } </h2>{routes.length > 0 && <span>{routes.length} options</span>}</div>
          {routes.length > 0 ? (
            <div className="route-cards">
              {routes.map((route, index) => <button type="button" key={index} className={selectedRoute === index ? "route-card selected" : "route-card"} aria-pressed={selectedRoute === index} onClick={() => setSelectedRoute(index)}>
                <span className="route-card-top"><strong>{index === 0 ? "Suggested route" : "Alternative " + index}</strong><span>{formatDuration(route.duration)}</span></span>
                <span className="route-card-meta">{formatDistance(route.distance)} · {modes.find(item => item.value === mode)?.label}</span>
                <span className="route-card-note">{selectedRoute === index ? "Selected · displayed on map" : "Select to preview"}</span>
              </button>)}
            </div>
          ) : <div className="route-empty"><span className="route-empty-icon">↗</span><strong>Start with two places</strong><p>Search for a starting point and destination, select each result, then compare directions.</p></div>}
        </section>

        {routes.length > 0 && <div className="route-action-row"><button type="button" className="route-save-button" onClick={() => void saveSelectedRoute()}>☆ Save route</button><button type="button" className="trip-start-button" onClick={startTrip}>Start trip →</button></div>}

        {routes.length > 0 && <section className="route-synthetic-context" aria-live="polite">
          <div className="route-synthetic-context-heading"><div><span>ILLUSTRATIVE SAMPLE CONTEXT</span><h2>Sample scenarios near this route</h2></div><strong>{routeContextLoading ? "Loading…" : selectedRouteHazards.length + " examples shown"}</strong></div>
          <p className="route-synthetic-disclaimer">Fictional development records within approximately 1.5 km of the selected route. These are not observed hazards, live closures, verified reports or evidence that this route is unsafe. They do not change route recommendations.</p>
          {routeContextError && <p className="route-status route-status-error" role="alert">Synthetic context unavailable: {routeContextError}</p>}
          {!routeContextLoading && !routeContextError && selectedRouteHazards.length === 0 && <p className="route-synthetic-empty">No generated examples fall within the selected route corridor.</p>}
          <div className="route-synthetic-list">{selectedRouteHazards.slice(0, 8).map(record => <article key={record.id}><span className={"route-synthetic-severity " + record.severity}>{record.severity} sample</span><strong>{record.title}</strong><small>{record.city_label} · {record.fictional_zone} · {record.distance_km.toFixed(1)} km from route</small></article>)}</div>
        </section>}
        <div className="route-safety-note">
          <strong>Route information and safety limits</strong>
          <p>Directions are based on available routing data. Synthetic scenarios are a separate illustrative overlay and do not represent real conditions, change route ranking or provide a safer-route guarantee.</p>
        </div>
        <footer className="route-footer"><span className="status-dot" /> OpenStreetMap place search and community routing <AccountStatus /></footer>
      </aside>

      <section className="route-map-workspace" aria-label="Route map">
        <RouteMap routes={routes} selectedRoute={selectedRoute} origin={origin} destination={destination} syntheticHazards={selectedRouteHazards} initialCenter={cityCenter} mapLabel={`Journey planner map centred on ${city}, Pakistan`} />
        <div className="route-map-topbar"><Link href="/" className="route-back-link">← Map workspace</Link><span>Pakistan · Directions preview</span></div>
        {routes.length === 0 && <div className="route-map-empty"><span>↗</span><strong>Your journey map</strong><p>Selected places and route geometry will appear here.</p></div>}
        {routes.length > 0 && <div className="route-map-legend"><span><i className="route-legend-selected" />Selected route</span><span><i className="route-legend-alt" />Alternative</span></div>}
      </section>
    </main>
  );
}
