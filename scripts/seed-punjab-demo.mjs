import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY.");
const dataset = JSON.parse(await readFile(resolve(process.cwd(), "src/data/synthetic-punjab-fixture.json"), "utf8"));
if (dataset.synthetic !== true || dataset.evidence_tier !== "synthetic_test" || dataset.records.length !== 144) throw new Error("Refusing to seed an invalid Punjab synthetic fixture.");
const scenarios = dataset.records.map((record) => {
  if (record.synthetic !== true || record.evidence_tier !== "synthetic_test" || record.publication_status !== "test_only" || record.source_reference !== null || record.confidence !== null || record.verification_status !== "not_applicable_synthetic" || record.disclaimer !== "SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT" || !/^SYN-PB-[A-Z]{3}-[0-9]{3}$/.test(record.id) || !/^DEMO-AREA-[0-9]{2}$/.test(record.locality_label)) throw new Error("Unsafe record refused: " + record.id);
  const point = record.demo_map_point;
  if (!point || point.latitude < 27 || point.latitude > 34.5 || point.longitude < 69 || point.longitude > 76 || !["morning", "day", "evening", "night"].includes(point.time_window) || point.disclaimer !== "SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION") throw new Error("Unsafe map point refused: " + record.id);
  const { demo_map_point, ...row } = record;
  return row;
});
const points = dataset.records.map((record) => ({ scenario_id: record.id, latitude: record.demo_map_point.latitude, longitude: record.demo_map_point.longitude, demo_area: record.locality_label, time_window: record.demo_map_point.time_window, synthetic: true, disclaimer: record.demo_map_point.disclaimer }));
async function upsert(table, rows) {
  const response = await fetch(new URL("/rest/v1/" + table + "?on_conflict=" + (table === "punjab_demo_scenarios" ? "id" : "scenario_id"), url), { method: "POST", headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
  if (!response.ok) throw new Error(table + " seed failed (" + response.status + "): " + await response.text());
}
await upsert("punjab_demo_scenarios", scenarios);
await upsert("punjab_demo_map_points", points);
console.log("Seeded " + scenarios.length + " Punjab synthetic scenarios and " + points.length + " separate demonstration map points.");
