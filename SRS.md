# Software Requirements Specification (SRS)

## SafeRoute Pakistan — Crime-Aware Walking Safety PWA

**Document Version:** 1.0
**Date:** December 10, 2026
**Status:** Draft
**Author:** SafeRoute Pakistan Team

---

## 1. Introduction

### 1.1 Purpose
This SRS describes the functional and non-functional requirements for **SafeRoute Pakistan**, a web-based Progressive Web Application (PWA) that provides crime-aware safety scoring for neighborhoods in Islamabad, Multan, and Muzaffargarh. The system uses hybrid data (official district-level crime statistics, synthetic neighborhood-level models, and scraped incident reports) to generate safety indices and display them on an interactive map.

### 1.2 Scope
SafeRoute Pakistan v1.0 is a **read-only information tool** (not an emergency service). It:
- Displays neighborhood safety indices (0–100) on an interactive map
- Shows crime category breakdowns and time-of-day profiles
- Displays recent scraped incidents (unverified)
- Shows nearby schools
- Provides emergency contact numbers (15, 1122, 16)
- Works offline as a PWA

**Out of scope for v1.0:**
- Real-time dispatch feeds (15 emergency line)
- Live traffic cameras
- Turn-by-turn navigation
- User accounts or crowdsourced reporting
- Native mobile apps (iOS/Android)

### 1.3 Definitions, Acronyms, and Abbreviations
| Term | Definition |
|------|------------|
| PWA | Progressive Web Application |
| H3 | Uber's hexagonal hierarchical spatial index |
| ETL | Extract, Transform, Load |
| RSS | Really Simple Syndication (news feed format) |
| PostGIS | Spatial database extension for PostgreSQL |
| Nominatim | OpenStreetMap geocoding service |
| OSM | OpenStreetMap |
| PBS | Pakistan Bureau of Statistics |
| PSCA | Punjab Safe Cities Authority |
| SSR | Server-Side Rendering |
| RLS | Row-Level Security (Supabase) |

### 1.4 References
- IEEE Std 830-1998: Recommended Practice for Software Requirements Specifications
- SafeRoute App (https://safe-route.app/) — design and feature reference
- Data Darbar (https://darbar.adaad.org) — official crime data source
- H3 Documentation (https://h3geo.org) — hexagonal grid specification
- Mapbox GL JS API (https://docs.mapbox.com/mapbox-gl-js/)

### 1.5 Overview
Section 2 describes the overall product perspective. Section 3 lists functional requirements. Section 4 lists non-functional requirements. Section 5 describes external interface requirements. Section 6 describes data requirements. Section 7 describes constraints and assumptions.

---

## 2. Overall Description

### 2.1 Product Perspective
SafeRoute Pakistan is a standalone web application (PWA) that operates as a client-server system:

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Browser (PWA)  │────▶│  Next.js API     │────▶│  Supabase       │
│  Mapbox GL      │     │  Routes          │     │  (PostGIS)      │
│  TanStack Query │     │  (Vercel)        │     │                 │
└─────────────────┘     └──────────────────┘     └─────────────────┘
         │                                              │
         │                                              ▼
         │                                     ┌─────────────────┐
         └────────────────────────────────────▶│  Data Pipeline  │
                                               │  (Python ETL)   │
                                               │  (GitHub Actions)│
                                               └─────────────────┘
```

**System Context:**
- **Users**: Web browser (desktop/mobile) with JavaScript enabled
- **External Data Sources**: Data Darbar (Parquet), news RSS feeds, OSM/Nominatim
- **Hosting**: Vercel (frontend), Supabase (database), GitHub Actions (ETL)
- **Third-Party Services**: Mapbox (maps), Supabase (auth-ready backend)

### 2.2 Product Functions
The system provides the following high-level functions:

| ID | Function | Description |
|----|----------|-------------|
| F-01 | Display Safety Map | Interactive choropleth map showing neighborhood safety indices |
| F-02 | Neighborhood Detail | Detailed safety breakdown for a selected neighborhood |
| F-03 | City Selection | Switch between Islamabad, Multan, Muzaffargarh |
| F-04 | Search | Address/landmark search with autocomplete |
| F-05 | Emergency Contact | One-tap dial emergency numbers |
| F-06 | PWA Install | Installable on mobile home screen |
| F-07 | Offline Mode | Cached map and data for offline viewing |
| F-08 | Transparency | Methodology and data source documentation |
| F-09 | Schools Display | Show schools on map and in neighborhood detail |
| F-10 | Incident List | Show recent scraped incidents per neighborhood |

### 2.3 User Classes and Characteristics

| User Class | Description | Technical Skill | Frequency |
|------------|-------------|-----------------|-----------|
| **General Public** | Citizens checking area safety | Low | Weekly |
| **Students** | Checking school neighborhoods | Low | Monthly |
| **Authorities** | Evaluating data for policy | Medium | Monthly |
| **Developers** | Extending/fixing the system | High | As needed |

### 2.4 Operating Environment
- **Client**: Modern browsers (Chrome 90+, Safari 14+, Firefox 90+, Edge 90+)
- **Mobile**: iOS 14+ Safari, Android 10+ Chrome
- **Network**: 3G minimum (offline-capable after first load)
- **Screen**: 320px–2560px width
- **Server**: Vercel Edge Network + Supabase Cloud (PostgreSQL 15+)

### 2.5 Design and Implementation Constraints
- **Data constraint**: No official street-level crime data exists for Pakistan; system must be transparent about synthetic data
- **Budget constraint**: Must operate within free tiers ($0–$25/month)
- **Privacy constraint**: No user accounts, no PII collection, no tracking cookies
- **Legal constraint**: Scraped data must be attributed; no commercial reuse of unlicensed police data
- **Performance constraint**: Must load in <3s on 3G

### 2.6 Assumptions and Dependencies
- Data Darbar Parquet files remain publicly accessible
- Mapbox free tier (50k loads/month) is sufficient for v1
- Supabase free tier (500MB DB, 2GB bandwidth) is sufficient for v1
- H3 resolution 9 provides adequate neighborhood granularity
- News RSS feeds remain accessible and parseable
- Nominatim rate limits (1 req/sec) are manageable with caching

---

## 3. Functional Requirements

### 3.1 Safety Map (F-01)

**FR-01.1** The system shall display an interactive Mapbox GL map centered on the selected city.

**FR-01.2** The map shall render H3 hexagonal neighborhood boundaries as a choropleth layer.

**FR-01.3** The choropleth color shall be determined by the neighborhood's safety index (0–100) using a 6-stop color scale:
- 0–19: Critical (red #c62828)
- 20–39: Poor (orange #e65100)
- 40–59: Fair (amber #f9a825)
- 60–79: Good (light green #7cb342)
- 80–95: Excellent (green #2e7d32)
- 96–100: Excellent (dark green #1b5e20)

**FR-01.4** The map shall display district boundary outlines as 2px dashed lines.

**FR-01.5** The map shall display a legend in the bottom-left corner (collapsible on mobile).

**FR-01.6** The map shall support zoom (5–18) and pan interactions.

**FR-01.7** Clicking a hexagon shall open the neighborhood detail drawer.

**FR-01.8** The map shall show a loading skeleton while data is being fetched.

### 3.2 Neighborhood Detail (F-02)

**FR-02.1** The system shall display a detail panel/drawer when a neighborhood is selected.

**FR-02.2** The detail panel shall display:
- Neighborhood name or H3 index label
- Safety index (0–100) with visual bar
- Percentile rank within city ("Better than X% of {city}")
- Crime category breakdown (horizontal bars with percentages)
- Time-of-day crime profile (24-hour area chart)
- Lighting score (0–100)
- Data source badge (Official + Modeled + Reports)
- List of recent incidents (last 90 days, max 20)
- List of nearby schools (within 2km, max 10)
- Emergency contact button

**FR-02.3** The detail panel shall be dismissible (close button or click outside).

**FR-02.4** On mobile, the detail panel shall be a bottom sheet with 3 snap points (peek, half, full).

**FR-02.5** The detail panel URL shall be shareable (deep link to `/[city]/[neighborhood-id]`).

### 3.3 City Selection (F-03)

**FR-03.1** The system shall provide a city selector with 3 options: Islamabad, Multan, Muzaffargarh.

**FR-03.2** Selecting a city shall:
- Center the map on that city
- Load that city's neighborhoods
- Update the URL (`/[city]`)

**FR-03.3** The selected city shall persist in the URL (bookmarkable).

### 3.4 Search (F-04)

**FR-04.1** The system shall provide a search box with autocomplete.

**FR-04.2** Search shall query Nominatim for addresses/landmarks in the selected city.

**FR-04.3** Selecting a search result shall:
- Fly the map to that location
- Highlight the containing neighborhood
- Open the neighborhood detail

**FR-04.4** Search results shall be debounced (300ms delay).

**FR-04.5** Search shall cache results in `geocode_cache` table (30-day TTL).

### 3.5 Emergency Contact (F-05)

**FR-05.1** The system shall display an emergency button on every neighborhood detail.

**FR-05.2** The button shall dial **15** (police) via `tel:15` link.

**FR-05.3** The button shall display sub-text: "Police • Rescue 1122 • Fire 16".

**FR-05.4** The button shall be a full-width, primary-colored (safety green) element.

**FR-05.5** The button shall have a minimum touch target of 48px height.

### 3.6 PWA Install (F-06)

**FR-06.1** The system shall include a valid `manifest.json` with:
- Name: "SafeRoute Pakistan"
- Short name: "SafeRoute"
- Theme color: `#2e7d32`
- Background color: `#faf9f6`
- Display: `standalone`
- Icons: 192x192, 512x512

**FR-06.2** The system shall register a service worker via Workbox.

**FR-06.3** The browser shall prompt "Add to Home Screen" on supported devices.

### 3.7 Offline Mode (F-07)

**FR-07.1** The service worker shall cache:
- Mapbox style JSON and sprites
- Last-viewed neighborhood data
- District boundary GeoJSON

**FR-07.2** When offline, the system shall display cached data with an "Offline" banner.

**FR-07.3** When offline, search and emergency dialing shall still work (search uses cached geocode, dialing uses tel: links).

### 3.8 Transparency Pages (F-08)

**FR-08.1** The system shall provide a `/methodology` page explaining:
- Data sources (official, synthetic, scraped)
- Safety index formula with weights
- H3 grid methodology
- Synthetic data generation approach
- Scraping sources and verification status
- "Not for emergency decisions" disclaimer

**FR-08.2** The system shall provide a `/corrections` page with versioned correction log.

**FR-08.3** Every neighborhood card/detail shall display a `<DataSourceBadge>` component.

**FR-08.4** Incident markers shall be color-coded by source (orange for scraped).

### 3.9 Schools Display (F-09)

**FR-09.1** The system shall display school markers on the map (blue squares, 10px).

**FR-09.2** School markers shall show a tooltip with name and level on hover.

**FR-09.3** The neighborhood detail shall list nearby schools (within 2km, max 10).

**FR-09.4** Schools data shall come from the `schools_pk` dataset (official).

### 3.10 Incident List (F-10)

**FR-10.1** The system shall display recent incidents (last 90 days) per neighborhood.

**FR-10.2** Each incident shall show:
- Category (murder, robbery, assault, theft, other)
- Date
- Source (Dawn, Geo, ARY, Punjab Police)
- Link to original source (if available)

**FR-10.3** Incidents shall be marked as "unverified" (orange badge).

**FR-10.4** Maximum 20 incidents per neighborhood detail.

---

## 4. Non-Functional Requirements

### 4.1 Performance (NFR-01)

**NFR-01.1** Initial page load shall complete in <3 seconds on 3G (measured by Lighthouse).

**NFR-01.2** Map interaction (pan/zoom) shall maintain 60fps.

**NFR-01.3** Neighborhood detail drawer shall open in <200ms after click.

**NFR-01.4** API responses shall return in <500ms (p95).

**NFR-01.5** Service worker shall cache map tiles and data for offline use.

### 4.2 Usability (NFR-02)

**NFR-02.1** The interface shall follow the Swiss Editorial × Dieter Rams design system declared in the plan.

**NFR-02.2** Touch targets shall be ≥44px × 44px.

**NFR-02.3** Text shall be readable at 16px minimum on mobile.

**NFR-02.4** Color contrast shall meet WCAG 2.1 AA (4.5:1 for body text).

**NFR-02.5** The app shall be usable with one hand on mobile (bottom sheet pattern).

### 4.3 Reliability (NFR-03)

**NFR-03.1** The system shall handle API failures gracefully (show cached data or error message).

**NFR-03.2** The system shall not crash on missing data (show "No data available").

**NFR-03.3** The system shall retry failed API calls up to 3 times with exponential backoff.

### 4.4 Security (NFR-04)

**NFR-04.1** The system shall not collect any PII (no accounts, no IP logging).

**NFR-04.2** Supabase RLS shall enforce read-only access for anonymous users.

**NFR-04.3** API keys (Mapbox, Supabase) shall be restricted by domain.

**NFR-04.4** The system shall use HTTPS for all communications.

**NFR-04.5** The system shall respect `Global Privacy Control` header (no analytics if set).

### 4.5 Maintainability (NFR-05)

**NFR-05.1** Code shall be TypeScript with strict mode enabled.

**NFR-05.2** All components shall have JSDoc documentation.

**NFR-05.3** All API routes shall have Zod schema validation.

**NFR-05.4** Test coverage shall be ≥70% for utility functions.

**NFR-05.5** CI pipeline shall run lint, typecheck, test, and build on every PR.

### 4.6 Scalability (NFR-06)

**NFR-06.1** The system shall support up to 10,000 concurrent users on free tiers.

**NFR-06.2** The database shall support up to 100,000 neighborhood rows.

**NFR-06.3** Mapbox tile requests shall be cached via service worker (30-day TTL).

### 4.7 Accessibility (NFR-07)

**NFR-07.1** The system shall support keyboard navigation (Tab, Enter, Escape).

**NFR-07.2** The system shall provide ARIA labels for all interactive elements.

**NFR-07.3** The system shall respect `prefers-reduced-motion` (disable animations).

**NFR-07.4** The system shall support screen readers (semantic HTML, ARIA roles).

---

## 5. External Interface Requirements

### 5.1 User Interface
- **Layout**: Responsive, mobile-first
- **Navigation**: City selector tabs + search box + map
- **Color scheme**: Light mode only (v1) — warm off-white base
- **Typography**: System-ui / Söhne fallback
- **Icons**: None (per design principles — no decorative icons)

### 5.2 Hardware Interfaces
- **GPS**: Optional (for "nearby" features, not required for v1)
- **Network**: Required for initial load; offline-capable after cache

### 5.3 Software Interfaces

| Interface | Protocol | Format | Purpose |
|-----------|----------|--------|---------|
| Data Darbar | HTTPS | Parquet | Official crime data |
| Mapbox GL JS | HTTPS | JSON/Vector Tiles | Map rendering |
| Supabase | HTTPS/REST | JSON | Database queries |
| Nominatim | HTTPS | JSON | Geocoding |
| News RSS | HTTPS | XML | Incident scraping |

### 5.4 Communication Interfaces
- All external communication via HTTPS (TLS 1.2+)
- API responses in JSON
- Map tiles in vector format (MVT)

---

## 6. Data Requirements

### 6.1 Data Sources

| Source | Type | Granularity | Freshness | License |
|--------|------|-------------|-----------|---------|
| Data Darbar `police_crime_district` | Official | District | 2019–2024 | No license stated (attribute) |
| PBS Population Census 2023 | Official | District/Tehsil | 2023 | Open (PBS) |
| Data Darbar `schools_pk` | Official | Point | 2019–2023 | CC BY 4.0 (derived) |
| OSM Admin Boundaries | Community | District | Current | ODbL |
| Dawn/Geo/ARY RSS | Scraped | Article | Daily | Fair use (attribute) |
| Punjab Police PDFs | Official | District | Monthly | No license (attribute) |

### 6.2 Data Entities

#### 6.2.1 District
| Field | Type | Description |
|-------|------|-------------|
| id | TEXT (PK) | PBS district code |
| name | TEXT | District name |
| province | TEXT | Province name |
| city | TEXT | 'islamabad' / 'multan' / 'muzaffargarh' |
| geom | GEOMETRY(POLYGON) | District boundary |
| population | INT | Census population |
| crime_totals | JSONB | {year: {category: count}} |

#### 6.2.2 Neighborhood
| Field | Type | Description |
|-------|------|-------------|
| id | UUID (PK) | Auto-generated |
| h3_index | BIGINT (UNIQUE) | H3 cell index (res 9) |
| district_id | TEXT (FK) | Parent district |
| city | TEXT | City name |
| geom | GEOMETRY(POLYGON) | Hexagon boundary |
| population_est | INT | Estimated population |
| safety_index | DECIMAL(4,1) | 0–100 |
| category_breakdown | JSONB | {category: proportion} |
| time_profile | JSONB | {hour: intensity} |
| lighting_score | DECIMAL(3,1) | 0–100 |
| data_sources | TEXT[] | ['official', 'synthetic', 'scraped'] |

#### 6.2.3 Incident
| Field | Type | Description |
|-------|------|-------------|
| id | UUID (PK) | Auto-generated |
| neighborhood_id | UUID (FK) | Containing neighborhood |
| source | TEXT | 'dawn' / 'geo' / 'ary' / 'punjab_pdf' |
| source_url | TEXT (UNIQUE) | Original article URL |
| category | TEXT | Crime category |
| severity | INT | 1–5 |
| lat | DECIMAL(10,7) | Latitude |
| lng | DECIMAL(10,7) | Longitude |
| occurred_at | TIMESTAMPTZ | Incident date |
| verified | BOOLEAN | Default false |

#### 6.2.4 School
| Field | Type | Description |
|-------|------|-------------|
| id | UUID (PK) | Auto-generated |
| name | TEXT | School name |
| level | TEXT | 'primary' / 'secondary' / 'higher' / 'university' |
| lat | DECIMAL(10,7) | Latitude |
| lng | DECIMAL(10,7) | Longitude |
| district_id | TEXT (FK) | Parent district |

### 6.3 Data Retention
- **Districts**: Permanent (updated weekly)
- **Neighborhoods**: Permanent (updated weekly)
- **Incidents**: 90-day rolling window (older incidents archived)
- **Geocode cache**: 30-day TTL
- **Map tiles**: 30-day cache (service worker)

---

## 7. Constraints and Assumptions

### 7.1 Constraints
1. **No official street-level crime data** exists for Pakistan — system must transparently use synthetic data
2. **Budget**: $0–$25/month (free tiers only)
3. **No user accounts** — anonymous access only
4. **No real-time data** — daily scrapers, weekly official refresh
5. **No native apps** — PWA only for v1

### 7.2 Assumptions
1. Data Darbar Parquet files remain publicly accessible
2. Mapbox free tier (50k loads/month) is sufficient
3. Supabase free tier (500MB DB) is sufficient
4. H3 resolution 9 provides adequate granularity
5. News RSS feeds remain accessible
6. Nominatim rate limits (1 req/sec) are manageable with caching
7. Users have modern browsers with JavaScript enabled

---

## 8. Acceptance Criteria

| ID | Criterion | Verification Method |
|----|-----------|---------------------|
| AC-01 | Map loads with choropleth in <3s on 3G | Lighthouse audit |
| AC-02 | All 3 cities display neighborhood detail | Manual test |
| AC-03 | Emergency button dials 15 on mobile | Device test |
| AC-04 | PWA installs on Android/iOS | Manual test |
| AC-05 | Offline mode works (cached data visible) | Airplane mode test |
| AC-06 | Methodology page explains all data sources | Content review |
| AC-07 | API responses <500ms (p95) | Load test |
| AC-08 | Zero console errors on production build | Browser DevTools |
| AC-09 | WCAG 2.1 AA color contrast | Axe audit |
| AC-10 | CI pipeline passes (lint, typecheck, test, build) | GitHub Actions |

---

## 9. Appendix

### 9.1 City Coordinates
| City | Latitude | Longitude | District Code |
|------|----------|-----------|---------------|
| Islamabad | 33.6844 | 73.0479 | 0 (ICT) |
| Multan | 30.1575 | 71.5249 | 43 (Multan) |
| Muzaffargarh | 30.0703 | 71.1933 | 44 (Muzaffargarh) |

### 9.2 Emergency Numbers (Pakistan)
| Service | Number | Notes |
|---------|--------|-------|
| Police | 15 | Nationwide |
| Rescue | 1122 | Nationwide |
| Fire | 16 | Major cities |
| Motorway Police | 130 | Highways |

### 9.3 H3 Resolution Reference
| Resolution | Edge Length | Area | Use Case |
|------------|-------------|------|----------|
| 7 | 1.22 km | 5.16 km² | District level |
| 8 | 461 m | 0.74 km² | Neighborhood level |
| **9** | **174 m** | **0.105 km²** | **Block level (chosen)** |
| 10 | 66 m | 0.015 km² | Street level |

---

**Document End**