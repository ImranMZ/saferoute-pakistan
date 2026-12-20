"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import WorkspaceNavigation from "@/components/workspace-navigation";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { RouteMode, RoutePlace } from "@/lib/routes/types";
import "./ride-safety.css";

type PlaceResult = { place_id: number; display_name: string; lat: string; lon: string };
type TrustedContact = { id: string; name: string; phone: string; consent_confirmed: boolean };
type RideProvider = "Uber" | "inDrive" | "Careem" | "Taxi" | "Other";
type CheckInStatus = "none" | "pending" | "confirmed" | "unanswered";
type SafeRide = {
  id: string;
  provider: RideProvider;
  origin: RoutePlace;
  destination: RoutePlace;
  departureAt: string;
  arrivalAt: string;
  route: [number, number][];
  contact: TrustedContact;
  startedAt: string;
  lastPosition: [number, number] | null;
  deviationSamples: number;
  deviationAcknowledged?: boolean;
  checkInAt: string | null;
  checkInReason: "route_deviation" | "arrival_overdue" | null;
  checkInStatus: CheckInStatus;
  tracking: "active" | "unavailable";
};

const ACTIVE_KEY = "safepath.safe-arrival.v1";
const providers: RideProvider[] = ["Uber", "inDrive", "Careem", "Taxi", "Other"];
const issues = [
  ["unsafe_driving", "Unsafe driving"],
  ["harassment", "Harassment or inappropriate behaviour"],
  ["vehicle_mismatch", "Driver or vehicle mismatch"],
  ["suspicious_behaviour", "Suspicious behaviour"],
  ["route_concern", "Unexpected route or destination"],
  ["other", "Other concern"],
] as const;

function toLocalInput(date: Date) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}
function formatTime(value: string) {
  return new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}
function phoneDigits(value: string) {
  let digits = value.replace(/[^0-9]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "92" + digits.slice(1);
  return digits;
}
function whatsappUrl(phone: string, message: string) {
  return "https://wa.me/" + phoneDigits(phone) + "?text=" + encodeURIComponent(message);
}
function distanceToRouteKm(point: [number, number], line: [number, number][]) {
  if (!line.length) return Number.POSITIVE_INFINITY;
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[i];
    const lat0 = point[1] * Math.PI / 180;
    const sx = 111.32 * Math.cos(lat0);
    const sy = 110.57;
    const ax = (a[0] - point[0]) * sx;
    const ay = (a[1] - point[1]) * sy;
    const bx = (b[0] - point[0]) * sx;
    const by = (b[1] - point[1]) * sy;
    const dx = bx - ax;
    const dy = by - ay;
    const denom = dx * dx + dy * dy;
    const t = denom === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / denom));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}
function readStoredRide(): SafeRide | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as SafeRide;
    if (!value || value.checkInStatus === undefined || !Array.isArray(value.route) || !value.origin?.label || !value.destination?.label || !value.contact?.phone) return null;
    return value;
  } catch {
    return null;
  }
}
function persistRide(value: SafeRide | null) {
  try {
    if (value) window.localStorage.setItem(ACTIVE_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // The page reports storage failures where a user action depends on persistence.
  }
}

export default function RideSafetyPage() {
  const { enabled: syntheticMode } = useSyntheticData();
  const [tab, setTab] = useState<"arrival" | "report">("arrival");
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [contactsError, setContactsError] = useState("");
  const [provider, setProvider] = useState<RideProvider>("Uber");
  const [originQuery, setOriginQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [origin, setOrigin] = useState<RoutePlace | null>(null);
  const [destination, setDestination] = useState<RoutePlace | null>(null);
  const [activeSearch, setActiveSearch] = useState<"origin" | "destination" | null>(null);
  const [placeResults, setPlaceResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [departureAt, setDepartureAt] = useState(() => toLocalInput(new Date()));
  const [arrivalAt, setArrivalAt] = useState(() => toLocalInput(new Date(Date.now() + 45 * 60_000)));
  const [contactId, setContactId] = useState("");
  const [route, setRoute] = useState<[number, number][]>([]);
  const [routeBusy, setRouteBusy] = useState(false);
  const [ride, setRide] = useState<SafeRide | null>(null);
  const [status, setStatus] = useState("");
  const [reportProvider, setReportProvider] = useState<RideProvider>("Uber");
  const [reportIssue, setReportIssue] = useState<string>("unsafe_driving");
  const [reportDescription, setReportDescription] = useState("");
  const [incidentAt, setIncidentAt] = useState(() => toLocalInput(new Date()));
  const [incidentPlaceQuery, setIncidentPlaceQuery] = useState("");
  const [incidentPlace, setIncidentPlace] = useState<RoutePlace | null>(null);
  const [incidentResults, setIncidentResults] = useState<PlaceResult[]>([]);
  const [incidentSearching, setIncidentSearching] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportError, setReportError] = useState("");
  const watchId = useRef<number | null>(null);

  const selectedContact = useMemo(() => contacts.find(item => item.id === contactId) ?? null, [contacts, contactId]);

  const loadContacts = useCallback(async (id: string) => {
    try {
      const db = createSupabaseBrowserClient();
      const { data, error } = await db.from("trusted_contacts")
        .select("id,name,phone,consent_confirmed")
        .eq("user_id", id)
        .eq("consent_confirmed", true)
        .order("created_at", { ascending: true });
      if (error) throw error;
      const safe = (data ?? []).filter(item => item.consent_confirmed && item.name && item.phone) as TrustedContact[];
      setContacts(safe);
      setContactId(current => safe.some(item => item.id === current) ? current : (safe[0]?.id ?? ""));
      setContactsError("");
    } catch (cause) {
      setContactsError(cause instanceof Error ? cause.message : "Trusted contacts could not be loaded.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (syntheticMode) {
      const storedRide = readStoredRide();
      if (storedRide?.tracking === "active") persistRide({ ...storedRide, tracking: "unavailable" });
      setUserId(null);
      setContacts([]);
      setRide(null);
      setAuthLoading(false);
      return () => { active = false; };
    }
    try {
      void createSupabaseBrowserClient().auth.getUser().then(async ({ data, error }) => {
      if (!active) return;
      if (error) setStatus("Account details could not be loaded.");
      const id = data.user?.id ?? null;
      setUserId(id);
      if (id) await loadContacts(id);
      setRide(readStoredRide());
      setAuthLoading(false);
      }).catch(() => {
        if (active) {
          setUserId(null);
          setRide(readStoredRide());
          setAuthLoading(false);
        }
      });
    } catch {
      setUserId(null);
      setRide(readStoredRide());
      setAuthLoading(false);
    }
    return () => { active = false; };
  }, [loadContacts, syntheticMode]);

  async function searchPlace(field: "origin" | "destination") {
    const query = (field === "origin" ? originQuery : destinationQuery).trim();
    if (query.length < 2) { setStatus("Enter at least two characters to search for a place."); return; }
    setSearching(true);
    setActiveSearch(field);
    setPlaceResults([]);
    setStatus("");
    try {
      const response = await fetch("/api/places?q=" + encodeURIComponent(query), { cache: "no-store" });
      const payload = await response.json() as { results?: PlaceResult[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Place search is unavailable.");
      setPlaceResults(payload.results ?? []);
      if (!payload.results?.length) setStatus("No matching places were found in Pakistan.");
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Place search is unavailable.");
    } finally {
      setSearching(false);
    }
  }

  function choosePlace(field: "origin" | "destination", place: PlaceResult) {
    const value = { label: place.display_name, coordinates: [Number(place.lon), Number(place.lat)] as [number, number] };
    if (field === "origin") { setOrigin(value); setOriginQuery(place.display_name); }
    else { setDestination(value); setDestinationQuery(place.display_name); }
    setPlaceResults([]);
    setActiveSearch(null);
    setRoute([]);
    setStatus("");
  }

  async function calculateRideRoute() {
    if (!origin || !destination) { setStatus("Choose both pickup and destination locations."); return; }
    setRouteBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/routes", {
        method: "POST", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: origin.coordinates, destination: destination.coordinates, mode: "driving" satisfies RouteMode }),
      });
      const payload = await response.json() as { routes?: Array<{ geometry?: { coordinates?: [number, number][] } }>; error?: string };
      if (!response.ok || !payload.routes?.[0]?.geometry?.coordinates?.length) throw new Error(payload.error || "A planned route could not be calculated.");
      setRoute(payload.routes[0].geometry.coordinates);
      setStatus("Route prepared. SafePath will compare available location updates with this planned route.");
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Route calculation failed.");
    } finally {
      setRouteBusy(false);
    }
  }

  function updateRide(next: SafeRide | null) {
    persistRide(next);
    setRide(next);
  }

  function startSafeArrival() {
    if (syntheticMode) { setStatus("Live Safe Arrival tracking is paused in sample data mode. Turn off sample data mode to use device location and trusted contacts."); return; }
    if (!userId) { setStatus("Sign in to use Safe Arrival."); return; }
    if (!selectedContact) { setStatus("Add and select a trusted contact before starting."); return; }
    if (!origin || !destination || route.length < 2) { setStatus("Choose pickup and destination, then calculate the route."); return; }
    const departure = new Date(departureAt);
    const arrival = new Date(arrivalAt);
    if (!Number.isFinite(departure.getTime()) || !Number.isFinite(arrival.getTime()) || arrival <= departure) {
      setStatus("Expected arrival must be later than the departure time.");
      return;
    }
    if (departure.getTime() > Date.now() + 5 * 60_000) { setStatus("Start Safe Arrival when you are ready to depart. Future scheduled background monitoring is not supported in this browser version."); return; }
    if (arrival.getTime() < Date.now() - 60_000) { setStatus("Choose an expected arrival time in the future."); return; }
    if (!navigator.geolocation) { setStatus("Location services are not available in this browser."); return; }
    navigator.geolocation.getCurrentPosition(position => {
      const next: SafeRide = {
        id: crypto.randomUUID(), provider, origin, destination, departureAt: departure.toISOString(), arrivalAt: arrival.toISOString(),
        route, contact: selectedContact, startedAt: new Date().toISOString(),
        lastPosition: [position.coords.longitude, position.coords.latitude], deviationSamples: 0, deviationAcknowledged: false,
        checkInAt: null, checkInReason: null, checkInStatus: "none", tracking: "active",
      };
      updateRide(next);
      setStatus("Safe Arrival is active on this device. Keep this page open and location permission enabled for monitoring.");
    }, () => setStatus("Safe Arrival needs location permission. Allow location access and try again."), { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 });
  }

  useEffect(() => {
    if (!ride || ride.tracking !== "active" || !navigator.geolocation) return;
    const activeRideId = ride.id;
    const id = navigator.geolocation.watchPosition(position => {
      const point: [number, number] = [position.coords.longitude, position.coords.latitude];
      setRide(current => {
        if (!current || current.id !== activeRideId || current.tracking !== "active") return current;
        const offRoute = distanceToRouteKm(point, current.route) > 0.75;
        const samples = offRoute ? current.deviationSamples + 1 : 0;
        const acknowledged = offRoute ? Boolean(current.deviationAcknowledged) : false;
        const shouldCheckIn = samples >= 3 && !acknowledged && current.checkInStatus !== "pending" && current.checkInStatus !== "unanswered";
        const next: SafeRide = {
          ...current,
          lastPosition: point,
          deviationSamples: samples,
          deviationAcknowledged: acknowledged,
          checkInAt: shouldCheckIn ? new Date().toISOString() : current.checkInAt,
          checkInReason: shouldCheckIn ? "route_deviation" : current.checkInReason,
          checkInStatus: shouldCheckIn ? "pending" : current.checkInStatus,
        };
        persistRide(next);
        return next;
      });
    }, () => {
      setRide(current => {
        if (!current || current.id !== activeRideId) return current;
        const next = { ...current, tracking: "unavailable" as const };
        persistRide(next);
        return next;
      });
    }, { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 });
    watchId.current = id;
    return () => {
      navigator.geolocation.clearWatch(id);
      if (watchId.current === id) watchId.current = null;
    };
  }, [ride?.id, ride?.tracking]);

  useEffect(() => {
    if (!ride || ride.tracking !== "active" || ride.checkInStatus === "pending" || ride.checkInStatus === "unanswered") return;
    const activeRideId = ride.id;
    const interval = window.setInterval(() => {
      setRide(current => {
        if (!current || current.id !== activeRideId || current.checkInStatus === "pending" || current.checkInStatus === "unanswered") return current;
        const overdue = Date.now() > new Date(current.arrivalAt).getTime() + 10 * 60_000;
        if (!overdue || (current.checkInReason === "arrival_overdue" && current.checkInStatus === "confirmed")) return current;
        const next = { ...current, checkInAt: new Date().toISOString(), checkInReason: "arrival_overdue" as const, checkInStatus: "pending" as const };
        persistRide(next);
        return next;
      });
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [ride?.id, ride?.tracking, ride?.checkInStatus]);

  useEffect(() => {
    if (!ride || ride.checkInStatus !== "pending" || !ride.checkInAt) return;
    const activeRideId = ride.id;
    const checkInAt = ride.checkInAt;
    const timeout = window.setTimeout(() => {
      setRide(current => {
        if (!current || current.id !== activeRideId || current.checkInStatus !== "pending") return current;
        const next = { ...current, checkInStatus: "unanswered" as const };
        persistRide(next);
        return next;
      });
    }, Math.max(0, 90_000 - (Date.now() - new Date(checkInAt).getTime())));
    return () => window.clearTimeout(timeout);
  }, [ride?.id, ride?.checkInAt, ride?.checkInStatus]);

  function confirmSafe() {
    if (!ride) return;
    updateRide({ ...ride, checkInAt: null, checkInReason: ride.checkInReason, checkInStatus: "confirmed", deviationSamples: 0, deviationAcknowledged: ride.checkInReason === "route_deviation" ? true : Boolean(ride.deviationAcknowledged) });
    setStatus("Safety confirmed. Your journey monitoring remains active.");
  }
  async function routeChanged() {
    if (!ride || !ride.lastPosition) return;
    setStatus("Updating the planned route from your latest location…");
    try {
      const response = await fetch("/api/routes", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ origin: ride.lastPosition, destination: ride.destination.coordinates, mode: "driving" }) });
      const payload = await response.json() as { routes?: Array<{ geometry?: { coordinates?: [number, number][] } }>; error?: string };
      if (!response.ok || !payload.routes?.[0]?.geometry?.coordinates?.length) throw new Error(payload.error || "A revised route could not be calculated.");
      updateRide({ ...ride, origin: { label: "Updated from current location", coordinates: ride.lastPosition }, route: payload.routes[0].geometry.coordinates, checkInAt: null, checkInReason: null, checkInStatus: "none", deviationSamples: 0, deviationAcknowledged: false });
      setStatus("Route updated from your latest location. Monitoring continues.");
    } catch (cause) {
      updateRide({ ...ride, checkInAt: null, checkInReason: null, checkInStatus: "none", deviationSamples: 0, deviationAcknowledged: false, tracking: "unavailable" });
      setStatus((cause instanceof Error ? cause.message : "Route update failed.") + " Monitoring is paused to avoid repeated false deviation alerts. Resume after checking your route.");
    }
  }
  function resumeMonitoring() {
    if (!ride || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(position => {
      updateRide({ ...ride, tracking: "active", lastPosition: [position.coords.longitude, position.coords.latitude] });
      setStatus("Location monitoring resumed.");
    }, () => setStatus("Location permission is still unavailable. Check browser settings and try again."), { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 });
  }
  function finishRide() {
    if (!ride) return;
    updateRide(null);
    setStatus("Safe Arrival session ended on this device.");
  }

  const alertMessage = ride
    ? "SafePath journey alert: " + (ride.checkInReason === "arrival_overdue" ? "expected arrival time has passed" : "the journey moved significantly away from the planned route") +
      ". Passenger has not confirmed they are safe. Ride service: " + ride.provider +
      ". Pickup: " + ride.origin.label + ". Destination: " + ride.destination.label +
      ". Last available location: " + (ride.lastPosition ? "https://maps.google.com/?q=" + ride.lastPosition[1] + "," + ride.lastPosition[0] : "unavailable") +
      ". Please contact the passenger and check on them. This alert is not confirmation of an emergency."
    : "";

  async function searchIncidentPlace() {
    const query = incidentPlaceQuery.trim();
    if (query.length < 2) { setReportError("Enter at least two characters for the incident location."); return; }
    setIncidentSearching(true);
    setIncidentResults([]);
    setReportError("");
    try {
      const response = await fetch("/api/places?q=" + encodeURIComponent(query), { cache: "no-store" });
      const payload = await response.json() as { results?: PlaceResult[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Location search is unavailable.");
      setIncidentResults(payload.results ?? []);
      if (!payload.results?.length) setReportError("No matching locations were found.");
    } catch (cause) {
      setReportError(cause instanceof Error ? cause.message : "Location search is unavailable.");
    } finally {
      setIncidentSearching(false);
    }
  }

  function useCurrentIncidentLocation() {
    if (syntheticMode) { setReportError("Live location is not used in sample data mode. Turn off sample data mode to submit a real ride report."); return; }
    if (!navigator.geolocation) { setReportError("Location services are not available."); return; }
    navigator.geolocation.getCurrentPosition(position => {
      setIncidentPlace({ label: "Current location", coordinates: [position.coords.longitude, position.coords.latitude] });
      setIncidentPlaceQuery("Current location");
      setReportError("");
    }, () => setReportError("Location permission was not available. Search for the incident location instead."), { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 });
  }

  async function submitRideReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (syntheticMode) { setReportError("Real ride reports are paused in sample data mode. Turn it off to submit a real report."); return; }
    setReportError("");
    setReportMessage("");
    if (!userId) { setReportError("Sign in before submitting a ride report."); return; }
    if (!incidentPlace) { setReportError("Choose the incident location or use your current location."); return; }
    if (reportDescription.trim().length < 10 || reportDescription.trim().length > 1800) {
      setReportError("Please describe what happened in 10 to 1,800 characters.");
      return;
    }
    setReportBusy(true);
    try {
      const db = createSupabaseBrowserClient();
      const label = issues.find(item => item[0] === reportIssue)?.[1] ?? "Other concern";
      const description = [
        "RIDE SAFETY REPORT",
        "Ride service: " + reportProvider,
        "Issue: " + label,
        "Incident location: " + incidentPlace.label,
        "",
        reportDescription.trim(),
      ].join("\n");
      const { error } = await db.from("community_reports").insert({
        reporter_id: userId,
        category: "other",
        description,
        latitude: incidentPlace.coordinates[1],
        longitude: incidentPlace.coordinates[0],
        occurred_at: new Date(incidentAt).toISOString(),
      });
      if (error) throw error;
      setReportMessage("Your ride report has been submitted privately to the existing human moderation queue. It is not a verified finding or public driver rating.");
      setReportDescription("");
    } catch (cause) {
      setReportError(cause instanceof Error ? cause.message : "The ride report could not be submitted.");
    } finally {
      setReportBusy(false);
    }
  }

  return (
    <main id="main-content" className="ride-safety-workspace">
      <WorkspaceNavigation />
      <section className="ride-safety-panel">
        <header className="ride-safety-hero">
          <div>
            <span className="section-kicker">SAFEPATH · EVERYDAY JOURNEY PROTECTION</span>
            <h1>Ride Safety</h1>
            <p>Use SafePath alongside Uber, inDrive, Careem or any other ride. No ride-hailing account integration is required.</p>
          </div>
          <span className="ride-safety-shield" aria-hidden="true">✦</span>
        </header>

        {syntheticMode && <p className="ride-feedback" role="status">Sample data mode is on. Live ride tracking, trusted-contact access and real ride reports are paused. No device location is collected.</p>}

        <div className="ride-safety-tabs" role="tablist" aria-label="Ride safety actions">
          <button type="button" role="tab" aria-selected={tab === "arrival"} className={tab === "arrival" ? "active" : ""} onClick={() => setTab("arrival")}>Safe Arrival</button>
          <button type="button" role="tab" aria-selected={tab === "report"} className={tab === "report" ? "active" : ""} onClick={() => setTab("report")}>Report Ride</button>
        </div>

        {status && tab === "arrival" && <p className="ride-feedback" role="status">{status}</p>}
        {syntheticMode ? <div className="ride-auth-note"><strong>Live Ride Safety is paused</strong><p>Turn off sample data mode to access trusted contacts, start device-location tracking or submit a real ride report.</p></div> : authLoading ? <p className="ride-feedback" role="status">Loading your account and trusted contacts…</p> : !userId ? (
          <div className="ride-auth-note"><strong>Sign in to use Ride Safety</strong><p>Safe Arrival needs a trusted contact and Report Ride submits privately to your account.</p><Link href="/login">Sign in to SafePath →</Link></div>
        ) : tab === "arrival" ? (
          ride ? (
            <div className="ride-active-layout">
              <section className="ride-active-card">
                <div className="ride-active-top"><span className="ride-live-dot" /> SAFE ARRIVAL ACTIVE <span>{ride.provider}</span></div>
                <h2>{ride.origin.label.split(",")[0]} <span>→</span> {ride.destination.label.split(",")[0]}</h2>
                <div className="ride-active-meta"><div><small>EXPECTED ARRIVAL</small><strong>{formatTime(ride.arrivalAt)}</strong></div><div><small>TRUSTED CONTACT</small><strong>{ride.contact.name}</strong></div></div>
                <div className="ride-monitor-status">
                  <span className={ride.tracking === "active" ? "ride-status-icon good" : "ride-status-icon warning"}>{ride.tracking === "active" ? "●" : "!"}</span>
                  <div><strong>{ride.tracking === "active" ? "Location monitoring active" : "Location updates unavailable"}</strong><p>{ride.tracking === "active" ? "This browser is receiving foreground location updates. Keep this page open." : "SafePath cannot currently receive location updates. Check browser location permission and resume monitoring."}</p>{ride.tracking !== "active" && <button type="button" className="ride-secondary" onClick={resumeMonitoring}>Resume location monitoring</button>}</div>
                </div>
                {ride.checkInStatus === "pending" && <div className="ride-checkin warning"><strong>Are you safe?</strong><p>{ride.checkInReason === "arrival_overdue" ? "Your expected arrival time has passed." : "Your current location appears significantly away from the planned route."} Please confirm or tell SafePath the route has changed.</p><div><button type="button" className="ride-primary" onClick={confirmSafe}>I&apos;m safe</button><button type="button" className="ride-secondary" onClick={routeChanged}>Route changed</button><Link href="/sos" className="ride-danger">I need help</Link></div></div>}
                {ride.checkInStatus === "unanswered" && <div className="ride-checkin danger"><strong>Safety check unanswered</strong><p>SafePath has not received a confirmation. Notify your trusted contact now. The app cannot send a message automatically without a configured messaging service.</p><a className="ride-primary" href={whatsappUrl(ride.contact.phone, alertMessage)} target="_blank" rel="noreferrer">Open WhatsApp alert</a><a className="ride-secondary" href={"sms:" + ride.contact.phone + "?body=" + encodeURIComponent(alertMessage)}>Open SMS alert</a></div>}
                {ride.checkInStatus === "confirmed" && <p className="ride-confirmed">Safety check confirmed. Monitoring continues.</p>}
                <div className="ride-active-actions">
                  <a className="ride-secondary" href={whatsappUrl(ride.contact.phone, "I'm travelling with SafePath. Ride: " + ride.provider + ". Pickup: " + ride.origin.label + ". Destination: " + ride.destination.label + ". Expected arrival: " + formatTime(ride.arrivalAt) + ". I will confirm when I arrive.")} target="_blank" rel="noreferrer">Share journey details</a>
                  <button type="button" className="ride-primary" onClick={finishRide}>Confirm safe arrival & end</button>
                </div>
                <p className="ride-limit-note">Monitoring runs only while this page is open and the browser grants location access. Closing the browser, losing connectivity or suspending the device can stop updates. SafePath is not an emergency service.</p>
              </section>
              <aside className="ride-journey-summary">
                <span className="section-kicker">JOURNEY DETAILS</span>
                <div><small>PICKUP</small><strong>{ride.origin.label}</strong></div>
                <div><small>DESTINATION</small><strong>{ride.destination.label}</strong></div>
                <div><small>DEPARTURE</small><strong>{formatTime(ride.departureAt)}</strong></div>
                <div><small>LAST LOCATION</small><strong>{ride.lastPosition ? ride.lastPosition[1].toFixed(5) + ", " + ride.lastPosition[0].toFixed(5) : "Unavailable"}</strong></div>
                <Link href="/sos" className="ride-emergency-link">Emergency SOS →</Link>
              </aside>
            </div>
          ) : (
            <div className="ride-setup-grid">
              <section className="ride-setup-card">
                <div className="ride-step-heading"><span>01</span><div><h2>Set up your ride</h2><p>Enter the trip shown in your ride-hailing app.</p></div></div>
                <label className="ride-field">Ride service<select value={provider} onChange={event => setProvider(event.target.value as RideProvider)}>{providers.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
                <div className="ride-location-field">
                  <label className="ride-field">Pickup location</label>
                  <div className="ride-search-row"><input value={originQuery} onChange={event => { setOriginQuery(event.target.value); setOrigin(null); setRoute([]); }} placeholder="Search pickup place"/><button type="button" onClick={() => void searchPlace("origin")} disabled={searching}>{searching && activeSearch === "origin" ? "…" : "Find"}</button></div>
                  {origin && <p className="ride-selected-place">✓ {origin.label}</p>}
                </div>
                <div className="ride-location-field">
                  <label className="ride-field">Destination</label>
                  <div className="ride-search-row"><input value={destinationQuery} onChange={event => { setDestinationQuery(event.target.value); setDestination(null); setRoute([]); }} placeholder="Search destination"/><button type="button" onClick={() => void searchPlace("destination")} disabled={searching}>{searching && activeSearch === "destination" ? "…" : "Find"}</button></div>
                  {destination && <p className="ride-selected-place">✓ {destination.label}</p>}
                </div>
                {placeResults.length > 0 && activeSearch && <div className="ride-place-results" role="listbox" aria-label="Place search results">{placeResults.map(item => <button type="button" role="option" aria-selected="false" key={item.place_id + item.display_name} onClick={() => choosePlace(activeSearch, item)}>{item.display_name}</button>)}</div>}
                <button type="button" className="ride-secondary full" onClick={() => void calculateRideRoute()} disabled={routeBusy || !origin || !destination}>{routeBusy ? "Preparing route…" : route.length ? "Recalculate planned route" : "Calculate planned route"}</button>
                {route.length > 0 && <p className="ride-route-ready">✓ Planned route ready · {route.length.toLocaleString()} route points</p>}
              </section>
              <section className="ride-setup-card">
                <div className="ride-step-heading"><span>02</span><div><h2>Set journey times</h2><p>Allow time for traffic and normal delays.</p></div></div>
                <label className="ride-field">Departure / pickup time<input type="datetime-local" value={departureAt} onChange={event => setDepartureAt(event.target.value)} required/></label>
                <label className="ride-field">Expected arrival time<input type="datetime-local" value={arrivalAt} onChange={event => setArrivalAt(event.target.value)} required/></label>
                <div className="ride-step-heading second"><span>03</span><div><h2>Choose trusted contact</h2><p>Only a contact you have already added and consent-confirmed can be selected.</p></div></div>
                {contactsError && <p className="ride-error" role="alert">{contactsError}</p>}
                {contacts.length ? <label className="ride-field">Trusted contact<select value={contactId} onChange={event => setContactId(event.target.value)}>{contacts.map(item => <option key={item.id} value={item.id}>{item.name} · {item.phone}</option>)}</select></label> : <div className="ride-empty-contact"><strong>No trusted contact available</strong><p>Add a contact and confirm their consent before starting Safe Arrival.</p><Link href="/sos">Manage trusted contacts →</Link></div>}
                <button type="button" className="ride-primary full" onClick={startSafeArrival} disabled={!contacts.length || route.length < 2}>Start Safe Arrival</button>
                <p className="ride-privacy-note">Your route and selected contact stay in this browser session. Location monitoring requires browser permission.</p>
              </section>
            </div>
          )
        ) : (
          <section className="ride-report-card">
            <div className="ride-step-heading"><span>01</span><div><h2>Report a ride concern</h2><p>Reports go to SafePath&apos;s existing private human-moderation workflow.</p></div></div>
            <form onSubmit={submitRideReport}>
              <label className="ride-field">Ride service<select value={reportProvider} onChange={event => setReportProvider(event.target.value as RideProvider)}>{providers.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className="ride-field">What happened?<select value={reportIssue} onChange={event => setReportIssue(event.target.value)}>{issues.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="ride-field">Incident date and time<input type="datetime-local" value={incidentAt} onChange={event => setIncidentAt(event.target.value)} required/></label>
              <div className="ride-field"><span>Incident location</span><div className="ride-search-row"><input value={incidentPlaceQuery} onChange={event => { setIncidentPlaceQuery(event.target.value); setIncidentPlace(null); }} placeholder="Search the incident location"/><button type="button" onClick={() => void searchIncidentPlace()} disabled={incidentSearching}>{incidentSearching ? "…" : "Find"}</button></div><button type="button" className="ride-text-button" onClick={useCurrentIncidentLocation}>Use my current location</button>{incidentPlace && <p className="ride-selected-place">✓ {incidentPlace.label}</p>}{incidentResults.length > 0 && <div className="ride-place-results">{incidentResults.map(item => <button type="button" key={item.place_id + item.display_name} onClick={() => { setIncidentPlace({ label: item.display_name, coordinates: [Number(item.lon), Number(item.lat)] }); setIncidentPlaceQuery(item.display_name); setIncidentResults([]); }}>{item.display_name}</button>)}</div>}</div>
              <label className="ride-field">Describe what happened<textarea value={reportDescription} onChange={event => setReportDescription(event.target.value)} minLength={10} maxLength={1500} rows={5} placeholder="Describe what you personally experienced. Avoid public accusations or unnecessary personal details." required/></label>
              {reportError && <p className="ride-error" role="alert">{reportError}</p>}
              {reportMessage && <p className="ride-success" role="status">{reportMessage}</p>}
              <p className="ride-privacy-note">Reports are private and pending human review. They are not public driver ratings, verified findings or a driver blacklist.</p>
              <button type="submit" className="ride-primary" disabled={reportBusy}>{reportBusy ? "Submitting…" : "Submit private ride report"}</button>
            </form>
          </section>
        )}

        <footer className="ride-safety-footer">
          <span>Ride monitoring is a passenger safety aid, not an emergency response guarantee.</span>
          <Link href="/sos">Open Emergency SOS →</Link>
          <Link href="/report">General community report →</Link>
        </footer>
      </section>
    </main>
  );
}
