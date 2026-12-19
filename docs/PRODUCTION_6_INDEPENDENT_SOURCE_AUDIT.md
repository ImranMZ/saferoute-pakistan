# Production 6 — Independent Source Audit

**Status:** Phase 1 protocol established; source-by-source web verification is blocked pending Browser Use credits. No source is approved for automated collection yet.
**Scope:** Lahore, Pakistan; 2024-12-19 through 2026-12-19.
**Policy:** Exclude all government and police websites, publications, datasets, portals, and formal information requests.

## Locked product decisions

- Pilot geography: Lahore only.
- Historical window: two years ending 2026-12-19.
- Map detail: locality-level only where supported by the source; otherwise city-level or non-mappable.
- Optimization: accuracy and traceability over volume.
- Collection cadence: daily discovery runs.
- Publication: human review required; daily collection does not mean automatic publication.
- Primary stream: independent media-reported incidents.
- Separate streams: SafePath community submissions and independent research. Do not merge their evidentiary meaning.

## Candidate source register — not yet approved

Candidates for evaluation:
1. Dawn — https://www.dawn.com/
2. The Express Tribune — https://tribune.com.pk/
3. The News International — https://www.thenews.com.pk/
4. Geo News — https://www.geo.tv/
5. ARY News — https://arynews.tv/

These are candidate publishers only. Their suitability, archive/search coverage for Lahore, article accessibility, RSS/API availability, automated access permissions, reuse terms, and historical completeness have not yet been verified. Do not infer that a publisher's general website permits bulk scraping or republication.

Research candidates to identify separately: independent university research, civil-society organizations, and NGOs publishing Lahore/Pakistan victimization or urban-safety studies. Research publications are contextual/aggregate inputs unless they explicitly document individual incidents; do not convert survey estimates into incident points.

## Phase 1 audit procedure

For each candidate, record:
- Publisher and canonical homepage.
- Exact search/archive/RSS/API URL and whether it is accessible without login.
- Whether Lahore-specific reporting can be filtered by date, locality, and category.
- Evidence of coverage during the full two-year period; identify gaps.
- Article-level publication date and incident date availability.
- Location granularity actually present in articles.
- Access constraints: robots rules, rate limits, paywall, anti-bot controls, terms of use, copyright and syndication restrictions.
- Whether automated discovery, metadata extraction, and storage are permitted; record source terms URL and review date.
- Extraction method, failure modes, and a small manually reviewed sample.
- Decision: accepted, conditional, contextual-only, or rejected, with rationale.

No bulk collection should begin until access and reuse constraints are assessed. Prefer permitted RSS/search feeds, publisher search, licensed APIs, or manual research over bypassing access controls. Do not circumvent paywalls, CAPTCHAs, login controls, robots restrictions, or rate limits.

## Proposed collection architecture

1. Daily scheduler creates a collection run.
2. Source adapters discover candidate article URLs using permitted interfaces.
3. Fetch only permitted pages/metadata; retain canonical URL, publisher, publication timestamp, retrieval timestamp, and terms snapshot/reference.
4. Extract factual metadata into private candidates: incident date/precision, city, locality phrase, source-native category, short factual summary, article URL, and extraction confidence.
5. Deduplicate using normalized URL, publisher canonical ID, headline similarity, incident date/category/locality, and human merge review. Syndicated copies count as one underlying report unless independently reported.
6. Human review checks that the article actually describes an incident, distinguishes allegation from established fact, validates date and locality, checks sensitive content, and approves/rejects/requests correction.
7. Publish only approved, privacy-minimized records. Preserve source attribution and evidence trail without republishing copyrighted article text.
8. Track searched sources, date ranges, failures, and known coverage gaps so an empty locality is never represented as safe.

## Incident record contract

Required:
- internal incident ID
- normalized category and source-native category
- incident date or date range plus precision
- city = Lahore only when supported
- locality text and locality confidence/precision
- source ID, canonical article URL, publisher, publication date, retrieval date
- evidence type = media report
- verification status and reviewer rationale
- duplicate cluster ID / relationship
- privacy review and public-location generalization level

Optional:
- coordinates only when independently supported by the source and safe to publish; store source precision and display precision separately.
- multiple independent source references for one event.

Prohibited in public records:
- victim/suspect names, phone numbers, CNICs, private addresses, faces, raw evidence, unsupported coordinates, speculative motive, and unverified accusations stated as fact.

## Status and evidence semantics

- unreviewed: private candidate only
- media_reported: a credible publisher reported the event; not equivalent to independently confirmed
- corroborated: at least one genuinely independent source supports the same event; syndicated copies do not count
- disputed: credible sources materially conflict
- rejected: duplicate, out of scope, unsupported, unsafe, or otherwise unsuitable

Keep confidence separate from verification status. Confidence describes completeness/quality of the available evidence, not whether an allegation is true.

## Daily operating controls

- Daily discovery; bounded rate limits and backoff.
- Idempotent ingestion; never create duplicate rows on reruns.
- Per-source coverage and failure telemetry.
- Retry transient failures only; stop on access-denied or policy restrictions.
- Human review queue; no automatic public publishing.
- Correction/withdrawal process and immutable review history.
- Monitor source terms and access policies; suspend an adapter if permission is unclear or changes.

## Pilot acceptance gates

Before building source-specific adapters or importing historical batches:
1. At least one independent publisher has a verified, permitted and repeatable discovery method.
2. Exact article samples demonstrate Lahore coverage and usable incident dates.
3. Locality-level precision is demonstrated rather than assumed.
4. Terms/access review supports the intended metadata extraction and retention.
5. Human review protocol and duplicate rules are testable.
6. No private/sensitive personal data is required to publish a useful record.

If the audit finds only city-level information, retain it as city-level and do not plot locality markers. If a source does not permit automated collection, use a permitted manual workflow or exclude it.

## Phase 1 execution note — 2026-12-19

A read-only Browser Use source-audit attempt was initiated but could not run: the Browser Use project returned `insufficient_credits`. No source websites were inspected in that attempt, and no publisher has been marked verified or approved. This is an infrastructure/access blocker, not evidence that the sources are unsuitable.

Next action: restore Browser Use research capacity or use another permitted research route, then complete the source-by-source evidence register above. Until then, no automated scraping, bulk import, schema creation, or public incident publication is authorized.
