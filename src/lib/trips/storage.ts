import type { RouteMode, RouteOption, RoutePlace } from "@/lib/routes/types";

export type ActiveTrip = {
  id: string;
  origin: RoutePlace;
  destination: RoutePlace;
  mode: RouteMode;
  route: RouteOption;
  startedAt: string;
  status: "active" | "completed";
  progressPercent?: number;
};

const KEY = "safepath.active-trip.v1";

export function saveActiveTrip(trip: ActiveTrip) {
  window.localStorage.setItem(KEY, JSON.stringify(trip));
}

export function readActiveTrip(): ActiveTrip | null {
  try {
    const value = window.localStorage.getItem(KEY);
    if (!value) return null;
    const trip = JSON.parse(value) as ActiveTrip;
    if (!trip || !trip.origin?.label || !trip.destination?.label || !Array.isArray(trip.route?.geometry?.coordinates) || trip.route.geometry.coordinates.length > 50000 || !Number.isFinite(trip.route.distance) || !Number.isFinite(trip.route.duration)) return null;
    return trip;
  } catch {
    return null;
  }
}

export function clearActiveTrip() {
  window.localStorage.removeItem(KEY);
}
