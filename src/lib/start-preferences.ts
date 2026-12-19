export const CITY_CENTERS: Record<string, [number, number]> = {
  Faisalabad: [73.0791, 31.4504],
  Lahore: [74.3587, 31.5204],
  Islamabad: [73.0479, 33.6844],
  Rawalpindi: [73.0479, 33.5651],
  Karachi: [67.0011, 24.8607],
  Multan: [71.5249, 30.1575],
  Peshawar: [71.5249, 34.0151],
  Quetta: [67.0011, 30.1798],
};

export type StartPreferences = { role?: "user" | "official"; city?: string; destination?: "route" | "map" };

export function readStartPreferences(): StartPreferences {
  try {
    const raw = window.localStorage.getItem("safepath.start-preferences.v1");
    if (!raw) return {};
    const value = JSON.parse(raw) as StartPreferences;
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function getCityCenter(city?: string): [number, number] {
  return CITY_CENTERS[city ?? ""] ?? CITY_CENTERS.Faisalabad;
}
