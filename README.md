# SaferPath Pakistan

**Synthetic Demo Data. Not real FIR data.**

SafeRoute Pakistan is a neighborhood safety visualization tool for Pakistani cities (Islamabad, Multan, Muzaffargarh). It renders safety scores on a Mapbox map, lets you search neighborhoods, drill into a SafetyIndex + category breakdown via a side drawer, toggle school locations, surface emergency contacts (15, 1122, 16), and documents its scoring methodology. All data is synthetic demo data generated at fixed Seed 42 — intended for demonstration and development only, not for real safety decisions.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Mapbox GL JS
- Supabase / PostGIS (RLS-secured, read-only public API)
- TanStack Query (client data fetching)
- Vitest + Playwright (tests)
- Python (ETL + synthetic data generation)

## Regenerate synthetic data (Seed 42)

```
python apps/etl/generate_synthetic.py  # Seed 42, deterministic
python apps/etl/load_supabase.py       # Loads into Supabase via SERVICE_KEY
```

## Run locally

```
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_MAPBOX_TOKEN
npm run dev
```

Open http://localhost:3000 and navigate to /multan, /islamabad, or /muzaffargarh.

## Environment variables

`.env.local` (frontend, committed-safe public keys only):

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon / publishable key
- `NEXT_PUBLIC_MAPBOX_TOKEN` — Mapbox access token

`apps/etl/.env` (ETL only, never commit):

- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_KEY` — service_role key for ETL writes. **Never commit this key and never expose it to the browser.**

## Tests

```
npm run test   # Vitest unit tests (9 tests, safety utilities)
```

E2E smoke tests live in `apps/web/e2e/smoke.spec.ts` and run under Playwright.

## Demo

See [`DEMO.md`](DEMO.md) for the 5-minute professor demo script.
