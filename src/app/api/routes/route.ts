import { NextResponse } from "next/server";
import type { RouteMode } from "@/lib/routes/types";

const profiles: Record<RouteMode, string> = {
  driving: "driving",
  walking: "walking",
  cycling: "cycling",
};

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
    value[0] >= -180 && value[0] <= 180 &&
    value[1] >= -90 && value[1] <= 90;

  if (!isCoordinate(body.origin) || !isCoordinate(body.destination)) {
    return NextResponse.json({ error: "Choose valid start and destination locations." }, { status: 400 });
  }

  if (body.mode !== "driving" && body.mode !== "walking" && body.mode !== "cycling") {
    return NextResponse.json({ error: "Choose a supported travel mode." }, { status: 400 });
  }

  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "Route directions are not configured yet." }, { status: 503 });
  }

  const [fromLng, fromLat] = body.origin;
  const [toLng, toLat] = body.destination;
  const coordinates = `${fromLng},${fromLat};${toLng},${toLat}`;
  const url = new URL(`https://api.mapbox.com/directions/v5/mapbox/${profiles[body.mode as RouteMode]}/${coordinates}`);
  url.search = new URLSearchParams({
    alternatives: "true",
    geometries: "geojson",
    overview: "full",
    steps: "false",
    access_token: token,
  }).toString();

  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12000) });
    const data = await response.json();

    if (!response.ok || data.code !== "Ok") {
      return NextResponse.json(
        { error: data.message || "The directions service could not calculate this route." },
        { status: response.status === 401 || response.status === 403 ? 503 : 502 },
      );
    }

    const routes = Array.isArray(data.routes)
      ? data.routes.slice(0, 3).map((route: {
          distance: number;
          duration: number;
          geometry: { type: "LineString"; coordinates: [number, number][] };
        }) => ({
          distance: route.distance,
          duration: route.duration,
          geometry: route.geometry,
        }))
      : [];

    return NextResponse.json({ routes });
  } catch {
    return NextResponse.json({ error: "The directions service timed out. Please try again." }, { status: 504 });
  }
}
