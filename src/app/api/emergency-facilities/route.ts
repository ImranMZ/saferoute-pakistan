import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const responseCache = new Map<string, { expiresAt: number; payload: { facilities: Array<Record<string, unknown>>; source: string; retrievedAt: string; radiusMeters: number } }>();

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

function classify(tags: Record<string, string>) {
  if (tags.amenity === "hospital" || tags.amenity === "clinic" || tags.healthcare === "hospital" || tags.healthcare === "clinic") return "hospital";
  if (tags.amenity === "police") return "police";
  if (tags.amenity === "pharmacy" || tags.healthcare === "pharmacy") return "pharmacy";
  if (tags.emergency === "ambulance_station" || tags.emergency === "rescue_station" || tags.amenity === "fire_station") return "rescue";
  return null;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lat = Number(params.get("lat"));
  const lon = Number(params.get("lon"));
  const requestedRadius = Number(params.get("radius") || 8000);
  const radius = Number.isFinite(requestedRadius) ? Math.min(15000, Math.max(1000, requestedRadius)) : 8000;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json({ error: "A valid latitude and longitude are required." }, { status: 400 });
  }

  const cacheKey = `${lat.toFixed(3)}:${lon.toFixed(3)}:${radius}`;
  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return NextResponse.json(cached.payload, { headers: { "Cache-Control": "private, max-age=120" } });

  const query = `[out:json][timeout:20];(node(around:${radius},${lat},${lon})[amenity~"^(hospital|clinic|police|pharmacy|fire_station)$"];way(around:${radius},${lat},${lon})[amenity~"^(hospital|clinic|police|pharmacy|fire_station)$"];relation(around:${radius},${lat},${lon})[amenity~"^(hospital|clinic|police|pharmacy|fire_station)$"];node(around:${radius},${lat},${lon})[healthcare~"^(hospital|clinic|pharmacy)$"];way(around:${radius},${lat},${lon})[healthcare~"^(hospital|clinic|pharmacy)$"];relation(around:${radius},${lat},${lon})[healthcare~"^(hospital|clinic|pharmacy)$"];node(around:${radius},${lat},${lon})[emergency~"^(ambulance_station|rescue_station)$"];way(around:${radius},${lat},${lon})[emergency~"^(ambulance_station|rescue_station)$"];relation(around:${radius},${lat},${lon})[emergency~"^(ambulance_station|rescue_station)$"];);out center tags;`;

  let lastError = "Emergency facility data is temporarily unavailable.";
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8", Accept: "application/json", "User-Agent": "SafePath/1.0 (nearby emergency facilities)" },
        body: new URLSearchParams({ data: query }).toString(),
        cache: "no-store",
        signal: AbortSignal.timeout(24000),
      });
      if (!response.ok) { lastError = "The OpenStreetMap facility service is busy. Please try again."; continue; }
      const payload = await response.json() as { elements?: OverpassElement[] };
      const facilities = (payload.elements ?? []).flatMap((element) => {
        const tags = element.tags ?? {};
        const category = classify(tags);
        const point = element.center ?? (typeof element.lat === "number" && typeof element.lon === "number" ? { lat: element.lat, lon: element.lon } : null);
        if (!category || !point) return [];
        const name = tags.name || tags["name:en"] || tags["name:ur"] || ({
          hospital: "Unnamed health facility",
          police: "Unnamed police facility",
          pharmacy: "Unnamed pharmacy",
          rescue: "Unnamed rescue facility",
        } as const)[category];
        const address = [tags["addr:street"], tags["addr:suburb"], tags["addr:city"]].filter(Boolean).join(", ");
        return [{
          id: `${element.type}-${element.id}`,
          name,
          category,
          latitude: point.lat,
          longitude: point.lon,
          address,
          phone: tags.phone || tags["contact:phone"] || null,
          website: tags.website || tags["contact:website"] || null,
          source: "OpenStreetMap",
        }];
      });
      const unique = Array.from(new Map(facilities.map((item) => [item.id, item])).values());
      const result = { facilities: unique, source: "OpenStreetMap contributors", retrievedAt: new Date().toISOString(), radiusMeters: radius };
      responseCache.set(cacheKey, { expiresAt: Date.now() + 120000, payload: result });
      if (responseCache.size > 100) {
        const now = Date.now();
        for (const [key, entry] of responseCache) if (entry.expiresAt <= now) responseCache.delete(key);
        while (responseCache.size > 100) responseCache.delete(responseCache.keys().next().value as string);
      }
      return NextResponse.json(result, { headers: { "Cache-Control": "private, max-age=120" } });
    } catch {
      lastError = "Could not reach the emergency facility data source. Please try again.";
    }
  }
  return NextResponse.json({ error: lastError }, { status: 503 });
}
