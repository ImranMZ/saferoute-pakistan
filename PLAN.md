# SafeRoute Pakistan — PWA Prototype Plan (Improved)

## Goal
Build a working **Web + PWA** safety app for **Muzaffargarh, Multan, Islamabad** using **hybrid synthetic + scraped data** to demonstrate value to authorities → secure official data access.

---

## Scope (v1)

| City | Data Strategy | Why |
|------|---------------|-----|
| **Islamabad** | Official district data (PBS) + synthetic neighborhoods + scraped news incidents | Best official coverage, Safe City cameras, federal attention |
| **Multan** | Official district data + synthetic neighborhoods + scraped | PSCA Phase 2 cameras, growing city |
| **Muzaffargarh** | Official district data + synthetic neighborhoods (no scraped — low news coverage) | Underserved, shows app works beyond major metros |

**Out of scope v1**: Real-time 15 dispatch, live cameras, Apple Watch, native mobile, routing (static safety view only).

---

## Design Direction (Claude-Design System)

### Chosen Direction: **Swiss Editorial + Dieter Rams Industrial Blend**
> **Rationale**: Safety app needs **authority, precision, trust** (Swiss Editorial) + **functional, honest, unobtrusive** (Dieter Rams). No decorative gradients, no emoji, no slop. Data-first, calm interface.

### Design System Declaration
```css
/* ============================================================
   SAFEROUTE PAKISTAN — DESIGN SYSTEM
   Style: Swiss Editorial × Dieter Rams Industrial
   ============================================================ */

/* Type Scale (Söhne / system-ui fallback) */
--type-display: 48px / 1.1;      /* Hero, safety index */
--type-h1: 32px / 1.2;           /* Page titles */
--type-h2: 24px / 1.3;           /* Section headers */
--type-h3: 20px / 1.35;          /* Card titles */
--type-body: 16px / 1.6;         /* Body text */
--type-small: 14px / 1.5;        /* Metadata, labels */
--type-mono: 14px / 1.6;         /* Coordinates, IDs */
--type-caption: 12px / 1.4;      /* Source badges, timestamps */

/* Weight */
--weight-regular: 400;
--weight-medium: 500;
--weight-bold: 700;

/* Color Palette (oklch for harmony) */
--bg-base: oklch(0.98 0.005 85);        /* Warm off-white (#faf9f6) */
--bg-surface: oklch(1 0 0);              /* Pure white */
--bg-elevated: oklch(0.96 0.008 85);     /* Subtle warm grey */
--fg-primary: oklch(0.15 0.01 280);      /* Near-black charcoal */
--fg-secondary: oklch(0.45 0.01 280);    /* Medium grey */
--fg-muted: oklch(0.65 0.01 280);        /* Light grey */

--accent-safety: oklch(0.55 0.18 145);   /* Safety green (trust) */
--accent-warning: oklch(0.65 0.18 75);   /* Amber (caution) */
--accent-danger: oklch(0.52 0.22 25);    /* Red (danger) */
--accent-info: oklch(0.55 0.15 240);     /* Blue (info) */

--border-subtle: oklch(0.88 0.01 85);
--border-focus: oklch(0.55 0.18 145);

/* Semantic Safety Colors (calibrated to SafeRoute) */
--score-excellent: oklch(0.55 0.18 145);  /* 80-100 */
--score-good: oklch(0.65 0.18 75);        /* 60-79 */
--score-fair: oklch(0.72 0.16 55);        /* 40-59 */
--score-poor: oklch(0.65 0.18 35);        /* 20-39 */
--score-critical: oklch(0.52 0.22 25);    /* 0-19 */

/* Spacing Grid (4px base) */
--space-1: 4px;  --space-2: 8px;  --space-3: 12px;
--space-4: 16px; --space-5: 24px; --space-6: 32px;
--space-8: 48px; --space-10: 64px; --space-12: 96px;

/* Layout */
--container-max: 1200px;
--map-height: calc(100vh - 120px);
--drawer-width: 380px;

/* Radius */
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;

/* Shadow (single depth, Rams style) */
--shadow-elev: 0 2px 8px oklch(0 0 0 / 0.08);

/* Transitions */
--transition-fast: 120ms ease-out;
--transition-base: 200ms ease-out;
```

### Signature Moves (Commit to These)
1. **Numbered sections** on methodology page (Swiss)
2. **Hairline rules** between content blocks (Swiss)
3. **Left-flush headlines**, no centered hero (Swiss)
4. **Product-first map** — map is the hero, UI frames it (Rams)
5. **Spec-table density** for category breakdowns (Rams)
6. **Single accent color** (safety green) — only for primary actions and score indicators
5. **No decorative gradients, no shadows beyond --shadow-elev, no rounded cards with left borders**

---

## Data Architecture (Refined)

### 1. Official Baseline (Ground Truth)
| Source | Dataset | Granularity | Use |
|--------|---------|-------------|-----|
| Data Darbar | `police_crime_district` (2019–2024) | District | Per-100k rates, trends, category weights |
| PBS | Population census 2023 | District/Tehsil | Denominators |
| Data Darbar | `schools_pk` | Point | Schools layer |
| OSM | Admin boundaries | District/Tehsil | Map polygons |

### 2. Synthetic Neighborhood Layer (Generated)
**Neighborhood Boundary Strategy**: **H3 Hexagonal Grid (Resolution 9)** → clipped to district boundaries
- H3 resolution 9 = ~174m edge length ≈ neighborhood scale
- Deterministic, no manual drawing, clips cleanly to district polygons
- ~50–200 hexes per city depending on district size

**Synthetic Score Generation**:
```
For each H3 cell:
  1. Base weight = population_density * 0.4 + road_density * 0.3 + commercial_density * 0.2 + police_station_proximity * 0.1
  2. Normalize weights across district to sum = 1.0
  3. Cell_crime = district_total_crime * cell_weight
  4. Per-100k = cell_crime / cell_population * 100000
  5. Safety index = 100 - min(100, per_100k_normalized * category_weight_sum)
  6. Category breakdown = district_category_proportions * cell_crime
  7. Time profile = parametric curve (peak 18-22h, trough 4-8h)
  8. Lighting score = OSM street_light density (0-100, synthetic where missing)
```

### 3. Scraped Incident Layer (Real but Sparse)
| Source | Method | Geocoding | Frequency | Priority |
|--------|--------|-----------|-----------|----------|
| Dawn crime RSS | RSS + keyword filter | Nominatim (cached) | Daily 06:00 | P0 |
| Geo News RSS | RSS + keyword filter | Nominatim (cached) | Daily 06:30 | P1 |
| ARY News RSS | RSS + keyword filter | Nominatim (cached) | Daily 07:00 | P1 |
| Punjab Police PDFs | pdfplumber + regex | District centroid fallback | Monthly 1st | P2 |

**No Twitter/X** — API v2 requires paid tier, rate limits too aggressive.

### 4. Combined Safety Index (Per Neighborhood)
```
official_weight = 0.6
synthetic_weight = 0.3
scraped_weight = 0.1   (only where scraped incidents exist in last 90 days)

score = 100 - min(100,
  official_weight * district_per_100k_normalized +
  synthetic_weight * synthetic_neighborhood_score +
  scraped_weight * scraped_incident_density
)
```

---

## Transparency & Labeling (SafeRoute-Style — Mandatory)

| Element | Implementation |
|---------|----------------|
| **Header badge** | Every neighborhood card: `Data: Official + Modeled + Reports` |
| **Methodology page** | `/methodology` — weights table, synthetic code link, scraped sources, "Not for emergency decisions" |
| **Incident markers** | Color-coded: Official=blue (none in v1), Scraped=orange, Synthetic=none (choropleth only) |
| **Correction log** | `/corrections` — versioned, dated, linked from methodology |
| **Source badge component** | Reusable `<DataSourceBadge sources={['official','synthetic','scraped']} />` |

---

## Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Frontend** | Next.js 14 (App Router) + TypeScript | PWA, SSR for SEO, Vercel deploy |
| **Maps** | Mapbox GL JS (free tier: 50k loads/mo) | Vector tiles, custom style, offline-capable |
| **State** | TanStack Query + Zustand | Server state + UI state |
| **Backend** | Supabase (PostgreSQL + PostGIS) | Free tier, geospatial, auth-ready |
| **ETL** | Python + DuckDB → Parquet → Supabase | Data Darbar Parquet native, fast |
| **Scraping** | GitHub Actions (daily) + Python (feedparser, pdfplumber) | Scheduled, free, logged |
| **Hosting** | Vercel (web) + Supabase (DB) | $0–$25/mo |
| **PWA** | next-pwa (Workbox) | Installable, offline map tiles |
| **Design System** | CSS Custom Properties + Tailwind (config-only) | System tokens, no utility soup |
| **Testing** | Vitest (unit) + Playwright (E2E) | Fast, reliable |
| **Analytics** | Umami (self-hosted on Vercel) | Privacy-first, no cookies |

---

## Project Structure (Monorepo)

```
saferoute-pk/
├── apps/
│   ├── web/                 # Next.js PWA
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── [city]/
│   │   │   │   │   ├── page.tsx                    # Map + neighborhood list
│   │   │   │   │   ├── [neighborhoodId]/
│   │   │   │   │   │   └── page.tsx                # Detail page
│   │   │   │   ├── api/
│   │   │   │   │   └── safety/
│   │   │   │   │       ├── neighborhoods.ts        # GET /api/safety/neighborhoods?city=&bounds=
│   │   │   │   │       ├── neighborhood/[id].ts    # GET /api/safety/neighborhood/:id
│   │   │   │   │       ├── incidents.ts            # GET /api/safety/incidents?neighborhood=
│   │   │   │   │       └── districts.ts            # GET /api/safety/districts?city=
│   │   │   │   ├── methodology/page.tsx
│   │   │   │   ├── corrections/page.tsx
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── globals.css
│   │   │   │   └── not-found.tsx
│   │   │   ├── components/
│   │   │   │   ├── map/
│   │   │   │   │   ├── Map.tsx                     # Mapbox wrapper
│   │   │   │   │   ├── ChoroplethLayer.tsx         # H3 hex choropleth
│   │   │   │   │   ├── IncidentMarkers.tsx         # Scraped incidents
│   │   │   │   │   ├── SchoolMarkers.tsx           # Schools
│   │   │   │   │   └── NeighborhoodOutline.tsx     # District boundaries
│   │   │   │   ├── ui/
│   │   │   │   │   ├── SafetyIndex.tsx             # Large score display
│   │   │   │   │   ├── CategoryBars.tsx            # Horizontal bar chart
│   │   │   │   │   ├── TimeProfileChart.tsx        # 24h area chart
│   │   │   │   │   ├── DataSourceBadge.tsx         # Source transparency
│   │   │   │   │   ├── EmergencyButton.tsx         # tel:15
│   │   │   │   │   ├── CitySelector.tsx            # Tab bar
│   │   │   │   │   ├── SearchBox.tsx               # Nominatim autocomplete
│   │   │   │   │   ├── Drawer.tsx                  # Bottom sheet (mobile)
│   │   │   │   │   ├── Skeleton.tsx                # Loading placeholders
│   │   │   │   │   └── ErrorBoundary.tsx
│   │   │   │   └── layout/
│   │   │   │       ├── Header.tsx
│   │   │   │       └── Footer.tsx
│   │   │   ├── lib/
│   │   │   │   ├── supabase.ts                     # Client + server helpers
│   │   │   │   ├── mapbox.ts                       # Token, style URL
│   │   │   │   ├── safety-calc.ts                  # Score computation (shared with ETL)
│   │   │   │   ├── h3.ts                           # H3 utilities
│   │   │   │   ├── geocode.ts                      # Nominatim wrapper + cache
│   │   │   │   └── constants.ts                    # Cities, categories, colors
│   │   │   ├── hooks/
│   │   │   │   ├── useNeighborhoods.ts
│   │   │   │   ├── useIncidents.ts
│   │   │   │   ├── useDistricts.ts
│   │   │   │   └── useGeocode.ts
│   │   │   ├── styles/
│   │   │   │   ├── design-tokens.css               # CSS custom properties
│   │   │   │   ├── map.css                         # Map-specific styles
│   │   │   │   └── globals.css                     # Reset + base
│   │   │   └── types/
│   │   │       ├── api.ts
│   │   │       ├── database.ts
│   │   │       └── map.ts
│   │   ├── public/
│   │   │   ├── manifest.json
│   │   │   └── sw.js                               # Workbox (generated)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js                      # Design token config only
│   │   └── vitest.config.ts
│   └── etl/                   # Python data pipeline
│       ├── src/
│       │   ├── official/
│       │   │   ├── fetch_darbar.py
│       │   │   ├── fetch_census.py
│       │   │   ├── build_h3_neighborhoods.py       # H3 grid + clip to districts
│       │   │   ├── compute_scores.py
│       │   │   └── load_supabase.py
│       │   ├── synthetic/
│       │   │   ├── generate_weights.py
│       │   │   ├── assign_crimes.py
│       │   │   └── validate_totals.py
│       │   └── scrapers/
│       │       ├── dawn_rss.py
│       │       ├── geo_rss.py
│       │       ├── ary_rss.py
│       │       └── punjab_pdf.py
│       ├── tests/
│       │   ├── test_score_calc.py
│       │   └── test_h3_grid.py
│       ├── requirements.txt
│       ├── pyproject.toml
│       └── pytest.ini
├── packages/
│   └── shared-types/          # TypeScript types for API (published locally)
├── .github/workflows/
│   ├── ci.yml                 # Lint, typecheck, test, build
│   ├── etl.yml                # Weekly official data refresh
│   └── scrapers.yml           # Daily scrapers
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_h3_neighborhoods.sql
│   │   └── 003_indexes.sql
│   └── seed.sql
├── docs/
│   ├── architecture.md
│   ├── data-pipeline.md
│   ├── design-system.md
│   ├── api-contract.md
│   ├── deployment.md
│   └── contributor-guide.md
└── README.md
```

---

## Database Schema (Supabase — PostGIS + H3)

```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS h3;  -- Requires pg_h3 extension or use h3-index in app

-- Districts (official)
CREATE TABLE districts (
  id TEXT PRIMARY KEY,                    -- PBS district code
  name TEXT NOT NULL,
  province TEXT NOT NULL,
  city TEXT NOT NULL CHECK (city IN ('islamabad', 'multan', 'muzaffargarh')),
  geom GEOMETRY(POLYGON, 4326) NOT NULL,
  population INT,
  crime_totals JSONB NOT NULL DEFAULT '{}',  -- {2024: {murder: 12, robbery: 45, ...}}
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- H3 Neighborhoods (synthetic grid cells)
CREATE TABLE neighborhoods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  h3_index BIGINT NOT NULL UNIQUE,        -- H3 cell index (resolution 9)
  district_id TEXT NOT NULL REFERENCES districts(id),
  city TEXT NOT NULL CHECK (city IN ('islamabad', 'multan', 'muzaffargarh')),
  geom GEOMETRY(POLYGON, 4326) NOT NULL,
  population_est INT DEFAULT 0,
  safety_index DECIMAL(4,1) CHECK (safety_index >= 0 AND safety_index <= 100),
  category_breakdown JSONB NOT NULL DEFAULT '{}',  -- {murder: 0.2, robbery: 0.5, ...}
  time_profile JSONB NOT NULL DEFAULT '{}',        -- {0: 0.1, 6: 0.3, 12: 0.2, 18: 0.4, 22: 0.5}
  lighting_score DECIMAL(3,1) CHECK (lighting_score >= 0 AND lighting_score <= 100),
  data_sources TEXT[] NOT NULL DEFAULT '{}',       -- ['official', 'synthetic', 'scraped']
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Incidents (scraped)
CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  neighborhood_id UUID REFERENCES neighborhoods(id),
  h3_index BIGINT,                         -- H3 cell for fast spatial queries
  source TEXT NOT NULL CHECK (source IN ('dawn', 'geo', 'ary', 'punjab_pdf')),
  source_url TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('murder', 'robbery', 'assault', 'theft', 'other')),
  severity INT DEFAULT 1 CHECK (severity BETWEEN 1 AND 5),
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  geom GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat), 4326)) STORED,
  occurred_at TIMESTAMPTZ NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  raw_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Schools (official)
CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  level TEXT CHECK (level IN ('primary', 'secondary', 'higher', 'university')),
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  geom GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat), 4326)) STORED,
  district_id TEXT REFERENCES districts(id),
  source TEXT DEFAULT 'schools_pk'
);

-- Geocode cache
CREATE TABLE geocode_cache (
  query TEXT PRIMARY KEY,
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_neighborhoods_city ON neighborhoods(city);
CREATE INDEX idx_neighborhoods_district ON neighborhoods(district_id);
CREATE INDEX idx_neighborhoods_geom ON neighborhoods USING GIST (geom);
CREATE INDEX idx_neighborhoods_h3 ON neighborhoods(h3_index);

CREATE INDEX idx_incidents_city ON incidents(city) INCLUDE (neighborhood_id);  -- Requires city column or join
CREATE INDEX idx_incidents_neighborhood ON incidents(neighborhood_id);
CREATE INDEX idx_incidents_h3 ON incidents(h3_index);
CREATE INDEX idx_incidents_occurred ON incidents(occurred_at DESC);
CREATE INDEX idx_incidents_geom ON incidents USING GIST (geom);

CREATE INDEX idx_schools_district ON schools(district_id);
CREATE INDEX idx_schools_geom ON schools USING GIST (geom);

-- RLS Policies (read-only for anon, write for service_role)
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhoods ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE geocode_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read" ON districts FOR SELECT TO anon USING (true);
CREATE POLICY "Public read" ON neighborhoods FOR SELECT TO anon USING (true);
CREATE POLICY "Public read" ON incidents FOR SELECT TO anon USING (true);
CREATE POLICY "Public read" ON schools FOR SELECT TO anon USING (true);
CREATE POLICY "Public read" ON geocode_cache FOR SELECT TO anon USING (true);
```

---

## API Contract

### GET `/api/safety/neighborhoods?city=islamabad&bounds=lng,lat,lng,lat`
**Response**: `NeighborhoodSummary[]`
```typescript
interface NeighborhoodSummary {
  id: string;                    // UUID
  h3Index: string;               // H3 index as string
  name: string;                  // "Sector F-7" or "H3-8a2a1072b5ffff"
  safetyIndex: number;           // 0-100
  categoryBreakdown: Record<string, number>;  // proportions
  dataSources: string[];         // ['official', 'synthetic', 'scraped']
  incidentCount: number;         // last 90 days
  centroid: [number, number];    // [lng, lat] for marker
}
```

### GET `/api/safety/neighborhood/:id`
**Response**: `NeighborhoodDetail`
```typescript
interface NeighborhoodDetail extends NeighborhoodSummary {
  district: { id: string; name: string };
  populationEst: number;
  timeProfile: Record<number, number>;  // hour -> intensity 0-1
  lightingScore: number;
  incidents: Incident[];
  schools: School[];
  districtCrimeRate: number;  // per 100k
}
```

### GET `/api/safety/incidents?neighborhood=:id&days=90`
**Response**: `Incident[]`

### GET `/api/safety/districts?city=islamabad`
**Response**: `DistrictSummary[]`

---

## Mapbox Custom Style (SafeRoute-Inspired)

**Style JSON** (hosted on Mapbox Studio or self-hosted):
- **Base**: Dark canvas variant
- **Roads**: White 1px, labels #ccc
- **Choropleth**: Warm sand (#e8dcc8) → Safety green (#2d7d32) → Red (#c62828)
- **Landuse**: Muted greys
- **Water**: #1a2a3a
- **Labels**: Minimal, only major roads at zoom < 14

**Choropleth Stops** (safety index 0-100):
```
0   → #c62828  (critical)
20  → #e65100  (poor)
40  → #f9a825  (fair)
60  → #7cb342  (good)
80  → #2e7d32  (excellent)
100 → #1b5e20
```

---

## Component Specifications (Design-Detailed)

### 1. SafetyIndex — Large Score Display
```
┌─────────────────────────────────────┐
│  73                                 │  ← --type-display (48px), weight-bold
│  Safety Index                       │  ← --type-body, fg-secondary
│  ┌───────────────────────────────┐  │
│  │████████████████████░░░░░░░░░░░│  │  ← Bar: safety green to border-subtle
│  └───────────────────────────────┘  │
│  Better than 62% of Islamabad       │  ← --type-small, fg-muted
└─────────────────────────────────────┘
```
**States**: Default, Loading (skeleton), Error (--accent-danger text)

### 2. CategoryBars — Horizontal Bar Chart
```
Violent Crime      ████████░░░░░░░░░░░░░░  32%  (murder 8, assault 24)
Property Crime     ████████████░░░░░░░░░░  48%  (robbery 18, theft 30)
Other              ████░░░░░░░░░░░░░░░░░  20%  (fraud 12, other 8)
```
- Each bar: category color (violent=danger, property=warning, other=info)
- Percentage labels right-aligned, monospace
- Hover → tooltip with absolute counts

### 3. TimeProfileChart — 24h Area Chart
```
Intensity
1.0 ┤        ╭───────╮
    │       ╱         ╲
0.5 ┤      ╱           ╲
    │     ╱             ╲
0.0 ┼─────┼─────┼─────┼─────
     0h    6h    12h   18h   24h
```
- SVG area fill: `--accent-safety` at 0.3 opacity
- Stroke: `--accent-safety` at 1px
- Grid lines: `--border-subtle`
- No axes labels on mobile (space), show on desktop

### 4. DataSourceBadge — Transparency Indicator
```
Data: Official + Modeled + Reports
```
- Inline, `--type-caption`, `--fg-muted`
- Each source: colored dot (official=blue, synthetic=grey, scraped=orange)
- Click → scroll to methodology section

### 5. EmergencyButton — Primary Action
```
┌─────────────────────────────────────┐
│  📞  Emergency: 15                  │  ← --type-h3, weight-medium
│  Police • Rescue 1122 • Fire 16     │  ← --type-small, fg-secondary
└─────────────────────────────────────┘
```
- Full-width, `--accent-safety` background, white text
- `--radius-md`, `--shadow-elev`
- `href="tel:15"` — no JS needed
- Touch target ≥ 48px height

### 6. CitySelector — Tab Bar
```
┌─────────┬─────────┬──────────────┐
│Islamabad│ Multan  │Muzaffargarh  │
│  ●      │         │              │  ● = active indicator (2px, --accent-safety)
└─────────┴─────────┴──────────────┘
```
- Equal width, `--type-body`, `--weight-medium`
- Active: `--fg-primary`, indicator bar
- Inactive: `--fg-secondary`
- Scrollable on mobile if needed

### 7. Drawer (Mobile Bottom Sheet)
```
┌─────────────────────────────────────┐
│  📍  Sector F-7, Islamabad          │  ← Handle bar (drag to expand)
├─────────────────────────────────────┤
│  [SafetyIndex]                      │
│  [CategoryBars]                     │
│  [TimeProfileChart]                 │
│  [DataSourceBadge]                  │
│  [EmergencyButton]                  │
│  [Incidents List]                   │
│  [Schools List]                     │
└─────────────────────────────────────┘
```
- Three snap points: peek (120px), half (50%), full (90%)
- Backdrop blur, `--shadow-elev` on handle
- Map interaction disabled when drawer > peek

### 8. Map — Core View
- **Desktop**: Full viewport, drawer right (380px), header overlay
- **Mobile**: Full viewport, drawer bottom sheet, header fixed top
- **Choropleth**: H3 hex polygons, opacity 0.7, stroke `--border-subtle` 0.5px
- **Incidents**: Orange circles (8px), pulse animation on hover
- **Schools**: Blue square markers (10px), label on hover
- **District outline**: 2px `--fg-primary` dashed
- **Legend**: Bottom-left, collapsible

---

## Documentation Strategy (Never Re-Read Code)

### `/docs/` Structure
| File | Purpose | Updated When |
|------|---------|--------------|
| `architecture.md` | System diagram, data flow, component hierarchy | Any structural change |
| `data-pipeline.md` | ETL steps, scraper specs, schema, validation rules | Data schema or source change |
| `design-system.md` | Tokens, components, usage rules, accessibility | Design token or component change |
| `api-contract.md` | OpenAPI spec, request/response examples, versioning | API endpoint change |
| `deployment.md` | Vercel/Supabase config, env vars, rollback, monitoring | Infra change |
| `contributor-guide.md` | Setup, scripts, conventions, PR checklist | Process change |

### Inline Documentation Rules
1. **Every component**: JSDoc with `@description`, `@param`, `@returns`, `@example`
2. **Every hook**: TypeScript interface + JSDoc explaining purpose
3. **Every API route**: Zod schema + JSDoc with curl example
4. **Every ETL script**: Docstring with input/output tables, assumptions
5. **Design tokens**: CSS comments mapping to design system spec

### Living Documentation
- **Storybook** for UI components (run `npm run storybook`)
- **API docs** auto-generated from Zod schemas (`npm run docs:api`)
- **Database schema** visualized via Supabase dashboard link in `architecture.md`

---

## Implementation Order (With Design Checkpoints)

| Phase | Tasks | Design Checkpoint | Dependencies |
|-------|-------|-------------------|--------------|
| **0. Setup** | Repo, Supabase, Mapbox token, Vercel, CI | — | — |
| **1. Design System** | `design-tokens.css`, Tailwind config, base components (Button, Card, Badge) | **Review all tokens in browser** | Phase 0 |
| **2. Official ETL** | Fetch Darbar → compute district rates → load Supabase | Validate district geometries render | Phase 0 |
| **3. H3 Neighborhoods** | Build H3 grid (res 9) → clip to districts → assign synthetic weights | **Visual QA: choropleth looks correct** | Phase 1–2 |
| **4. Synthetic Scores** | Generate scores → validate vs district totals → load | **Spot-check 10 neighborhoods** | Phase 3 |
| **5. Scrapers** | RSS + PDF → geocode → dedup → store | Verify geocoding accuracy on 20 samples | Phase 0 (parallel) |
| **6. API Layer** | Endpoints + Zod schemas + TanStack Query hooks | **Postman collection works** | Phase 2–5 |
| **7. Map Core** | Mapbox init + choropleth layer + district outline | **Design QA: colors, opacity, legend** | Phase 4, 6 |
| **8. Neighborhood Detail** | Drawer + SafetyIndex + CategoryBars + TimeProfile + DataSourceBadge | **Design QA: all components match spec** | Phase 6–7 |
| **9. City Selector + Search** | Tab bar + Nominatim autocomplete | **Mobile/desktop responsive test** | Phase 7 |
| **10. Emergency + Schools** | EmergencyButton + SchoolMarkers | **Tap-to-call works on device** | Phase 8 |
| **11. Transparency Pages** | Methodology + Corrections | **Content review with stakeholder** | Phase 8 |
| **12. PWA + Offline** | Manifest, SW, cache map tiles | **Lighthouse PWA score ≥ 90** | Phase 9 |
| **13. Polish** | Skeletons, error boundaries, share URL, analytics | **Full E2E test on 3G throttle** | Phase 12 |

---

## CI/CD Pipeline (`.github/workflows/ci.yml`)

```yaml
name: CI
on: [push, pull_request]
jobs:
  lint-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }
      - run: npm ci
      - run: npm run lint        # ESLint + Prettier
      - run: npm run typecheck   # tsc --noEmit
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }
      - run: npm ci
      - run: npm run test        # Vitest
      - run: npm run test:e2e    # Playwright (headed: false)
  build:
    needs: [lint-typecheck, test]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }
      - run: npm ci
      - run: npm run build       # Next.js build
```

---

## Environment Configuration

### `.env.example` (Web)
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN=pk.xxx
NEXT_PUBLIC_MAPBOX_STYLE=mapbox://styles/xxx/xxx

# App
NEXT_PUBLIC_APP_URL=https://saferoute.pk
NEXT_PUBLIC_CITIES=islamabad,multan,muzaffargarh

# Analytics (optional)
NEXT_PUBLIC_UMAMI_WEBSITE_ID=xxx
```

### `.env.example` (ETL)
```bash
# Supabase (service role for writes)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...

# Data Darbar
DARBAR_BASE_URL=https://darbar.adaad.org/data/warehouse

# Geocoding
NOMINATIM_URL=https://nominatim.openstreetmap.org
NOMINATIM_EMAIL=your@email.com  # Required by Nominatim policy

# Scrapers
DAWN_RSS_URL=https://www.dawn.com/feeds/rss
GEO_RSS_URL=https://www.geo.tv/rss
ARY_RSS_URL=https://arynews.tv/feed
```

---

## Risks & Mitigations (Updated)

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Synthetic data looks fake** | High | High | Validate against district totals; publish generation code; H3 grid is deterministic |
| **Scraped incidents too sparse** | High | Medium | Weight low (0.1); show "no recent reports" honestly; focus on Dawn RSS |
| **Geocoding fails/rate-limits** | Medium | Medium | Cache aggressively (30 days); fallback to district centroid; batch geocode |
| **Authorities reject "unofficial" data** | Medium | High | Full transparency page; offer data sharing agreement; labeled "Demo" |
| **Mapbox free tier exceeded** | Low | Medium | Cache tiles via SW; use OSM fallback style; monitor usage |
| **Legal challenge (defamation)** | Low | Critical | No names; aggregate only; "reported not verified" labels; legal review |
| **H3 grid edges visible at boundaries** | Medium | Low | Clip to district polygons; blend at edges |
| **Mobile drawer UX confusing** | Medium | Medium | User test with 3 people; standard bottom-sheet patterns |

---

## Success Criteria (v1 Demo)

1. **Loads in <3s** on 3G (PWA cached, Lighthouse Performance ≥ 90)
2. **All 3 cities** show district choropleth + neighborhood detail
3. **Methodology page** explains every number source with weights table
4. **Emergency button** works (`tel:15`) on real device
5. **Installable** as PWA on Android/iOS (manifest + SW valid)
6. **Shareable URL** deep-links to neighborhood (`/islamabad/neighborhood-uuid`)
7. **Scrapers running** auto for 2+ weeks with >50 incidents total
8. **Design system** documented in `/docs/design-system.md` with Storybook
9. **API contract** documented in `/docs/api-contract.md` with examples
10. **Zero console errors** on production build

---

## Immediate Next Steps (This Week)

1. **Create Supabase project** → run migrations from `supabase/migrations/`
2. **Test Darbar Parquet query** → confirm district columns for 3 cities
   ```bash
   python -c "
   import duckdb
   df = duckdb.sql(\"SELECT * FROM 'https://darbar.adaad.org/data/warehouse/police_crime_district.parquet' WHERE city IN ('islamabad','multan','muzaffargarh') LIMIT 10\").df()
   print(df.columns.tolist())
   print(df.head())
   "
   ```
3. **Get Mapbox token** → create custom style (warm sand base) → note style URL
4. **Scaffold monorepo** → `npm create turborepo@latest saferoute-pk` → add apps/web, apps/etl, packages/shared-types
5. **Implement design tokens** → `apps/web/src/styles/design-tokens.css` + Tailwind config
6. **Build "Hello Map" page** → Mapbox loads, shows Islamabad district boundary

---

## Open Decisions (Resolved in This Plan)

| Decision | Resolution |
|----------|------------|
| Neighborhood boundaries | **H3 hexagonal grid (resolution 9)** clipped to district polygons |
| Synthetic weight calibration | **Population 40% + Road density 30% + Commercial 20% + Police proximity 10%** validated vs district totals |
| Scraper prioritization | **Dawn RSS (P0) → Geo/ARY RSS (P1) → Punjab PDFs (P2)** — no Twitter |
| Emergency numbers | **15 nationwide, 1122 rescue, 16 fire** — static config per city |
| Schools filter | **Show within 2km of neighborhood centroid** + district-level fallback |
| Design direction | **Swiss Editorial × Dieter Rams Industrial** — tokens declared above |
| Documentation | **`/docs/` + inline JSDoc + Storybook + auto-generated API docs** |

---

*Plan saved to `C:\Users\imran\.local\share\kilo\plans\1796549485346-saferoute-pakistan-pwa-plan.md`*