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
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length < 2 || query.length > 160) {
    return NextResponse.json({ error: "Enter a place name between 2 and 160 characters." }, { status: 400 });
  }

  const key = query.toLocaleLowerCase("en");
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
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "5",
    countrycodes: "pk",
  });

  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SafePath/1.0 (https://safepath-2024csf056-7681.vercel.app/routes)",
        Referer: "https://safepath-2024csf056-7681.vercel.app/",
      },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      if (response.status === 429) return NextResponse.json({ error: "The place-search provider is rate limited. Please try again shortly." }, { status: 429, headers: { "Retry-After": response.headers.get("Retry-After") || "30" } });
      return NextResponse.json({ error: "Place search is temporarily unavailable." }, { status: 502 });
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) {
      return NextResponse.json({ error: "Place search returned an invalid response." }, { status: 502 });
    }

    const results = payload.filter((place): place is NominatimPlace =>
      typeof place === "object" &&
      place !== null &&
      typeof place.place_id === "number" &&
      typeof place.display_name === "string" &&
      typeof place.lat === "string" &&
      typeof place.lon === "string" &&
      Number.isFinite(Number(place.lat)) &&
      Number.isFinite(Number(place.lon)),
    ).slice(0, 5);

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
      { error: timedOut ? "Place search timed out. Please try again." : "Place search provider returned an invalid response." },
      { status: timedOut ? 504 : 502 },
    );
  }
}
