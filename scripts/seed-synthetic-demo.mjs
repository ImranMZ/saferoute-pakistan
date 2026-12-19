import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY before seeding.");
  process.exit(1);
}

const fixturePath = resolve(process.cwd(), "src/data/synthetic-lahore-fixture.json");
const fixture = JSON.parse(await readFile(fixturePath, "utf8"));
if (fixture.synthetic !== true || fixture.evidence_tier !== "synthetic_test" || !Array.isArray(fixture.records)) {
  throw new Error("Refusing to seed: fixture metadata is not marked synthetic_test.");
}
const rows = fixture.records.map((record) => {
  if (
    record.synthetic !== true ||
    record.evidence_tier !== "synthetic_test" ||
    record.publication_status !== "test_only" ||
    record.coordinates !== null ||
    record.source !== null ||
    record.confidence !== null ||
    !record.locality_label.startsWith("DEMO-ZONE-") ||
    record.disclaimer !== "FICTIONAL TEST DATA — NOT A REAL INCIDENT"
  ) throw new Error(`Refusing unsafe fixture record: ${record.id}`);
  return {
    id: record.id,
    synthetic: true,
    evidence_tier: "synthetic_test",
    publication_status: "test_only",
    incident_date: record.incident_date,
    date_precision: record.date_precision,
    city_label: record.city_label,
    locality_label: record.locality_label,
    location_precision: record.location_precision,
    coordinates: null,
    category: record.category,
    scenario: record.scenario,
    source_reference: null,
    verification_status: "not_applicable_synthetic",
    confidence: null,
    generated_by: record.generated_by,
    generation_seed: record.generation_seed,
    disclaimer: record.disclaimer,
    dataset_version: fixture.dataset_version,
  };
});

const endpoint = new URL("/rest/v1/demo_scenarios?on_conflict=id", url);
const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
  },
  body: JSON.stringify(rows),
});
if (!response.ok) {
  const detail = await response.text();
  throw new Error(`Supabase seed failed (${response.status}): ${detail}`);
}
console.log(`Seeded ${rows.length} synthetic demo scenarios into public.demo_scenarios (version ${fixture.dataset_version}, seed ${fixture.generation_seed}).`);
console.log("These records remain read-only and separate from live community reports.");
