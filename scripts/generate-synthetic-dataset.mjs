import { mkdir, writeFile } from "node:fs/promises";

const seed = 6202619;
let state = seed;
const random = (max) => {
  state = (state * 48271) % 2147483647;
  return state % max;
};

const categories = ["theft", "harassment", "assault", "robbery", "road_safety", "property_damage"];
const zones = ["DEMO-ZONE-A", "DEMO-ZONE-B", "DEMO-ZONE-C", "DEMO-ZONE-D", "DEMO-ZONE-E", "DEMO-ZONE-F"];
const descriptions = {
  theft: "Fictional theft scenario for testing category display and review flow.",
  harassment: "Fictional harassment scenario for testing sensitive-report handling.",
  assault: "Fictional assault scenario for testing severity labels and moderation.",
  robbery: "Fictional robbery scenario for testing incident filters.",
  road_safety: "Fictional road-safety scenario for testing non-crime hazard workflows.",
  property_damage: "Fictional property-damage scenario for testing category normalization.",
};

const records = Array.from({ length: 48 }, (_, index) => {
  const dayOffset = random(731);
  const date = new Date(Date.UTC(2024, 11, 19 + dayOffset)).toISOString().slice(0, 10);
  const category = categories[index < 12 ? 0 : index < 22 ? 1 : index < 30 ? 2 : index < 36 ? 3 : index < 42 ? 4 : 5];
  return {
    id: `SYN-LHR-${String(index + 1).padStart(4, "0")}`,
    synthetic: true,
    evidence_tier: "synthetic_test",
    publication_status: "test_only",
    incident_date: date,
    date_precision: "synthetic_day",
    city_label: "Lahore (test context only)",
    locality_label: zones[random(zones.length)],
    location_precision: "fictional_zone",
    coordinates: null,
    category,
    scenario: descriptions[category],
    source: null,
    verification_status: "not_applicable_synthetic",
    confidence: null,
    generated_by: "scripts/generate-synthetic-dataset.mjs",
    generation_seed: seed,
    disclaimer: "FICTIONAL TEST DATA — NOT A REAL INCIDENT",
  };
});

const output = {
  dataset_name: "SafePath Lahore Synthetic QA Fixture",
  dataset_version: "1.0.0",
  synthetic: true,
  evidence_tier: "synthetic_test",
  generated_at: "2026-12-19",
  generation_seed: seed,
  record_count: records.length,
  intended_use: ["development", "quality_assurance", "demo_with_visible_disclaimer"],
  prohibited_use: ["production_incident_feed", "real_world_crime_statistics", "safety_scoring", "crime_prediction_training_or_validation"],
  records,
};

await mkdir("src/data", { recursive: true });
await writeFile("src/data/synthetic-lahore-fixture.json", JSON.stringify(output, null, 2) + "\n");
console.log(`Generated ${records.length} clearly labelled synthetic records.`);
