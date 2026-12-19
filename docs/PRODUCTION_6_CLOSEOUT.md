# Production 6 — Closeout and acceptance status

**Review date:** 2026-12-19  
**Real-data pilot:** Lahore, Pakistan  
**Presentation dataset:** 12 Punjab city/district contexts  
**Decision:** Synthetic-data and transparency implementation is complete. Real-world dataset acquisition is explicitly not approved for launch because no independent source has yet passed source-level verification.

## Completed in this production

- Locked the pilot to Lahore and the historical window 2024-12-19 through 2026-12-19.
- Defined locality-level mapping only when directly supported by a source; otherwise retain city-level or non-mappable precision.
- Defined independent-media incident records, research aggregates, community submissions, modelled estimates, and synthetic fixtures as separate evidence classes.
- Documented source acceptance, provenance, duplicate handling, human review, privacy, copyright, access-control, coverage, and withdrawal requirements.
- Published the public transparency page at `/data-methodology`, linked from the main navigation.
- Generated a deterministic 48-record Lahore-context test fixture using seed `6202619`.
- Added a reproducible generator and CI validator. The validator checks record count, unique IDs, category allocation, synthetic/test-only flags, fictional locality labels, null sources and coordinates, verification status, disclaimers, and the pilot date window.
- Kept the JSON fixture in the version-controlled source tree and mirrored its 48 scenarios into a dedicated read-only Supabase demo table, separate from community reports and moderation.
- Added a separate read-only Supabase demo-map-points table with 48 generated Lahore-viewport coordinates. The home map uses these only after the user explicitly enables the synthetic demo overlay; each marker is labelled generated/demo-only. They are not real incident locations.
- Extended the presentation-only synthetic dataset to Punjab: 144 generated scenarios across 12 city/district contexts and 144 separate illustrative map points. Added separate read-only Supabase tables, recorded schema/seed migrations, deterministic generator, CI validator/reproducibility check, server-side seeder and the Supabase-backed `/punjab-demo` explorer. City labels are context only; localities are fictional `DEMO-AREA-*`; generated points are not incident locations.
- Live Supabase data checks confirm all 144 Punjab scenarios and map points are present, marked synthetic, and readable by `anon` under SELECT-only grants and RLS. This is a data/schema check, not frontend/browser acceptance.
- Added explicit statements that missing data means unknown, not safe, and that the fixture must not be used for real-world risk scoring or prediction.

## Validation evidence

The Lahore fixture CI baseline passed on commit `59c8d58f069f3aab17485f7b480d07f0aed46f92`. The Punjab extension adds deterministic regeneration and a dedicated validator to CI; the latest run is tracked in `docs/CURRENT_STATUS.md`.

## Not completed — real-world evidence gate

- Candidate publishers and research organizations remain candidates, not approved sources.
- No publisher archive, RSS/API endpoint, terms of use, robots policy, automated access permission, Lahore coverage, or locality precision has been verified in this project.
- The attempted Browser Use audit could not start because the research project returned `insufficient_credits`; no websites were inspected.
- No real incident articles or research papers have been independently reviewed and entered into a source ledger.
- No real incident records have been collected, human-reviewed, imported, or published.
- No daily collection scheduler or source adapter is active.
- No physical safety-dataset tables were created. This is intentional until a source and data contract pass the acceptance gate.

## Why the real-data gate remains closed

Creating or filling a dataset without inspectable source documents would fabricate provenance and could mislead users about crime, location, and personal safety. Public homepages and publisher names are not proof of permission to scrape, historical completeness, or locality-level evidence. No synthetic or modelled record may be substituted for an observed incident.

## Remaining gate to unlock real-data collection

1. Inspect at least one independent publisher or research source through an accessible, permitted route.
2. Record exact documents/endpoints, retrieval dates, source terms/access assessment, coverage period, and evidence quality.
3. Review a small sample manually and confirm incident-date and location precision.
4. Approve a source-specific data contract and private staging/review process.
5. Only then implement a permitted ingestion adapter, database schema, human review, and publication controls.

## Release boundary

Production 6's **Lahore and Punjab synthetic presentation fixtures, generators, validators, Supabase demo tables, and public methodology disclosures are implemented**. Production 6's **real-world safety dataset for Lahore or Punjab is not complete and must not be represented as available**. Keep safety analytics in an unavailable/unknown state; do not display crime counts, locality scores, risk rankings, or predictive claims from this fixture.
