import { readFile } from "node:fs/promises";

const path = new URL("../src/data/synthetic-lahore-fixture.json", import.meta.url);
const dataset = JSON.parse(await readFile(path, "utf8"));
const expectedCounts = { theft: 12, harassment: 10, assault: 8, robbery: 6, road_safety: 6, property_damage: 6 };
const failures = [];

if (dataset.synthetic !== true) failures.push("Dataset-level synthetic flag must be true.");
if (dataset.evidence_tier !== "synthetic_test") failures.push("Dataset evidence tier must be synthetic_test.");
if (dataset.record_count !== 48 || dataset.records.length !== 48) failures.push("Expected exactly 48 fixture records.");

const ids = new Set();
const actualCounts = {};
for (const record of dataset.records) {
  if (ids.has(record.id)) failures.push(`Duplicate ID: ${record.id}`);
  ids.add(record.id);
  if (record.synthetic !== true) failures.push(`Record ${record.id} is not marked synthetic.`);
  if (record.evidence_tier !== "synthetic_test") failures.push(`Record ${record.id} has wrong evidence tier.`);
  if (record.publication_status !== "test_only") failures.push(`Record ${record.id} is not test_only.`);
  if (record.coordinates !== null) failures.push(`Record ${record.id} must not have coordinates.`);
  if (record.source !== null) failures.push(`Record ${record.id} must not claim a source.`);
  if (!/^DEMO-ZONE-[A-F]$/.test(record.locality_label)) failures.push(`Record ${record.id} has a non-fictional locality label.`);
  if (record.city_label !== "Lahore (test context only)") failures.push(`Record ${record.id} has unexpected city context.`);
  if (record.verification_status !== "not_applicable_synthetic") failures.push(`Record ${record.id} has invalid verification status.`);
  if (!record.disclaimer?.includes("NOT A REAL INCIDENT")) failures.push(`Record ${record.id} is missing its disclaimer.`);
  if (typeof record.incident_date !== "string" || record.incident_date.length !== 10 || record.incident_date[4] !== "-" || record.incident_date[7] !== "-" || record.incident_date < "2024-12-19" || record.incident_date > "2026-12-19") failures.push(`Record ${record.id} falls outside the pilot window.`);
  actualCounts[record.category] = (actualCounts[record.category] ?? 0) + 1;
}
for (const [category, count] of Object.entries(expectedCounts)) {
  if (actualCounts[category] !== count) failures.push(`Expected ${count} ${category} records; found ${actualCounts[category] ?? 0}.`);
}
if (Object.keys(actualCounts).length !== Object.keys(expectedCounts).length) failures.push("Unexpected category present.");

const demoMapPoints = dataset.records.map((record, index) => ({
  id: record.id,
  latitude: Number((31.44 + (((index * 73 + 19) % 150) / 1000)).toFixed(6)),
  longitude: Number((74.28 + (((index * 97 + 31) % 170) / 1000)).toFixed(6)),
  zone: record.locality_label,
  timeWindow: ["morning", "day", "evening", "night"][index % 4],
}));
const mapPointIds = new Set();
const mapWindows = {};
for (const point of demoMapPoints) {
  if (mapPointIds.has(point.id)) failures.push(`Duplicate synthetic map point: ${point.id}`);
  mapPointIds.add(point.id);
  if (point.latitude < 31.44 || point.latitude > 31.589) failures.push(`Map point ${point.id} is outside the generated demo latitude bounds.`);
  if (point.longitude < 74.28 || point.longitude > 74.449) failures.push(`Map point ${point.id} is outside the generated demo longitude bounds.`);
  if (!/^DEMO-ZONE-[A-F]$/.test(point.zone)) failures.push(`Map point ${point.id} is not assigned to a fictional demo zone.`);
  mapWindows[point.timeWindow] = (mapWindows[point.timeWindow] ?? 0) + 1;
}
if (demoMapPoints.length !== 48) failures.push("Expected 48 synthetic demo map points.");
if (Object.keys(mapWindows).length !== 4 || Object.values(mapWindows).some((count) => count !== 12)) failures.push("Expected 12 synthetic map points in each of four time windows.");

if (failures.length) {
  console.error("Synthetic fixture validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("Synthetic fixture validation passed: 48 fictional records and 48 deterministic demo-map points; no real incident coordinates or sources.");
