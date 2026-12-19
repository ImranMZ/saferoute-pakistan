import { NextResponse } from "next/server";
import type { RouteMode } from "@/lib/routes/types";
import { consumeDurableRateLimit, getClientIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

const profiles: Record<RouteMode, { service: string; profile: string }> = {
  driving: { service: "routed-car", profile: "driving" },
  walking: { service: "routed-foot", profile: "driving" },
  cycling: { service: "routed-bike", profile: "driving" },
};

const requestTimes = new Map<string, number[]>();

export async function POST(request: Request) {
  let body: { origin?: unknown; destination?: unknown; mode?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const isCoordinate = (value: unknown): value is [number, number] =>
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((part) => typeof part === "number" && Number.isFinite(part)) &&
    value[0] >= 60 && value[0] <= 78 &&
    value[1] >= 23 && value[1] <= 38;

  if (!isCoordinate(body.origin) || !isCoordinate(body.destination)) {
    return NextResponse.json({ error: "Choose valid start and destination locations in Pakistan." }, { status: 400 });
  }

  if (body.mode !== "driving" && body.mode !== "walking" && body.mode !== "cycling") {
    return NextResponse.json({ error: "Choose a supported travel mode." }, { status: 400 });
  }

  let distributedLimiterAvailable = false;
  try {
    const limit = await consumeDurableRateLimit("route-api", getClientIp(request), 8, 60);
    if (limit) {
      distributedLimiterAvailable = true;
      if (!limit.allowed) {
        return NextResponse.json(
          { error: "Too many route requests. Please wait before trying again." },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
        );
      }
    }
  } catch {
    return NextResponse.json({ error: "Route protection is temporarily unavailable." }, { status: 503 });
  }

  if (!distributedLimiterAvailable) {
    // Conservative per-instance fallback until the server-only service-role key is configured.
    const clientKey = getClientIp(request);
    const now = Date.now();
    const recent = (requestTimes.get(clientKey) ?? []).filter((time) => now - time < 60_000);
    if (recent.length >= 8) {
      return NextResponse.json(
        { error: "Too many route requests. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }
    recent.push(now);
    requestTimes.set(clientKey, recent);
    if (requestTimes.size > 2000) {
      for (const [key, times] of requestTimes) {
        if (!times.length || now - times[times.length - 1] > 60_000) requestTimes.delete(key);
      }
    }
  }

  const [fromLng, fromLat] = body.origin;
  const [toLng, toLat] = body.destination;
  const coordinates = `${fromLng},${fromLat};${toLng},${toLat}`;
  const provider = profiles[body.mode as RouteMode];
  const url = new URL(`https://routing.openstreetmap.de/${provider.service}/route/v1/${provider.profile}/${coordinates}`);
  url.search = new URLSearchParams({
    alternatives: "true",
    geometries: "geojson",
    overview: "full",
    steps: "false",
  }).toString();

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "User-Agent": "SafePath/1.0 (https://safepath-2024csf056-7681.vercel.app/routes)",
      },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      if (response.status === 429) return NextResponse.json({ error: "The routing provider is rate limited. Please try again shortly." }, { status: 429, headers: { "Retry-After": response.headers.get("Retry-After") || "30" } });
      return NextResponse.json({ error: "The free community routing service could not calculate this route. Please try again shortly." }, { status: 502 });
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("code" in data) || data.code !== "Ok") {
      return NextResponse.json({ error: "The routing provider returned an invalid response." }, { status: 502 });
    }

    const rawRoutes = "routes" in data && Array.isArray(data.routes) ? data.routes : [];
    const routes = rawRoutes.slice(0, 3).flatMap((route) => {
      if (!route || typeof route !== "object") return [];
      const item = route as {
        distance?: unknown;
        duration?: unknown;
        geometry?: { type?: unknown; coordinates?: unknown };
      };
      if (
        typeof item.distance !== "number" ||
        !Number.isFinite(item.distance) ||
        typeof item.duration !== "number" ||
        !Number.isFinite(item.duration) ||
        item.geometry?.type !== "LineString" ||
        !Array.isArray(item.geometry.coordinates) ||
        !item.geometry.coordinates.every((point) =>
          Array.isArray(point) &&
          point.length === 2 &&
          point.every((part) => typeof part === "number" && Number.isFinite(part)),
        )
      ) return [];
      return [{
        distance: item.distance,
        duration: item.duration,
        geometry: {
          type: "LineString" as const,
          coordinates: item.geometry.coordinates as [number, number][],
        },
      }];
    });

    if (routes.length === 0) {
      return NextResponse.json({ error: "The routing provider returned no valid route geometry." }, { status: 502 });
    }

    return NextResponse.json(
      { routes },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (cause) {
    const timedOut = cause instanceof Error && (cause.name === "TimeoutError" || cause.name === "AbortError");
    return NextResponse.json(
      { error: timedOut ? "The routing service timed out. Please try again." : "The routing provider returned an invalid response." },
      { status: timedOut ? 504 : 502 },
    );
  }
}
