# SafePath — Current implementation status

**Last updated:** 2026-12-19  
**Repository:** `ImranMZ/saferoute-pakistan` · **Branch:** `master`

> This is the canonical working status. Read this before starting another task. Do not repeat items marked complete; update this file when work changes.

## Executive status

SafePath has a working application foundation and a protected Vercel production deployment. The project is **not yet approved for unrestricted public-safety launch**. Full authenticated browser acceptance, designated moderator authorization tests, provider behavior, Mapbox origin restrictions, accessibility and final release sign-off remain open.

## Completed implementation — do not rebuild

### Production 1 — foundation
- Next.js 15 / React 19 / TypeScript application, GitHub repository, GitHub Actions CI and Vercel integration.
- Supabase project provisioned and application clients/session handling integrated.
- Public browser environment variables documented; no service-role key committed.
- Deployment protection remains enabled.

### Production 2 — community reporting
- Community report submission and private evidence foundation implemented.
- Moderation lifecycle and owner/privacy controls are in the application/database.
- End-to-end browser and authorization acceptance remains pending.

### Production 3 — moderation and verification
- Moderator roles, review checklists, evidence access controls, recusal/conflict handling, escalation and audit foundations implemented.
- Private moderation audit tables use RLS with no client policies/direct client access (deny by default).
- Real moderator identity has not been designated; role-based acceptance tests remain pending.

### Production 4 — route planner
- Place search and route planner integrated with the configured OpenStreetMap routing provider for car, foot and bike.
- Mapbox is used for map display, not directions.
- Live provider responses and browser route workflows remain unverified.

### Production 5 — SOS and trusted contacts
- Owner-scoped trusted contacts and consent-based, user-initiated location sharing implemented.
- SOS does not send automatic SMS, dispatch responders or place emergency calls.
- Browser permission, CRUD and signed-in acceptance tests remain pending.

### Production 6 — frontend/data transparency
- Public `/data-methodology` page added and linked from main navigation.
- Deterministic 48-record fictional Lahore-context fixture created (seed `6202619`), with 6 deliberately allocated test categories, fictional DEMO zones, no coordinates and no source articles.
- Generator and validator added; validator runs in GitHub Actions with lint and production build.
- Fixture is explicitly synthetic/test-only and is not imported into Supabase or connected to the public incident feed.
- Evidence tiers, source acceptance criteria, privacy/access controls, provenance, human review, duplicate handling and prediction guardrails documented.
- GitHub Actions run for commit `59c8d58f069f3aab17485f7b480d07f0aed46f92` passed (fixture validator, ESLint, Next.js production build).
- Production 6 synthetic/transparency implementation is complete.

### Production 6 — real dataset boundary (not complete)
- No independent publisher or research source has been inspected and approved.
- No real Lahore incidents or research papers have been collected, verified, imported or published.
- No daily collection scheduler/source adapter is active.
- No physical safety dataset schema/tables were created; intentionally gated on source approval.
- Government/police sources are excluded by project decision.
- Do not fabricate source references, incidents, coverage, coordinates or crime statistics. No locality scores or prediction from synthetic data/news counts.

### Production 7 — backend source and live-database audit (in progress)
- Reviewed the implemented API routes for place search, route calculation and privileged moderator evidence access; reviewed report, my-reports, trusted-contact and moderation UI data flows.
- Live Supabase inspection confirmed RLS is enabled on all inspected public/private application tables.
- Confirmed report ownership checks, report-bound evidence upload policies, private evidence bucket (5 MB; JPEG/PNG/WebP/PDF), report-specific moderator access checks, recusal-aware evidence/review access, and owner-scoped trusted-contact/saved-item policies.
- Confirmed moderation audit tables have no direct client policies and no client grants; this is intentional deny-by-default behavior.
- Supabase security/performance/health checks returned no warning or critical findings. Three informational no-policy findings relate to private audit tables and are intentional. Unused-index notices are informational.
- **Security fix applied and verified:** `public.saved_items` had excess authenticated privileges (`TRUNCATE`, `REFERENCES`, `TRIGGER`) in its live ACL. Revoked all table privileges from `anon` and `authenticated`, then re-granted only `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to authenticated. Re-query confirmed the three excess privileges are now false. Matching migration: `supabase/migrations/20261219152641_restrict_saved_items_table_privileges.sql`. GitHub commit: `9477b189eaa35a368582ce2590a31a73a0f1dbdc`.
- **Migration-history mismatch found:** live Supabase migration versions for `create_private_saved_places_and_routes` and `optimize_moderation_rls_and_foreign_key_indexes` are `20261219104004` and `20261219104652`, while the repository filenames use `20261219110000` and `20261219115000`. Names correspond, but version identifiers differ. Reconcile before any future migration push; do not blindly reapply these migrations.
- Place-search and route throttles are in-memory/per-instance only. They are best-effort controls, not a durable distributed rate limit. Provider behavior and abuse limits have not been live-tested.
- No real user or moderator permission tests have been performed. Live application tables currently contain no user/report/contact records. Do not create fake moderator identities or test data in production.

### Documentation added/updated
- `docs/PRODUCTION_6_CLOSEOUT.md` — Production 6 implementation and real-data acceptance boundary.
- `docs/PRODUCTION_6_SYNTHETIC_DATASET.md` — fixture details and handling.
- `docs/PRODUCTION_6_INDEPENDENT_SOURCE_AUDIT.md` — candidate register and source audit protocol (candidates remain unverified).
- `docs/PAKISTAN_SAFETY_DATASET.md` — evidence/data contract and safeguards.
- `docs/FINAL_CLOSEOUT_REPORT.md` — launch limitations and gates.
- `docs/IMPLEMENTATION_PLAN.md` — detailed historical implementation notes and roadmap.

## Remaining work — do not mark complete without evidence

### Production 5 acceptance
- [ ] Confirm production environment variables without exposing values.
- [ ] Restrict Mapbox public token to approved SafePath origins.
- [ ] Authenticated sign-in/session/sign-out browser tests.
- [ ] SOS and trusted-contact browser permission/CRUD tests.

### Production 6 real evidence (separate from synthetic implementation)
- [ ] Inspect at least one independent source via an accessible, permitted research route.
- [ ] Record exact documents/endpoints, retrieval date, access/reuse terms, coverage and geographic precision.
- [ ] Human-review a small source sample and approve a source-specific contract.
- [ ] Only after approval, design private candidate staging and permitted ingestion.
- [ ] Keep research aggregates, media reports, community reports and synthetic fixtures separate.

### Production 7 backend acceptance
- [x] Source-level review of current API routes, key UI data flows, live schema relationships, RLS policies, table grants and evidence bucket configuration.
- [x] Remove and verify excess `saved_items` table privileges; migration recorded in GitHub.
- [ ] Reconcile the two migration filename/version mismatches before any future migration push.
- [ ] Test report submission, evidence upload/download privacy and ownership with authorized real user accounts.
- [ ] Test moderator, ordinary-user and recused-moderator permissions with an authorized real moderator account.
- [ ] Test trusted-contact ownership and CRUD with real signed-in accounts.
- [ ] Test provider timeout, malformed response, upstream 429/5xx and actual rate-limit behavior.
- [ ] Replace or supplement per-instance in-memory provider throttles if production abuse protection is required.
- [ ] Complete authenticated browser acceptance; no such tests have been claimed as complete.
- [ ] Supabase currently has no deployed Edge Functions; add none unless a concrete server-side requirement is established.

### Production 8 release acceptance
- [ ] Route-by-route desktop and mobile end-to-end tests.
- [ ] Keyboard, focus, screen-reader, zoom/reflow and reduced-motion checks.
- [ ] Loading, empty, error and upstream-provider failure states.
- [ ] Security and performance review.
- [ ] Verify final production deployment corresponds to final reviewed commit.
- [ ] Record evidence and make explicit release decision.

## Current blockers and operating constraints

- Connected browser acceptance has been blocked by Vercel Deployment Protection. Keep protection enabled; do not bypass it or request credentials/cookies.
- Previous Browser Use source research attempt failed with `insufficient_credits`; no publisher websites were inspected.
- Vercel Hobby deployment/API quota is constrained. Use GitHub source review and CI first; batch changes and deploy only at meaningful release checkpoints.
- Never invent a moderator account or claim unperformed browser tests.
- No-data means unknown, not safe. SafePath is not emergency dispatch and does not guarantee safe routes.

## Efficient execution order

1. Reconcile migration version filenames against the live Supabase migration ledger without rerunning already-applied DDL.
2. Continue Production 7 source-level review and close only verified backend gaps; use GitHub CI and read-only database checks.
3. Complete Production 5/7/8 acceptance when authorized browser access and real test identities are available.
4. Continue real-data source audit only when an accessible, permitted research route is available.
5. Batch final documentation and code changes; deploy once at a deliberate release checkpoint.

## Documentation index

- [Implementation plan](IMPLEMENTATION_PLAN.md)
- [Final closeout report](FINAL_CLOSEOUT_REPORT.md)
- [Production 6 closeout](PRODUCTION_6_CLOSEOUT.md)
- [Independent source audit](PRODUCTION_6_INDEPENDENT_SOURCE_AUDIT.md)
- [Dataset policy](PAKISTAN_SAFETY_DATASET.md)
- [Synthetic fixture details](PRODUCTION_6_SYNTHETIC_DATASET.md)
