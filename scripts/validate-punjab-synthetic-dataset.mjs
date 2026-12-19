import { readFile } from "node:fs/promises";
const dataset = JSON.parse(await readFile(new URL("../src/data/synthetic-punjab-fixture.json", import.meta.url), "utf8"));
const failures = [];
if (dataset.synthetic !== true || dataset.evidence_tier !== "synthetic_test") failures.push("Dataset must be marked synthetic_test.");
if (dataset.record_count !== 144 || dataset.records.length !== 144) failures.push("Expected 144 Punjab records.");
if (dataset.cities.length !== 12) failures.push("Expected 12 city contexts.");
const ids = new Set(); const cityCounts = {}; const categoryCounts = {};
for (const record of dataset.records) {
  if (ids.has(record.id)) failures.push("Duplicate record ID: " + record.id); ids.add(record.id);
  if (!record.id.startsWith("SYN-PB-") || record.synthetic !== true || record.evidence_tier !== "synthetic_test" || record.publication_status !== "test_only") failures.push("Unsafe record metadata: " + record.id);
  if (record.source_reference !== null || record.confidence !== null || record.verification_status !== "not_applicable_synthetic") failures.push("Synthetic record contains source/confidence claims: " + record.id);
  if (!/^DEMO-AREA-[0-9]{2}$/.test(record.locality_label) || record.location_precision !== "illustrative_city_context") failures.push("Invalid demo locality: " + record.id);
  if (record.disclaimer !== "SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT") failures.push("Missing record disclaimer: " + record.id);
  const point = record.demo_map_point;
  if (!point || point.disclaimer !== "SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION" || point.latitude < 27 || point.latitude > 34.5 || point.longitude < 69 || point.longitude > 76) failures.push("Invalid demo map point: " + record.id);
  cityCounts[record.city_code] = (cityCounts[record.city_code] || 0) + 1;
  categoryCounts[record.category] = (categoryCounts[record.category] || 0) + 1;
}
if (Object.values(cityCounts).some((count) => count !== 12)) failures.push("Each city must have exactly 12 records.");
if (Object.values(categoryCounts).some((count) => count !== 24)) failures.push("Each category must have exactly 24 records.");
if (failures.length) { console.error(failures.join("\\n")); process.exit(1); }
console.log("Punjab synthetic dataset validation passed: 144 records, 12 city contexts, 6 balanced categories, 144 separately labelled demo coordinates.");
