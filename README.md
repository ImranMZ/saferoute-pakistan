# SafePath Pakistan

A safety-information and route-awareness platform for Pakistan. SafePath helps people explore area-level context, compare travel options, submit moderated community observations, and stay connected to trusted contacts.

> Safety indicators are estimates based on available information. They are not guarantees that an area or route is safe.

## Tech stack

- Next.js 15 App Router and React 19
- TypeScript
- Tailwind CSS
- Supabase (planned: Auth, PostgreSQL, PostGIS, Storage, Realtime)
- Mapbox (planned: maps, geocoding, directions)

## Getting started

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The current homepage is a static product foundation. Map artwork and route panel are illustrative placeholders; no live location, safety, or route data is shown yet.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable client key.
- `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` — Mapbox public token; restrict allowed URLs before deployment.

Never expose Supabase secret/service-role keys in browser code or commit them to Git.

## Scripts

- `npm run dev` — local development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Project structure

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
supabase/
  README.md
docs/
  PROJECT_FOUNDATION.md
```

## Security principles

- Enable Row Level Security on every client-accessible table.
- Keep privileged credentials server-side only.
- Restrict SOS location access to authorized recipients.
- Moderate community submissions before they influence public safety indicators.
- Display methodology, data freshness, coverage, and uncertainty.

See [docs/PROJECT_FOUNDATION.md](docs/PROJECT_FOUNDATION.md) for the architecture and delivery plan.
