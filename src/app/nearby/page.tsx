"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import WorkspaceNavigation from "@/components/workspace-navigation";
import AccountStatus from "@/components/account-status";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import EmergencyFacilitiesMap, { type EmergencyFacility } from "@/components/emergency-facilities-map";

type Category = "all" | "hospital" | "police" | "pharmacy" | "rescue";
type FacilityWithDistance = EmergencyFacility & { distanceMeters: number };
const DEFAULT_CENTER: [number, number] = [73.0748, 31.4181];
const categoryLabels: Record<Category, string> = { all: "All", hospital: "Hospitals", police: "Police", pharmacy: "Pharmacies", rescue: "Rescue" };
const categoryIcons: Record<Exclude<Category, "all">, string> = { hospital: "+", police: "P", pharmacy: "Rx", rescue: "R" };

function distanceBetween(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = (value: number) => value * Math.PI / 180;
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function formatDistance(meters: number) { return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`; }

export default function NearbyFacilitiesPage() {
  const { enabled: syntheticMode } = useSyntheticData();
  const [center, setCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [facilities, setFacilities] = useState<FacilityWithDistance[]>([]);
  const [category, setCategory] = useState<Category>("all");
  const [showAll, setShowAll] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [retrievedAt, setRetrievedAt] = useState<string | null>(null);
  const [locationLabel, setLocationLabel] = useState("Faisalabad city centre");

  const loadFacilities = useCallback(async (point: [number, number]) => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/emergency-facilities?lat=${point[1]}&lon=${point[0]}&radius=8000`, { cache: "no-store" });
      const payload = await response.json() as { facilities?: EmergencyFacility[]; retrievedAt?: string; error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not load nearby facilities.");
      const sorted = (payload.facilities ?? []).map((facility) => ({ ...facility, distanceMeters: distanceBetween(point[1], point[0], facility.latitude, facility.longitude) })).sort((a, b) => a.distanceMeters - b.distanceMeters);
      setFacilities(sorted); setRetrievedAt(payload.retrievedAt ?? null);
      setSelectedId(sorted[0]?.id ?? null);
    } catch (cause) {
      setFacilities([]); setRetrievedAt(null); setError(cause instanceof Error ? cause.message : "Could not load nearby facilities.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadFacilities(center); }, [center, loadFacilities]);

  const filtered = useMemo(() => facilities.filter((facility) => category === "all" || facility.category === category), [facilities, category]);
  const visible = showAll ? filtered : filtered.slice(0, 3);
  const selected = facilities.find((facility) => facility.id === selectedId) ?? null;

  function useMyLocation() {
    if (!navigator.geolocation) { setError("Location is not supported by this browser."); return; }
    setLocating(true); setError("");
    navigator.geolocation.getCurrentPosition((position) => {
      const point: [number, number] = [position.coords.longitude, position.coords.latitude];
      setCenter(point); setLocationLabel("Your current location"); setShowAll(false); setLocating(false);
    }, () => { setError("Location permission was denied or location is unavailable. Showing Faisalabad instead."); setLocating(false); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  const selectFacility = useCallback((id: string) => setSelectedId(id), []);

  return <main id="main-content" className="nearby-workspace" data-theme="cream-teal">
    <WorkspaceNavigation />
    <section className="nearby-panel">
      <header className="nearby-header"><div><span className="section-kicker">LOCAL SERVICES · PAKISTAN</span><h1>Nearby emergency facilities</h1><p>Find nearby hospitals, police stations, pharmacies and rescue services. Distances are straight-line estimates.</p></div><AccountStatus /></header>
      <div className="nearby-location-row"><div><span>Searching around</span><strong>{locationLabel}</strong></div><button type="button" onClick={useMyLocation} disabled={locating}>{locating ? "Finding you…" : "Use my location"}</button></div>
      <div className="nearby-source-note"><strong>Directory information, not live availability.</strong> Listings are sourced from OpenStreetMap. Opening hours, staffing, services and operational status are not confirmed. {syntheticMode ? "Sample data mode does not replace these public facility listings." : ""}</div>
      <div className="nearby-category-filters" aria-label="Filter facilities by category">
        {(Object.keys(categoryLabels) as Category[]).map((key) => <button key={key} type="button" className={category === key ? "selected" : ""} onClick={() => { setCategory(key); setShowAll(false); }}>{categoryLabels[key]}</button>)}
      </div>
      <div className="nearby-results-heading"><div><h2>{showAll ? "All nearby facilities" : "Nearest 3 facilities"}</h2><span>{filtered.length} listed within 8 km</span></div>{filtered.length > 3 && <button type="button" onClick={() => setShowAll((value) => !value)}>{showAll ? "Show nearest 3" : "View All"}</button>}</div>
      {loading ? <p className="nearby-state" role="status">Finding nearby facilities…</p> : error && facilities.length === 0 ? <div className="nearby-error" role="alert"><p>{error}</p><button type="button" onClick={() => void loadFacilities(center)}>Try again</button></div> : filtered.length === 0 ? <p className="nearby-state">No matching facilities were found in this search radius. Try another category or use your current location.</p> : (
        <div className="nearby-list">{visible.map((facility) => <article key={facility.id} className={selectedId === facility.id ? "nearby-facility selected" : "nearby-facility"}>
          <button type="button" className="nearby-facility-select" onClick={() => setSelectedId(facility.id)} aria-label={`Show ${facility.name} on map`}><span className={`nearby-facility-icon ${facility.category}`} aria-hidden="true">{categoryIcons[facility.category]}</span></button>
          <div className="nearby-facility-copy"><strong>{facility.name}</strong><span>{categoryLabels[facility.category]} · {formatDistance(facility.distanceMeters)}</span>{facility.address && <small>{facility.address}</small>}</div>
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>Directions</a>
        </article>)}</div>
      )}
      {error && facilities.length > 0 && <p className="nearby-inline-error" role="status">{error}</p>}
      <footer className="nearby-footer"><span>© OpenStreetMap contributors</span><span>{retrievedAt ? `Retrieved ${new Date(retrievedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Not yet refreshed"}</span></footer>
    </section>
    <section className="nearby-map-panel"><div className="nearby-map-heading"><strong>{selected ? selected.name : "Facility map"}</strong><span>{selected ? formatDistance(selected.distanceMeters) + " away" : "Select a facility to inspect"}</span></div><EmergencyFacilitiesMap center={center} facilities={filtered} selectedId={selectedId} onSelect={selectFacility} /></section>
  </main>;
}
