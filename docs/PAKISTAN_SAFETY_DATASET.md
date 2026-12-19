# Pakistan Safety Dataset — Production 6

**Status:** architecture and governance design in progress. No incident data has been imported or published.

## Purpose

Build a traceable, geographically organized dataset of documented safety incidents and official aggregate statistics for SafePath. Begin with a Lahore pilot only after source availability, licensing, granularity, and methodology have been verified. Expand to other cities only when the same quality gates can be met.

## Non-negotiable data rules

1. Never fabricate, infer, extrapolate, or geocode an incident beyond what its source supports.
2. Preserve source provenance for every record: publisher, source URL/document identifier, publication date, retrieval date, source page/row where possible, and licence/terms assessment.
3. Keep incident-level records separate from aggregate statistics. A city-wide annual total is not a set of individual incident locations and must never be plotted as individual incidents.
4. Preserve temporal and spatial precision. Unknown dates stay unknown or as a source-supported date range; approximate locations remain approximate.
5. Public map output must not reveal victim identities, private addresses, sensitive evidence, or exact locations where that creates risk.
6. A missing record, missing source, or low-coverage area is unknown, not safe.
7. Do not calculate or display an area safety score during this production. No score until coverage, completeness, source bias, recency, and methodology are independently validated.
8. Keep unreviewed imports private. Publish only records that pass documented source, duplicate, location, privacy, and quality checks.
9. Retain a reversible audit trail for every import, correction, rejection, publication, and withdrawal.
10. Respect source terms, copyright, privacy law, and data minimization. Store only what SafePath is permitted and needs to retain.

## Dataset domains

### Reference geography
- Canonical cities and administrative districts.
- Locality/neighbourhood labels only when they can be tied to a credible boundary or source description.
- Geometry provenance and geographic precision must be recorded; do not invent neighbourhood polygons or centroid incident locations.

### Source registry
Each source should record:
- Stable source identifier, publisher, title, source type, canonical URL/document reference.
- Geography and period covered.
- Whether the material is incident-level, aggregated, or contextual research.
- Publication date, retrieval date, licence/terms status, source format, and methodology notes.
- Reliability assessment with rationale and reviewer; a source tier is not a claim that every record is accurate.

### Incident-level records
Candidate fields:
- Stable internal ID and source record reference.
- Category and optional source-native category.
- Date/time or bounded date range, with precision and timezone where known.
- City/district/locality as supported by source.
- Optional coordinates only where the source supports them; coordinate precision and display generalization recorded separately.
- Source ID, source locator (page/table/row), verification status, confidence rationale, review status, and timestamps.
- No victim names, phone numbers, CNICs, private narratives, or raw evidence in the public dataset.

### Aggregate statistics
Separate records for counts/rates published by official sources:
- Metric name and definition, value/unit, period, geography and geographic level.
- Numerator/denominator and rate basis where provided.
- Source ID and source locator, methodology, caveats, and revision history.
- These statistics must be displayed as aggregate statistics, never converted into invented incident points.

### Coverage and import audit
- Import batches capture source, importer/process, retrieval date, file/document checksum where applicable, row counts, validation counts, and status.
- Coverage records describe which geography and time periods were actually searched or supplied by a source, known omissions, and last review date.
- Candidate rows remain private until accepted; rejected/duplicate candidates retain reason codes in the audit trail.

## Proposed database boundary

Use a private staging area for import batches and candidate records. Keep the publishable dataset in read-only public-facing tables with explicit SELECT grants and RLS limited to published records. No browser client writes to dataset tables. Curator/import writes must be server-side and narrowly privileged; never expose a Supabase service-role key.

Proposed logical entities:
- safety_cities, safety_districts
- safety_sources
- safety_incidents (incident-level only)
- safety_statistics (aggregate only)
- safety_coverage
- private.safety_dataset_imports
- private.safety_incident_candidates
- private.safety_statistic_candidates
- private.safety_dataset_review_events

The final physical schema, grants, RLS policies, and indexes will be created only after the source audit and data-contract review. Public tables must not be treated as writable merely because they are in the public schema.

## Category taxonomy (initial proposal)

- Robbery / snatching
- Theft
- Assault / violent crime
- Harassment / public-space safety
- Burglary
- Vehicle theft
- Other documented safety incident

Preserve the source-native category alongside SafePath's normalized category. Do not force an ambiguous source classification into a more specific category.

## Source acceptance workflow

1. Discover the original publisher and source document, not just a secondary article.
2. Confirm the material is publicly accessible and identify its licence/terms and reuse restrictions.
3. Classify it as incident-level, aggregate, or contextual.
4. Record geographic and temporal granularity, definitions, known coverage gaps, and revisions.
5. Assess source reliability and likely reporting/recording bias; explain the rationale.
6. Build a small dry-run import in private staging; validate schema, duplicates, date parsing, geography, coordinate precision, and privacy.
7. Human review of ambiguous or sensitive records.
8. Publish only approved records and show source attribution, coverage, and last-updated date.

## Lahore pilot — exit criteria

The pilot is not complete merely because a table exists. It must have:
- At least one accepted primary source with documented reuse terms and a reproducible retrieval method.
- A source-specific mapping specification and reproducible import process.
- Separate handling for incident-level data and aggregate counts.
- Validated date, geography, category, duplicate, and privacy checks.
- An explicit coverage statement and known limitations.
- No public records until reviewed and approved.
- Tests proving that anonymous/authenticated clients can only read published fields/rows and cannot write or inspect staging/audit records.

If no suitable incident-level source is available, do not manufacture a point dataset. The pilot may begin with transparently labelled aggregate official statistics, while incident-level data remains unavailable.

## Source discovery register

The following are discovery targets, not yet accepted datasets. Their current availability, granularity, licensing, and download formats must be checked against the actual source material before importing anything:
- Punjab Police official publications and statistics.
- Lahore Police official public notices, reports, and statistics.
- Punjab Bureau of Statistics publications.
- Pakistan Bureau of Statistics publications.
- Punjab Government open-data/catalogue resources.
- Credible institutional research where original official data is unavailable.

News reporting may help locate an original source or corroborate an event, but must not silently be treated as an official incident database. Any use of secondary reporting requires its own documented methodology and explicit lower-confidence label.

## Production 6 delivery sequence

1. Source audit: verify original sources, formats, terms, time coverage, and geographic precision.
2. Data contract: finalize category taxonomy, incident-vs-aggregate separation, source and coverage metadata.
3. Secure schema: private staging + read-only published tables; grants, RLS, indexes, and tests.
4. Lahore pilot import: one source at a time, dry-run first, duplicate and privacy review.
5. Quality report: counts by source/status/period/geography, missingness, limitations, and reproducibility.
6. Admin workflow: controlled import review and publication/withdrawal audit.
7. Exit review: approve or reject expansion to Karachi and other cities.

## Current verified state

- The Supabase project currently contains community-report, moderation, profile, saved-item, and trusted-contact tables; no dedicated safety dataset tables were found during the initial read-only schema inventory.
- Existing community reports are private user-submitted observations and are not the same thing as official/historical dataset records. Do not merge them into the official dataset.
- No crime incident records have been generated, seeded, or published.
- Supabase current guidance distinguishes object grants from RLS row policies; new public tables require deliberate API grants. See [Securing your API](https://supabase.com/docs/guides/api/securing-your-api), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), and [Database migrations](https://supabase.com/docs/guides/deployment/database-migrations).
