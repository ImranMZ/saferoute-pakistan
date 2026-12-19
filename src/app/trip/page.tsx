"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AccountStatus from "@/components/account-status";
import { clearActiveTrip, readActiveTrip, saveActiveTrip, type ActiveTrip } from "@/lib/trips/storage";

function distance(meters: number) {
  return meters >= 1000 ? (meters / 1000).toFixed(1) + " km" : Math.round(meters) + " m";
}
function duration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  return minutes < 60 ? minutes + " min" : Math.floor(minutes / 60) + " hr " + minutes % 60 + " min";
}

export default function TripPage() {
  const [trip, setTrip] = useState<ActiveTrip | null>(null);
  const [online, setOnline] = useState(true);
  const [offlineReady, setOfflineReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setTrip(readActiveTrip());
    setOnline(navigator.onLine);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/trip-sw.js").then(() => navigator.serviceWorker.ready).then(() => setOfflineReady(true)).catch(() => setOfflineReady(false));
    }
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  function finishTrip() {
    if (!trip) return;
    const next = { ...trip, status: "completed" as const, progressPercent: 100 };
    try {
      saveActiveTrip(next);
      setTrip(next);
      setMessage("Journey marked complete on this device.");
    } catch {
      setMessage("Browser storage is unavailable. The journey could not be marked complete.");
    }
  }

  function updateProgress(value: number) {
    if (!trip || trip.status !== "active") return;
    const progressPercent = Math.min(100, Math.max(0, value));
    const next = { ...trip, progressPercent };
    try {
      saveActiveTrip(next);
      setTrip(next);
    } catch {
      setMessage("Browser storage is unavailable. Progress could not be saved.");
    }
  }

  function clearTrip() {
    try {
      clearActiveTrip();
      setTrip(null);
      setMessage("Offline trip data cleared from this browser.");
    } catch {
      setMessage("Browser storage is unavailable. Trip data could not be cleared.");
    }
  }

  return (
    <main className="saved-workspace trip-workspace" data-theme="cream-teal">
      <aside className="nav-rail" aria-label="Main navigation">
        <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link>
        <div className="rail-divider" />
        <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link>
        <Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item active" aria-current="page" href="/trip" aria-label="Trip mode" title="Trip">◷</Link>
        <Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link>
        <Link className="rail-item" href="/saved" aria-label="Saved" title="Saved">☆</Link>
        <Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
        <div className="rail-spacer" />
        <Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </aside>
      <section className="saved-panel">
        <header className="saved-header">
          <div className="section-kicker">ACTIVE JOURNEY</div>
          <h1>Trip mode</h1>
          <p>Keep your selected route and journey details available on this device, including when the network drops.</p>
        </header>
        <div className={online ? "trip-connectivity online" : "trip-connectivity offline"} role="status">
          <span /> {online ? "Online · route refresh is available" : "Offline · using the route saved on this device"}
        </div>
        {message && <p className="saved-message" role="status">{message}</p>}
        {trip ? (
          <>
            <article className="trip-card">
              <div className="trip-card-top"><span>{trip.status === "active" ? "Journey in progress" : "Journey completed"}</span><strong>{trip.mode}</strong></div>
              <div className="trip-stops"><div><i /> <span><small>FROM</small><strong>{trip.origin.label}</strong></span></div><div><i /> <span><small>TO</small><strong>{trip.destination.label}</strong></span></div></div>
              <div className="trip-progress"><div><strong>Journey progress</strong><span>{trip.progressPercent ?? 0}% · self-reported</span></div><input aria-label="Journey progress, self-reported" type="range" min="0" max="100" step="5" value={trip.progressPercent ?? 0} disabled={trip.status !== "active"} onChange={(event) => updateProgress(Number(event.target.value))} /><p>Progress is updated manually. SafePath does not use background location tracking.</p></div>
              <div className="trip-metrics"><div><small>Distance</small><strong>{distance(trip.route.distance)}</strong></div><div><small>Estimated travel time</small><strong>{duration(trip.route.duration)}</strong></div><div><small>Route points stored</small><strong>{trip.route.geometry.coordinates.length.toLocaleString()}</strong></div></div>
              <p className="trip-disclaimer">This is a saved route overview, not live navigation. SafePath does not track your location, detect deviations, or automatically recalculate directions.</p>
              {trip.status === "active" && <button className="trip-primary" type="button" onClick={finishTrip}>Mark journey complete</button>}
              <Link className="trip-recalculate" href={`/routes?originLabel=${encodeURIComponent(trip.origin.label)}&originLng=${trip.origin.coordinates[0]}&originLat=${trip.origin.coordinates[1]}&destinationLabel=${encodeURIComponent(trip.destination.label)}&destinationLng=${trip.destination.coordinates[0]}&destinationLat=${trip.destination.coordinates[1]}&mode=${trip.mode}`}>Refresh directions / recalculate →</Link>
              <button className="trip-secondary" type="button" onClick={clearTrip}>Clear trip from this device</button>
            </article>
            <p className="trip-offline-note">{offlineReady ? "Offline app shell cached on this device. Your route details remain in local storage; live map tiles and fresh directions still require internet access." : "Route details are stored in this browser. Offline app-shell caching is not confirmed yet, so keep this page open while offline. Live map tiles and fresh directions require internet access."}</p>
          </>
        ) : (
          <div className="saved-empty"><strong>No active trip</strong><p>Choose and calculate a route first, then select “Start trip” to store it for this device.</p><Link href="/routes">Plan a route</Link></div>
        )}
        <footer className="saved-footer"><span className="status-dot" /> Trip data stays in this browser · <AccountStatus /></footer>
      </section>
    </main>
  );
}
