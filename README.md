# SafePath Pakistan

A Pakistan-focused safety-information and route-awareness platform. SafePath provides map-based place exploration, route planning, community observations with moderation, saved places/routes, and consent-based trusted-contact tools.

> **Important:** SafePath is not an emergency-dispatch service and does not guarantee that an area or route is safe. Missing reports mean unknown, not safe. Do not use the current synthetic demo fixture as real crime information.

## Current implementation

- Next.js 15 App Router, React 19 and TypeScript.
- Supabase Auth and PostgreSQL with row-level security for user profiles, community reports, private evidence, moderation, trusted contacts, saved items and a separate read-only synthetic demo dataset.
- Mapbox map display and OpenStreetMap/Nominatim place lookup; route calculation uses the configured OpenStreetMap routing provider.
- Community reporting and moderator review workflows with structured verification, recusal/conflict controls, escalation and audit records.
- SOS/trusted-contact interface supports consent-confirmed contacts and user-initiated location sharing. It does **not** send automatic SMS, dispatch responders or initiate emergency calls.
- Admin overview, moderation tools, Scoring Lab readiness gates and audit history.
- Interactive Supabase-backed synthetic presentation explorers at [/demo](https://safepath-2024csf056-7681.vercel.app/demo) and [/punjab-demo](https://safepath-2024csf056-7681.vercel.app/punjab-demo). A global browser-persisted exhibition switch at `/settings` (default OFF) hides all synthetic demo screens and overlays while leaving ordinary app workflows available. This is a UI preference, not a change to Supabase table permissions. The Punjab view contains 144 generated scenarios across 12 city/district contexts plus separate illustrative map points; both are labelled demo-only and isolated from live reports. The home map has an opt-in synthetic marker overlay with time-window filtering; it is off by default and never feeds the real community-report layer.
- Public data-methodology page: [/data-methodology](https://safepath-2024csf056-7681.vercel.app/data-methodology).

## Data transparency

The Lahore fixture contains 48 and the Punjab fixture contains 144 **fictional synthetic test records**. Scenario records contain no incident coordinates or real sources. Separate read-only Supabase demo-map tables hold generated presentation coordinates only; every point is marked synthetic and does not represent a real incident location. None of this data may be treated as observed crime data, model training truth or evidence that one locality is safer than another.

No independently verified Lahore historical incident dataset has been imported or published. The project excludes government sources by decision and intends to keep media reports, research aggregates and community submissions as separate evidence streams. No locality safety scores are enabled.

See:
- [Data methodology page](https://safepath-2024csf056-7681.vercel.app/data-methodology)
- [Dataset policy](docs/PAKISTAN_SAFETY_DATASET.md)
- [Independent source audit](docs/PRODUCTION_6_INDEPENDENT_SOURCE_AUDIT.md)
- [Synthetic Lahore fixture documentation](docs/PRODUCTION_6_SYNTHETIC_DATASET.md)\n- [Punjab synthetic dataset documentation](docs/PRODUCTION_6_PUNJAB_SYNTHETIC_DATASET.md)

## Current project status

**Before continuing development, read [docs/CURRENT_STATUS.md](docs/CURRENT_STATUS.md).** It is the canonical checklist of completed work, outstanding acceptance gates and blockers, maintained to prevent duplicate implementation.


The latest reviewed application commit has a successful GitHub Actions CI run and a READY Vercel production deployment. However, full authenticated browser acceptance, real moderator role testing, live provider verification, Mapbox token origin restriction and final accessibility/release sign-off remain outstanding. Keep deployment protection enabled until those checks can be performed safely.

Read the [Final project closeout report](docs/FINAL_CLOSEOUT_REPORT.md) for the verified status and remaining launch gates.

## Local development

Requirements: Node.js 22 (used by CI) and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable client key.
- `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` — Mapbox public browser token.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only Supabase service-role key used for atomic, cross-instance API rate limiting. Configure it in the deployment environment only; never prefix it with `NEXT_PUBLIC_`, expose it to browser bundles, or commit its value.

Never expose Supabase secret/service-role keys in browser code or commit them to Git. Restrict the Mapbox public token to approved SafePath origins before unrestricted public launch.

## Scripts

- `npm run dev` — local development server.
- `npm run build` — production build.
- `npm run start` — serve the production build.
- `npm run lint` — ESLint.
- `node scripts/generate-synthetic-dataset.mjs` — regenerate the deterministic fictional fixture.
- `node scripts/validate-synthetic-dataset.mjs` — validate synthetic fixture safeguards (also run in CI).
- `npm run seed:demo` — upsert the 48 validated Lahore synthetic scenarios and fictional map points into Supabase.\n- `node scripts/generate-punjab-synthetic-dataset.mjs` — regenerate the deterministic 144-record Punjab fixture.\n- `npm run validate:punjab-demo` — validate Punjab fixture safeguards (also run in CI).\n- `npm run seed:punjab-demo` — upsert Punjab synthetic scenarios and separate map points into Supabase. Requires the server-only `SUPABASE_SERVICE_ROLE_KEY`; never expose or commit it.

## Security and safety principles

- Row Level Security is enabled on client-accessible application tables.
- Privileged credentials remain server-side; never commit secrets.
- Private evidence and moderation audit data are not public.
- Community submissions require moderation and must not be silently merged with independent historical data.
- Synthetic, research-derived, media-reported and community-submitted evidence remain distinct.
- No-data is not a safety signal. Do not fabricate incidents, locations, scores, corroboration or source coverage.
- SOS location sharing requires deliberate user action and consent.

## Project links

- Repository: https://github.com/ImranMZ/saferoute-pakistan
- Production site: https://safepath-2024csf056-7681.vercel.app
- Final closeout: [docs/FINAL_CLOSEOUT_REPORT.md](docs/FINAL_CLOSEOUT_REPORT.md)
