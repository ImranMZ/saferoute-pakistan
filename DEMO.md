# SafeRoute Pakistan — 5-Minute Professor Demo Script

**Total: 5:00** | **City: Multan** | **Seed: 42** | **Synthetic demo data — not real FIR data**

---

## Opening line (say this first)

> "This is SafeRoute Pakistan, a synthetic neighborhood-safety demo. All data is generated at Seed 42 — it is not real FIR or police data. Do not use it for real safety decisions."

---

## 0:00–0:30 — Open /multan + disclaimer

1. Open `https://<app>/multan` (or `http://localhost:3000/multan`).
2. Say: "Synthetic demo, Seed 42, not real FIR data."
3. Point out the Mapbox map with colored neighborhood polygons (green = Safer … red = High risk).

**If the map fails to load:** Say "Mapbox token or tiles are unreachable in this environment — the data table below still shows safety scores for every neighborhood." Move to the API step (4:30).

---

## 0:30–1:30 — Search "Gulgasht" + drawer + SafetyIndex + CategoryBars

1. Click the search bar, type `Gulgasht`, press Enter.
2. Click the result. The map flies to the neighborhood and the side drawer opens.
3. Explain the drawer:
   - **SafetyIndex** — 0–100 composite score driving the polygon color (bands: Safer ≥65, Moderate ≥50, Elevated ≥35, High <35).
   - **CategoryBars** — per-category incident shares (theft, assault, harassment, etc.) that sum to 100%.

**If search returns nothing:** Say "Search index may not be seeded in this build — click any polygon directly on the map to open its drawer instead."

---

## 1:30–2:30 — Toggle Schools on

1. Click the "Schools" toggle on the map.
2. Blue dots appear at school locations; hover/click a dot for the popup with school name + level.

**If no dots appear:** Say "School layer may be empty for this city in the seed — the schools table is populated per-city; try /islamabad."

---

## 2:30–3:30 — Emergency button

1. Click the Emergency button (top-right of layout).
2. Show the three one-tap links: `tel:15` (Rescue 15), `tel:1122` (Rescue 1122), `tel:16` (Edhi).

**If the button does nothing:** Say "tel: links require a physical device; on desktop they register as unsupported protocol — the numbers 15 / 1122 / 16 are still shown."

---

## 3:30–4:30 — Open /methodology

1. Navigate to `/methodology`.
2. Show:
   - Safety formula: weighted sum of category shares × per-category risk weights, normalized to 0–100.
   - Band thresholds: Safer ≥65 / Moderate ≥50 / Elevated ≥35 / High <35.
   - Limitations: synthetic data, Seed 42, no real incidents, no ground-truth validation, demo only.

**If the page 404s:** Say "Methodology page may not be built in this preview — the formula is SafetyIndex = clamp(Σ weight_c × share_c, 0, 100) with bands at 65/50/35."

---

## 4:30–5:00 — Open /api/neighborhoods?city=multan

1. Open `https://<app>/api/neighborhoods?city=multan`.
2. Show the JSON array: each neighborhood has `neighborhood_id`, `name`, `safety_index`, `centroid_lat`, `centroid_lng`, `category_shares`.
3. Copy the URL and say: "Share this link — anyone with the API endpoint gets the same deterministic Seed 42 data."

**If the API errors:** Say "Supabase API or RLS is blocking reads in this environment — the frontend skeleton still renders; data is seeded at build time via Seed 42."

---

## Closing line

> "That's SafeRoute Pakistan — synthetic data, Seed 42, Mapbox visualization, Supabase-backed API, and a documented safety methodology. Demo data only."
