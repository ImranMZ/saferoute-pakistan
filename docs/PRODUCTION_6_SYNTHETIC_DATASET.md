# Synthetic dataset fixture — Production 6

**Status:** Initial development/QA fixture generated. It is not real-world evidence and is not approved for production.

## Fixture details
- File: `src/data/synthetic-lahore-fixture.json`
- Reproducible generator: `scripts/generate-synthetic-dataset.mjs`
- Version: 1.0.0
- Records: 48
- Seed: 6202619
- Geography: Lahore is a test context only; locality labels are fictional DEMO-ZONE identifiers.
- Dates: artificial test dates in the locked pilot window.
- Coordinates: always null.
- Sources: none; no article, police, government, or community source is represented.

## Category allocation
- Theft: 12
- Harassment: 10
- Assault: 8
- Robbery: 6
- Road safety: 6
- Property damage: 6

These are deliberate test-case allocations, not observed counts, estimated prevalence, or a model of Lahore.

## Required handling
Every record has `synthetic: true`, `evidence_tier: "synthetic_test"`, `publication_status: "test_only"`, a fictional zone, null coordinates, null source, and an explicit disclaimer. Do not import this file into Supabase production tables, combine it with real incident/community reports, display it as real crime data, use it for safety scoring, or train/validate real-world crime prediction models with it.

The website page at `/data-methodology` discloses this approach and the four evidence tiers. Any future demo using the fixture must retain a visible synthetic-data warning.
