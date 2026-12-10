# SafeRoute Pakistan — Complete Synthetic Dataset v2 (100% Synthetic-First)
Seed: 42 | Generated: 2026-12-10 | Method: Synthetic-First

## IMPORTANT - Read to professor
This dataset is 100% SYNTHETIC. No Data Darbar, no PBS, no RSS, no real FIR data.
Architecture (Supabase schema, H3 grid, safety formula, API, map) is REAL.
Data is SIMULATED to test that architecture.
Never present incidents as real news. Every row says data_source=synthetic.

## Files
- districts_synthetic.csv (3) - archetype params + synthetic crime_totals 2019-2024
- neighborhoods_synthetic.csv (540) - 180 Islamabad, 200 Multan, 160 Muzaffargarh
- incidents_synthetic.csv (~500+) - generated FROM safety_index, so map + list agree
- schools_synthetic.csv (300) - 70% near high-pop cells
- generation_config.json - SEED + all params. Re-run = identical dataset.
- supabase_schema.sql - SRS 6.2 tables, data_source column added
- VALIDATION.json - checks

## Formulas
distance decay: pop exp(-d/4), road exp(-d/5), commercial exp(-d/3)
cell_weight = pop*0.4 + road*0.3 + commercial*0.2 + police*0.1
cell_crime = district_total * cell_weight / sum_weights_in_district
safety_index = 100 - min(100, normalised_per100k * category_weight_sum), clamp 5-95
category weights: Murder 5.0, Robbery 3.0, Assault 2.0, Theft 1.0, Other 0.5
Hotspots: 4 per city forced 30-45. Safe zones: 4 per city forced 70-85.
Incidents: prob = (100-safety)/100 * 0.85, category from cell breakdown, hour from time_profile.

## Viva defence
1. No official street-level data exists in Pakistan (SRS 7.1) - synthetic is the only honest v1.
2. Architecture is real, data is simulated - swap CSV, works with real data tomorrow.
3. Reproducible + transparent - seed + config published.

## How to load
Run supabase_schema.sql, import CSVs, query neighborhoods by city.
