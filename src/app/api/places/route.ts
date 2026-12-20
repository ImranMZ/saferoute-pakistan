import { NextResponse } from "next/server";
import { consumeDurableRateLimit, getClientIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

type NominatimPlace = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

const cache = new Map<string, { expiresAt: number; results: NominatimPlace[] }>();
let lastRequestAt = 0;

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const query = searchParams.get("q")?.trim();
  const kind = searchParams.get("kind") ?? "all";
  const placeKinds: Record<string, string> = {
    police: "police station",
    university: "university",
    hospital: "hospital",
    fire_station: "fire station",
    clinic: "clinic",
    pharmacy: "pharmacy",
    school: "school",
    bus_station: "bus station",
  };
  if (!query || query.length < 2 || query.length > 160) {
    return NextResponse.json({ error: "Enter a city, neighbourhood or place name between 2 and 160 characters." }, { status: 400 });
  }
  if (kind !== "all" && !Object.hasOwn(placeKinds, kind)) {
    return NextResponse.json({ error: "Choose a supported place category." }, { status: 400 });
  }
  const searchQuery = kind === "all" ? query : `${placeKinds[kind]} ${query}`;
  const key = `${kind}:${query.toLocaleLowerCase("en")}`;
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ results: cached.results }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  }

  // Use an atomic database-backed limit across all serverless instances when the
  // server-only service-role key is configured. Otherwise retain the conservative
  // per-instance fallback rather than making place search unavailable.
  let distributedLimiterAvailable = false;
  try {
    const ipLimit = await consumeDurableRateLimit("places-ip", getClientIp(request), 30, 60);
    if (ipLimit) {
      distributedLimiterAvailable = true;
      if (!ipLimit.allowed) {
        return NextResponse.json(
          { error: "Too many place searches. Please wait before trying again." },
          { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } },
        );
      }
    }

    const providerLimit = await consumeDurableRateLimit("nominatim-global", "all-instances", 1, 1);
    if (providerLimit) {
      distributedLimiterAvailable = true;
      if (!providerLimit.allowed) {
        return NextResponse.json(
          { error: "Place search is busy. Please try again shortly." },
          { status: 429, headers: { "Retry-After": String(providerLimit.retryAfterSeconds) } },
        );
      }
    }
  } catch {
    return NextResponse.json({ error: "Place search protection is temporarily unavailable." }, { status: 503 });
  }

  if (!distributedLimiterAvailable) {
    // Nominatim remains a low-volume search provider, not an autocomplete or bulk-geocoding service.
    const wait = Math.max(0, 1100 - (Date.now() - lastRequestAt));
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastRequestAt = Date.now();
  }

  const params = new URLSearchParams({
    q: searchQuery,
    format: "jsonv2",
    addressdetails: "1",
    limit: "10",
    countrycodes: "pk",
  });

  try {
    let results: NominatimPlace[] = [];
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: {
          Accept: "application/json",
          "User-Agent": "SafePath/1.0 (https://safepath-2024csf056-7681.vercel.app/routes)",
          Referer: "https://safepath-2024csf056-7681.vercel.app/",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });
      if (response.ok) {
        const payload: unknown = await response.json();
        if (Array.isArray(payload)) {
          results = payload.filter((place): place is NominatimPlace =>
            typeof place === "object" &&
            place !== null &&
            typeof place.place_id === "number" &&
            typeof place.display_name === "string" &&
            typeof place.lat === "string" &&
            typeof place.lon === "string" &&
            Number.isFinite(Number(place.lat)) &&
            Number.isFinite(Number(place.lon)),
          ).slice(0, 5);
        }
      }
    } catch {
      // Try the independent public geocoder below when Nominatim is unavailable.
    }

    // Photon is a secondary OpenStreetMap-based geocoder. Filter its results to
    // Pakistan so a common place name cannot silently select another country.
    if (results.length === 0) {
      const photonParams = new URLSearchParams({ q: searchQuery, limit: "12", lang: "en" });
      const photonResponse = await fetch(`https://photon.komoot.io/api/?${photonParams}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });
      if (photonResponse.ok) {
        const photonPayload: unknown = await photonResponse.json();
        const features = photonPayload && typeof photonPayload === "object" && "features" in photonPayload && Array.isArray(photonPayload.features)
          ? photonPayload.features
          : [];
        results = features.flatMap((feature, index): NominatimPlace[] => {
          if (!feature || typeof feature !== "object" || !("properties" in feature) || !("geometry" in feature)) return [];
          const properties = feature.properties;
          const geometry = feature.geometry;
          if (!properties || typeof properties !== "object" || !geometry || typeof geometry !== "object") return [];
          const country = "country" in properties && typeof properties.country === "string" ? properties.country : "";
          const coordinates = "coordinates" in geometry && Array.isArray(geometry.coordinates) ? geometry.coordinates : [];
          const lon = coordinates[0];
          const lat = coordinates[1];
          if (country.toLocaleLowerCase("en") !== "pakistan" || typeof lon !== "number" || typeof lat !== "number" || !Number.isFinite(lon) || !Number.isFinite(lat)) return [];
          const name = "name" in properties && typeof properties.name === "string" ? properties.name : "";
          const details = ["street", "district", "city", "state", "country"].flatMap((key) => key in properties && typeof properties[key] === "string" ? [properties[key] as string] : []);
          const displayName = [name, ...details].filter((part, partIndex, all) => part && all.indexOf(part) === partIndex).join(", ");
          return displayName ? [{ place_id: "osm_id" in properties && typeof properties.osm_id === "number" ? properties.osm_id : index + 1, display_name: displayName, lat: String(lat), lon: String(lon) }] : [];
        }).slice(0, 10);
      }
    }

    cache.set(key, { expiresAt: Date.now() + 86400000, results });
    if (cache.size > 500) {
      const now = Date.now();
      for (const [cacheKey, entry] of cache) {
        if (entry.expiresAt <= now) cache.delete(cacheKey);
      }
      while (cache.size > 500) cache.delete(cache.keys().next().value as string);
    }

    return NextResponse.json(
      { results },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
    );
  } catch (cause) {
    const timedOut = cause instanceof Error && (cause.name === "TimeoutError" || cause.name === "AbortError");
    return NextResponse.json(
      { error: timedOut ? "Place search timed out. Please try again." : "Place search providers are temporarily unavailable." },
      { status: timedOut ? 504 : 502 },
    );
  }
}
