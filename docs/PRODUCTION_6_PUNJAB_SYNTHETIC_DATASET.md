# Punjab synthetic demonstration dataset

**Version:** 1.0.0  
**Generated:** 2026-12-19  
**Seed:** 20261219  
**Records:** 144 scenarios + 144 separate illustrative map points

## Scope

The fixture contains 12 Punjab city/district contexts: Lahore, Faisalabad, Rawalpindi, Multan, Gujranwala, Sialkot, Bahawalpur, Sargodha, Sheikhupura, Rahim Yar Khan, Dera Ghazi Khan and Gujrat. Each context has 12 scenarios, with two records in each of six demonstration categories: theft, harassment, assault, robbery, road safety and property damage.

The city names provide broad presentation context only. Locality labels are generated `DEMO-AREA-01` through `DEMO-AREA-04`; they are not real neighbourhoods. All scenario descriptions and dates are generated. Coordinates are separately generated around approximate city-context anchors only to demonstrate a province-scale map. They are not incident coordinates, addresses or observed event locations.

## Safeguards

Every scenario is constrained to:
- `synthetic=true`, `evidence_tier=synthetic_test`, `publication_status=test_only`.
- Null source reference and confidence; no verification claim.
- Fictional `DEMO-AREA-*` locality and an explicit record disclaimer.
- A separate map row with its own fixed synthetic-coordinate disclaimer.

The two tables are `public.punjab_demo_scenarios` and `public.punjab_demo_map_points`. Both have RLS enabled. `anon` and `authenticated` receive SELECT only; seeding writes are performed through a server-side service-role script or the recorded SQL migration. The tables are not joined to `community_reports`, the moderator queue, scoring or prediction systems.

## Reproduction and connection

- Fixture: `src/data/synthetic-punjab-fixture.json`
- Generator: `scripts/generate-punjab-synthetic-dataset.mjs`
- Validator: `scripts/validate-punjab-synthetic-dataset.mjs`
- Supabase seeder: `scripts/seed-punjab-demo.mjs`
- Frontend: `/punjab-demo`
- Schema migration: `20261219164044_create_punjab_synthetic_demo_dataset.sql`
- Data migration: `20261219164140_seed_punjab_synthetic_demo_dataset.sql`

Run `npm run validate:punjab-demo` to check the committed fixture. Run `npm run seed:punjab-demo` only in a trusted server/local environment with `NEXT_PUBLIC_SUPABASE_URL` and server-only `SUPABASE_SERVICE_ROLE_KEY` configured. Never expose the service key to the browser or commit it.

## Permitted and prohibited use

Permitted: UI demonstration, filtering, map rendering, QA and pipeline development with persistent synthetic labels.

Prohibited: real-world crime totals, city rankings, safety scores, trend claims, public incident alerts, model training/validation or claims that any pin describes an actual event. This fixture is not an independent real-world Punjab safety dataset.
