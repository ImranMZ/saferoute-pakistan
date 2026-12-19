"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import AccountStatus from "@/components/account-status";
import MapCanvas from "@/components/map-canvas";
import type { MapPoint } from "@/lib/mapbox/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSimulatedSavedItem } from "@/lib/synthetic/workspace";

type PlaceResult = { place_id: number; display_name: string; lat: string; lon: string };

export default function ExplorePage() {
  const { enabled: syntheticEnabled, records: syntheticRecords, dataLoading: syntheticLoading } = useSyntheticData();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [status, setStatus] = useState("");
  const [syntheticCategory, setSyntheticCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const lastSearchAt = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lat = Number(params.get("lat"));
    const lng = Number(params.get("lng"));
    if (params.has("lat") && params.has("lng") && Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setSelectedPoint({ coordinates: [lng, lat], label: "Saved place" });
    }
  }, []);

  const selectPoint = useCallback((point: MapPoint) => setSelectedPoint(point), []);
  const syntheticCategories = useMemo(() => Array.from(new Set(syntheticRecords.map((record) => record.category))).sort(), [syntheticRecords]);
  const visibleSyntheticRecords = useMemo(() => syntheticRecords.filter((record) => syntheticCategory === "all" || record.category === syntheticCategory).slice(0, 12), [syntheticRecords, syntheticCategory]);

  async function searchPlaces(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value.length < 2) {
      setStatus("Enter at least two characters to search.");
      setResults([]);
      return;
    }
    if (Date.now() - lastSearchAt.current < 1100) {
      setStatus("Please wait a moment before searching again.");
      return;
    }

    lastSearchAt.current = Date.now();
    setLoading(true);
    setStatus("");
    setResults([]);
    try {
      const response = await fetch("/api/places?q=" + encodeURIComponent(value), { cache: "force-cache" });
      const payload = (await response.json()) as { results?: PlaceResult[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Place search is unavailable.");
      const places = payload.results ?? [];
      setResults(places);
      setStatus(places.length ? `${places.length} matching places found in Pakistan.` : "No matching places found in Pakistan.");
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Place search is unavailable right now.");
    } finally {
      setLoading(false);
    }
  }

  async function saveSelectedPlace() {
    if (!selectedPoint) return;
    try {
      if (syntheticEnabled) {
        createSimulatedSavedItem({ item_type: "place", title: (selectedPoint.label || "Saved map location").slice(0, 160), payload: { coordinates: selectedPoint.coordinates } });
        setStatus("Place saved to your illustrative browser library."); return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Sign in to save places.");
      const { error } = await supabase.from("saved_items").insert({ user_id: user.id, item_type: "place", title: (selectedPoint.label || "Saved map location").slice(0, 160), payload: { coordinates: selectedPoint.coordinates } });
      if (error) throw error;
      setStatus("Place saved to your private library.");
    } catch (cause) { setStatus(cause instanceof Error ? cause.message : "Could not save this place."); }
  }

  function choosePlace(place: PlaceResult) {
    setSelectedPoint({
      coordinates: [Number(place.lon), Number(place.lat)],
      label: place.display_name,
    });
    setQuery(place.display_name);
    setStatus(syntheticEnabled ? "Location selected. Illustrative dataset active; no verified safety assessment is available." : "Location selected. No verified safety assessment is available for this place.");
  }

  return (
    <main id="main-content" className="explore-workspace" data-theme="cream-teal">
      <nav className="nav-rail" aria-label="Main navigation">
        <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link>
        <div className="rail-divider" />
        <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link>
        <Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item" href="/trip" aria-label="Trip mode" title="Trip">◷</Link>
        <Link className="rail-item active" aria-current="page" href="/explore" aria-label="Explore" title="Explore">◎</Link>
        <Link className="rail-item" href="/saved" aria-label="Saved places and routes" title="Saved">☆</Link>
        <Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
        <div className="rail-spacer" />
        <Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </nav>

      <aside className="explore-panel">
        <header className="explore-heading">
          <span className="section-kicker">EXPLORE · PAKISTAN</span>
          <h1>Explore places</h1>
          <p>Find a place, inspect its location, and understand what SafePath can currently verify.</p>
        </header>

        <form className="explore-search" onSubmit={searchPlaces}>
          <label htmlFor="explore-query">Place or address</label>
          <div>
            <input id="explore-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a neighbourhood or address" />
            <button type="submit" disabled={loading}>{loading ? "Searching…" : "Search"}</button>
          </div>
        </form>

        {status && <p className="explore-status" role="status">{status}</p>}

        <section className="explore-selected" aria-live="polite">
          <span className="section-kicker">SELECTED PLACE</span>
          {selectedPoint ? (
            <>
              <h2>{selectedPoint.label || "Selected map point"}</h2>
              <p className="explore-coordinates">{selectedPoint.coordinates[1].toFixed(5)}, {selectedPoint.coordinates[0].toFixed(5)}</p>
              <Link href={`/report?lat=${selectedPoint.coordinates[1]}&lng=${selectedPoint.coordinates[0]}`} className="explore-report-link">Report an observation here →</Link>
              <button type="button" className="explore-save-button" onClick={() => void saveSelectedPlace()}>☆ Save place</button>
            </>
          ) : (
            <>
              <h2>No place selected</h2>
              <p>Choose a search result or click the map to inspect a location.</p>
            </>
          )}
          <div className="explore-data-state"><span /> {syntheticEnabled ? `${syntheticLoading ? "Loading" : syntheticRecords.length} illustrative records available across Punjab` : "Verified area safety data is not connected"}</div>
        </section>

        <section className="explore-results" aria-live="polite">
          <div className="explore-section-heading"><h2>Search results</h2><span>{results.length ? results.length + " places" : "Pakistan"}</span></div>
          {results.length ? (
            <div className="explore-result-list">
              {results.map((place) => {
                const active = selectedPoint?.coordinates[0] === Number(place.lon) && selectedPoint.coordinates[1] === Number(place.lat);
                return (
                  <button type="button" key={place.place_id} className={active ? "explore-result active" : "explore-result"} onClick={() => choosePlace(place)}>
                    <span className="explore-result-pin">⌖</span>
                    <span>{place.display_name}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="explore-empty"><strong>Search for a place to begin</strong><p>Results come from OpenStreetMap place search. No neighbourhood rankings or safety scores are generated.</p></div>
          )}
        </section>

        <aside className="explore-integrity">
          <strong>{syntheticEnabled ? "Illustrative area information" : "About area information"}</strong>
          <p>{syntheticEnabled ? `${syntheticRecords.length} generated records are available for product walkthroughs. Their city context and map positions are illustrative, not verified incidents or local risk measurements.` : "SafePath does not yet have a validated city-level safety dataset. Missing reports or measurements must not be interpreted as low risk or as evidence that an area is safe."}</p>
          <dl className="explore-data-details"><div><dt>Coverage</dt><dd>{syntheticEnabled ? "Illustrative Punjab contexts" : "Not available"}</dd></div><div><dt>Confidence</dt><dd>Not assessed</dd></div><div><dt>Freshness</dt><dd>{syntheticEnabled ? "Generated sample dates" : "Not applicable"}</dd></div><div><dt>Methodology</dt><dd>{syntheticEnabled ? "Synthetic test dataset" : "Pending dataset validation"}</dd></div></dl>
        </aside>

        {syntheticEnabled && <section className="explore-results" aria-labelledby="illustrative-records-title"><div className="explore-section-heading"><h2 id="illustrative-records-title">Illustrative observations</h2><span>{visibleSyntheticRecords.length} shown</span></div><label htmlFor="synthetic-category-filter">Filter by category</label><select id="synthetic-category-filter" value={syntheticCategory} onChange={(event) => setSyntheticCategory(event.target.value)}><option value="all">All categories</option>{syntheticCategories.map((category) => <option key={category} value={category}>{category.replaceAll("_", " ")}</option>)}</select><div className="explore-result-list">{visibleSyntheticRecords.map((record) => <article className="explore-empty" key={record.id}><strong>{record.category.replaceAll("_", " ")}</strong><p>{record.scenario}</p><small>{record.city_label} · Generated example, not a verified incident</small></article>)}</div><p className="explore-integrity">These generated examples support product exploration only. They are not verified reports, live incidents, or neighbourhood risk measurements.</p></section>}
        <footer className="explore-footer"><span className="status-dot" /> OpenStreetMap search <AccountStatus /></footer>
      </aside>

      <section className="explore-map" aria-label="Explore map">
        <MapCanvas onLocationSelect={selectPoint} selectedPoint={selectedPoint} />
        <div className="explore-map-topbar">
          <Link href="/" className="explore-back">← Map workspace</Link>
          <span>Pakistan · Geographic basemap</span>
        </div>
        <div className="explore-map-note"><strong>Place discovery</strong><p>{syntheticEnabled ? "Illustrative report locations are displayed. They are not real incident locations." : "Map labels show geography only. No live safety overlay is available."}</p></div>
      </section>
    </main>
  );
}
