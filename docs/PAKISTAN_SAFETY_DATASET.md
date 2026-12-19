# SafePath Independent Safety Dataset — Production 6

**Status:** Independent-source strategy approved; Phase 1 source audit protocol documented. Source-by-source verification is pending. No incident data has been imported or published.

## Locked scope and decisions

- Pilot: Lahore, Pakistan.
- Historical window: 2024-12-19 through 2026-12-19.
- Map precision: locality-level only where directly supported; city-level where that is all the source supports; otherwise not mappable.
- Optimization: accuracy, traceability, and privacy over record volume.
- Collection cadence: daily discovery and extraction where permitted.
- Publication: human review required; no automatic publication.
- Primary source class: independent media and journalism.
- Supporting source class: independent university, NGO, and civil-society research.
- Separate stream: SafePath community submissions.
- Explicit exclusion: government and police websites, publications, datasets, portals, and formal government information requests. Do not use them as collection sources or fallback sources.

## Non-negotiable rules

1. Never fabricate, infer, extrapolate, or geocode an incident beyond what its source supports.
2. Preserve provenance: publisher, canonical URL/document identifier, publication date, retrieval date, source locator, and terms/access assessment.
3. Keep individual media-reported incidents separate from aggregate research, surveys, and community submissions.
4. A media report is not automatically a confirmed crime. Label allegations and claims accurately.
5. Syndicated copies of one story do not count as independent corroboration.
6. Preserve temporal and spatial precision. Approximate locations remain approximate.
7. Public outputs must not reveal victim identities, private addresses, sensitive evidence, or unsafe exact locations.
8. Missing records or low coverage mean unknown, not safe.
9. Do not calculate or display area safety scores in this production.
10. Keep unreviewed candidates private; publish only after source, duplicate, location, privacy, and quality checks.
11. Respect source terms, copyright, privacy requirements, robots rules, rate limits, and access controls. Never bypass paywalls, CAPTCHAs, login controls, or other restrictions.
12. Maintain a reversible audit trail for discovery, import, correction, rejection, publication, and withdrawal.

## Separate data domains

### A. Media-reported incidents

One record represents one distinct reported event, not one article. Multiple independent reports may be linked to the same event. Required metadata includes:
- Internal incident ID.
- Normalized category and source-native category.
- Incident date/date range and precision.
- City and locality only as supported by the source.
- Publisher, canonical source URL, publication date, retrieval date.
- Evidence type = media report.
- Verification status, confidence rationale, reviewer and review timestamps.
- Duplicate cluster/relationship and public location-generalization level.

Do not put victim/suspect names, phone numbers, CNICs, private addresses, faces, raw evidence, or unsupported accusations in public records.

### B. Independent research

Store research publications, survey findings, methodology, sample, geography, period, definitions, and caveats separately. Aggregate survey findings must never be converted into individual incident points. Contextual research may inform interpretation, not fabricate incidents.

### C. Community submissions

Keep existing SafePath user-submitted reports in their existing reporting/moderation domain. They are not media-reported historical incidents and must not be silently merged with them.

## Source registry and approval

Candidate publishers for Phase 1 evaluation:
- Dawn — https://www.dawn.com/
- The Express Tribune — https://tribune.com.pk/
- The News International — https://www.thenews.com.pk/
- Geo News — https://www.geo.tv/
- ARY News — https://arynews.tv/

These are candidates only, not approved integrations. Verify exact search/archive/RSS/API routes, Lahore coverage, two-year historical completeness, article accessibility, incident-date and locality detail, robots rules, rate limits, terms, copyright, syndication and permitted metadata extraction before collection.

Also investigate independent university, NGO and civil-society research. Do not treat any candidate as suitable merely because its homepage is public.

For every source, record canonical URL, source type, geography/period, material type (incident-level, aggregate, contextual), publication/retrieval dates, terms/access status, format, methodology, coverage gaps, reliability rationale, reviewer, and approval decision.

## Collection and review workflow

1. Daily scheduler creates a collection run.
2. Source adapters discover candidate URLs through permitted interfaces.
3. Fetch only pages/metadata that source terms and access controls permit.
4. Extract candidate facts into private staging.
5. Normalize categories, dates, locality phrases and canonical URLs.
6. Deduplicate by canonical URL, publisher identifiers, headline similarity, date/category/locality and manual merge review. Syndicated copies are not independent corroboration.
7. Human reviewer checks source, event relevance, date, locality, category, allegation wording, duplicate links, privacy and terms.
8. Publish only approved, privacy-minimized records with attribution and coverage caveats.
9. Track which sources/date ranges/localities were searched and any failures. Never infer safety from an empty result.

Daily collection does not mean daily publication. No automatic publication of unreviewed records.

## Verification and confidence

Statuses:
- `unreviewed`: private candidate only.
- `media_reported`: a publisher reported the event; not equivalent to independently confirmed.
- `corroborated`: at least one genuinely independent source supports the same event.
- `disputed`: credible sources materially conflict.
- `rejected`: duplicate, out of scope, unsupported, unsafe, or otherwise unsuitable.

Confidence is a separate assessment of evidence completeness and quality. It must not be represented as a determination of guilt or truth.

## Geographic precision

- City-level: display only at city level.
- Locality-level: display a generalized locality marker only when the source explicitly supports that locality and it is safe to show.
- More precise source location: apply a privacy generalization before public display; do not expose private addresses or sensitive points.
- Unknown/ambiguous locality: retain for non-map analysis or exclude from public map.
- Coordinates must never be guessed from a locality name. Record source precision and display precision separately.

## Proposed database boundary

Use private staging for collection runs and candidates. Publish only reviewed records through read-only public-facing tables with explicit SELECT grants and RLS restricted to published rows. No browser client writes to dataset tables. Curator/import operations must be server-side and narrowly privileged; never expose a Supabase service-role key.

Proposed logical entities:
- `safety_sources`
- `safety_incidents`
- `safety_incident_sources` (many-to-one source links for corroboration and attribution)
- `safety_research_publications`
- `safety_research_statistics` (aggregate findings, not incident points)
- `safety_coverage`
- `private.safety_collection_runs`
- `private.safety_candidates`
- `private.safety_review_events`

Do not create physical tables, grants, or RLS policies until Phase 1 establishes at least one suitable source and the source-specific data contract is approved.

## Phase 1 source audit and acceptance gates

For each candidate source, verify:
- Exact search/archive/RSS/API URL and unauthenticated accessibility.
- Lahore coverage and coverage across the full two-year window.
- Incident date versus publication date availability.
- Actual locality-level precision in article samples.
- Access restrictions, robots rules, rate limits, terms, copyright and syndication limitations.
- Whether automated discovery, metadata extraction, storage and attribution are permitted.
- Reproducible retrieval method and small manually reviewed article sample.
- Known reporting bias, omissions and reliability limitations.

Decision per source: accepted, conditional, contextual-only, or rejected, with rationale. If only city-level information is supported, retain city-level information; do not invent locality points. If automation is not permitted, use a permitted manual workflow or exclude the source.

## Lahore pilot exit criteria

- At least one accepted independent source with documented permitted, repeatable retrieval.
- Source-specific extraction mapping and test fixtures.
- Demonstrated Lahore coverage, dates and actual geographic precision.
- Tested category normalization and duplicate handling.
- Human review protocol and audit history.
- Privacy and copyright/access review passed.
- Coverage and limitations statement published alongside any map layer.
- Tests prove anonymous/authenticated users can read only approved public fields/rows and cannot write to or inspect staging/review data.

## Phase 1 execution status — 2026-12-19

- Independent-source strategy and locked product decisions are documented in `docs/PRODUCTION_6_INDEPENDENT_SOURCE_AUDIT.md`.
- Candidate publishers have been identified but not verified or approved.
- A read-only Browser Use audit attempt failed before navigation because the Browser Use project returned `insufficient_credits`. No source websites were inspected in that attempt.
- No automated scraping, bulk import, physical dataset schema creation, or public incident publication has occurred.
- Next action: complete the source-by-source evidence audit using an available permitted research route. Do not treat the Browser Use credit blocker as evidence about source suitability.


## Alternative research and dataset-generation method

Browser automation is not a prerequisite for Production 6. Use the following evidence tiers, each stored and displayed separately:

1. **Observed media records:** individual events explicitly described in independently published media. Require article-level provenance and human review.
2. **Research-derived aggregates:** findings from independent academic, NGO, university, and civil-society studies. Preserve study population, sample size, sampling method, geography, field dates, definitions, uncertainty, and limitations. Never convert an aggregate rate into individual incident points.
3. **Modelled estimates:** optional locality/time-period estimates only after an adequate representative observed dataset and defensible covariates exist. Publish as estimates with confidence/uncertainty intervals, model version, training-data period, validation results, and known bias. Do not label them as recorded crime or confirmed incidents.
4. **Synthetic test data:** generated fictional records for development, QA, demos, and load testing only. Mark every row `synthetic=true`, use fictional IDs and clearly fictionalized locations, keep it out of production incident tables and all real-world analytics, and visibly label demo environments.

### Research without Browser Use

- Conduct structured literature reviews from known bibliographic metadata, user-provided papers, accessible publisher pages, university repositories, and research indexes where available.
- Accept source documents supplied by the project team and extract structured facts with page/section citations.
- Use manual article research when automated retrieval is not permitted.
- Maintain a source ledger with retrieval route, exact document/article reference, date, geography, methodology, access/reuse assessment, and evidence tier.
- Where a source cannot be independently inspected, mark it unverified; do not invent citations, article records, source coverage, or data values.

### Prediction guardrails

Do not generate locality crime-risk rankings or safety scores from news counts alone. News coverage is affected by editorial selection, repeat coverage, urban population, access, and reporting bias. Before any modelling:
- Establish sufficient observed data and documented coverage by locality and month.
- Separate event counts from reporting volume.
- Evaluate under-reporting and source selection bias.
- Use temporal holdouts and out-of-sample validation.
- Report uncertainty and suppress estimates for sparse localities.
- Never infer individual incidents, exact locations, or personal risk from an aggregate model.
- Describe outputs as exploratory estimates, not forecasts or facts.

### Synthetic dataset policy

Synthetic records may be generated now to test schemas, map rendering, filters, moderation queues, and analytics behavior. They must be stored in a dedicated development/test namespace or fixture files, never mixed into production tables. Use conspicuous labels and fictional localities or coarse non-real geometry; do not attach invented events to real homes, streets, victims, or named individuals. Synthetic data must not be used to train or validate a real-world crime prediction model.

### Revised execution path

1. Build the evidence-tier and source-ledger templates.
2. Prepare a synthetic Lahore-shaped test fixture with fictional events and clear synthetic flags for UI/backend testing only.
3. In parallel, perform independent research review using accessible papers and manually inspected articles; log every source and evidence limitation.
4. Once real observations are sufficient, assess whether locality-level descriptive statistics are defensible.
5. Only later consider a validated model; no crime prediction feature is in scope for the initial pilot.


## Synthetic fixture execution — 2026-12-19

- Added public transparency page: `/data-methodology`, linked from the main map navigation.
- Added reproducible deterministic generator: `scripts/generate-synthetic-dataset.mjs`.
- Generated 48 Lahore-context QA records at `src/data/synthetic-lahore-fixture.json`.
- All records are marked `synthetic: true`, `evidence_tier: synthetic_test`, and `publication_status: test_only`; source and coordinates are null and locality labels are fictional DEMO-ZONE values.
- Fixture is a version-controlled development asset only. It has not been imported into Supabase or connected to the public incident feed.
- The category allocation and date distribution are artificial test-design choices, not observed counts, prevalence, locality claims, or a crime model.
- GitHub Actions CI passed on commit `59c8d58f069f3aab17485f7b480d07f0aed46f92` on 2026-12-19; the workflow validates the fixture, runs ESLint, and builds the production app. No real-world incident collection or source verification is implied by this fixture.
