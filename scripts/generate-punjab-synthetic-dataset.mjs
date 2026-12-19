import { mkdir, writeFile } from "node:fs/promises";

const cities = [["LHR","Lahore","Lahore",31.5204,74.3587],["FSD","Faisalabad","Faisalabad",31.4504,73.135],["RWP","Rawalpindi","Rawalpindi",33.5651,73.0169],["MUL","Multan","Multan",30.1575,71.5249],["GRW","Gujranwala","Gujranwala",32.1877,74.1945],["SKT","Sialkot","Sialkot",32.4945,74.5229],["BWP","Bahawalpur","Bahawalpur",29.3956,71.6836],["SGH","Sargodha","Sargodha",32.0836,72.6711],["SHK","Sheikhupura","Sheikhupura",31.7167,73.985],["RYK","Rahim Yar Khan","Rahim Yar Khan",28.4202,70.2952],["DKG","Dera Ghazi Khan","Dera Ghazi Khan",30.0561,70.6348],["GJT","Gujrat","Gujrat",32.5731,74.0789]];
const categories = ["theft","harassment","assault","robbery","road_safety","property_damage"];
const descriptions = {"theft":"Fictional theft report scenario used to demonstrate category filtering and private review workflows.","harassment":"Fictional harassment report scenario used to demonstrate sensitive-report handling and privacy workflows.","assault":"Fictional assault report scenario used to demonstrate severity labels and moderator review states.","robbery":"Fictional robbery report scenario used to demonstrate report categorization and moderation workflows.","road_safety":"Fictional road-safety hazard scenario used to demonstrate non-crime observation workflows.","property_damage":"Fictional property-damage scenario used to demonstrate report categorization and moderation workflows."};
const seed = 20261219;
let state = seed;
const random = (max) => { state = (state * 48271) % 2147483647; return state % max; };
const records = [];
for (const [code, city, district, latitude, longitude] of cities) {
  for (let index = 0; index < 12; index += 1) {
    const category = categories[Math.floor(index / 2)];
    const incidentDate = new Date(Date.UTC(2024, 11, 19) + random(731) * 86400000).toISOString().slice(0, 10);
    const locality = `DEMO-AREA-${String((index % 4) + 1).padStart(2, "0")}`;
    records.push({
      id: `SYN-PB-${code}-${String(index + 1).padStart(3, "0")}`, synthetic: true,
      evidence_tier: "synthetic_test", publication_status: "test_only", incident_date: incidentDate,
      date_precision: "synthetic_day", city_code: code,
      city_label: `${city} (synthetic demonstration context)`, district_label: `${district} (demo context)`,
      locality_label: locality, location_precision: "illustrative_city_context", category,
      scenario: `${descriptions[category]} City context: ${city}. This is generated test content, not a report about this city.`,
      source_reference: null, verification_status: "not_applicable_synthetic", confidence: null,
      generated_by: "scripts/generate-punjab-synthetic-dataset.mjs", generation_seed: seed,
      disclaimer: "SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT", dataset_version: "1.0.0",
      demo_map_point: {
        latitude: Number((latitude + ((random(121) - 60) / 1000)).toFixed(6)),
        longitude: Number((longitude + ((random(121) - 60) / 1000)).toFixed(6)),
        time_window: ["morning", "day", "evening", "night"][index % 4],
        disclaimer: "SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION"
      }
    });
  }
}
const dataset = { dataset_name: "SafePath Punjab Synthetic Demonstration Dataset", dataset_version: "1.0.0", synthetic: true, evidence_tier: "synthetic_test", generated_at: "2026-12-19", generation_seed: seed, record_count: records.length, geographic_scope: "12 Punjab city/district contexts; city labels are context only and map coordinates are generated illustrative points", intended_use: ["development", "quality_assurance", "presentation_with_visible_disclaimer"], prohibited_use: ["live_incident_feed", "real_world_crime_statistics", "safety_scoring", "crime_prediction_training_or_validation"], cities: cities.map(([city_code, city_label, district_label]) => ({ city_code, city_label, district_label })), records };
await mkdir("src/data", { recursive: true });
await writeFile("src/data/synthetic-punjab-fixture.json", JSON.stringify(dataset, null, 2) + "\\n");
console.log(`Generated ${records.length} synthetic Punjab records across ${cities.length} city contexts.`);
