# SafePath Implementation Plan

> **Status source:** See [CURRENT_STATUS.md](CURRENT_STATUS.md) first. It is the canonical, up-to-date record of completed work, outstanding acceptance gates and current blockers. This implementation plan contains historical execution notes; older status statements below may be superseded by the canonical status file.
>
> **Working rule:** the existing Figma file **SafeRoute Pakistan — Frontend Design** is the source of truth for the product UI. Preserve existing screens; add or adjust only targeted frames needed by implementation.

## Historical roadmap snapshot

The roadmap and execution notes below are retained as project history. For current completion status and next actions, use [the canonical status file](CURRENT_STATUS.md).

## Current production roadmap — updated 19 December 2026

| Production | Scope | Status | Remaining work |
|---|---|---|---|
| 1. Foundation | Repository cleanup, Next.js/TypeScript, styling, core architecture, GitHub/Vercel setup | **Complete** | No known foundation blocker |
| 2. Community reporting | Report submission, private evidence, review states and moderation foundation | **Implemented; final checks pending** | Integration and browser smoke tests |
| 3. Moderation and verification | Structured checklist, evidence access, audit trail, serious-case escalation, recusal, expiry/re-review, private audit RLS | **Implemented and security-hardened; not closed** | Real moderator and ordinary-user end-to-end authorization tests |
| 4. Route planner | Pakistan place search, driving/walking/cycling alternatives, map display, route selection | **Implemented; production deployment READY** | Verify live provider responses and browser workflows |
| 5. SOS and trusted contacts | Private trusted contacts, consent capture, manual location sharing and call links | **Foundation implemented; verification pending** | Browser-test contact CRUD and location-sharing permissions; design and implement any future opt-in alert delivery safely |
| 6. Remaining frontend | User-facing screens, admin overview, Scoring Lab and audit history | **In progress** | Continue remaining Figma-aligned desktop screens; mobile layouts follow desktop |
| 7. Backend completion | Remaining APIs, data integration, operational safeguards and security review | **Pending** | Complete integrations and backend verification |
| 8. Integration and release | End-to-end testing, accessibility, performance, security and release checks | **Pending** | Browser tests, resolve blockers and document release readiness |

**Data policy:** The Pakistan city-level crime intelligence dataset is deliberately deferred until the core frontend and backend are complete. Do not fabricate incidents, crime rates, live locations, safety scores, or imply that missing data means an area is safe.

## Current verified position

- Production 6: added a role-protected `/admin` overview with live counts derived only from reports visible to the authenticated moderator. It links to moderation, Scoring Lab and audit history; no fabricated metrics or public safety scores are shown. The initial Scoring Lab implementation CI run passed; the subsequent audit-log commits are still being validated.
- Production 6: implemented `/admin/scoring`, protected by the same authenticated moderator access check. It presents proposed evidence dimensions, source/data-readiness states and mandatory publication gates. It intentionally contains no fabricated map, score, sample weights or synthetic dataset; scoring controls remain disabled. Its initial GitHub Actions lint/build validation passed.

- Production 5 foundation: `trusted_contacts` is created with owner-only RLS and no anonymous access; the SOS page supports consent-confirmed contact management and user-initiated location sharing. This is not an automatic emergency notification service. The Supabase security advisor shows only the previously accepted INFO notices for the three private deny-by-default moderation audit tables.
- Home and route-planner SOS navigation now point to `/sos`; home place search now uses the same server-side Nominatim proxy as route search.
- Initial SOS deployment for commit `d20f124` failed type-checking because that build preceded the generated database type update. The subsequent `master` commit `01bbd1d` includes the type fix; its deployment must be checked separately. The Vercel deployment API subsequently returned a 402 Hobby quota limit (100 deployment API calls per 24 hours), so the latest code is committed but has not yet been redeployed.

- The latest route API correction is committed as `f1eea63f1fd93e350d748020723e900cf36b0a27`.
- The corresponding Vercel **production** deployment is **READY**. Production alias: [safepath-2024csf056-7681.vercel.app](https://safepath-2024csf056-7681.vercel.app).
- The route API now uses the OpenStreetMap community routing service paths for car, foot and bike. Mapbox is retained for map display, not Directions.
- Deployment readiness confirms the Vercel build completed; it does **not** prove that live third-party route responses or browser interactions have passed.
- The three private moderation audit tables have RLS enabled with no client policies or direct client grants. This is intentional deny-by-default access; privileged operations use private SECURITY DEFINER implementations through restricted RPC wrappers.
- There is no assigned moderator account yet. Do not invent or assign a moderator identity.

## Immediate next actions

1. Run production checks against the deployed route API for driving, walking and cycling, if the environment permits external requests; record provider limitations accurately.
2. Browser-test place search, route calculation, route switching, map drawing, swap and provider-error states. Do not mark these complete until actually tested.
3. When a trusted moderator account is designated, test moderator, ordinary-user and recused-moderator access, including evidence links, checklist decisions, escalation and audit records.
4. Production 5 foundation is implemented: private owner-scoped contacts, consent capture, manual browser location sharing and direct call links. Verify the deployed build and browser permissions before marking it complete; automatic SMS/alerts are not implemented.
5. Production 6 now includes a moderator-only Scoring Lab and moderation audit log. The audit page reads only the latest 100 authorized review records; private escalation, recusal and evidence-access logs remain inaccessible to this client interface. The audit-log CI run is pending.
6. Continue the remaining Figma-aligned desktop frontend and backend work. Build the city crime dataset only after these core tracks are complete.

---

## Step 1 — Foundation audit

### Repository baseline

- Repository: [ImranMZ/saferoute-pakistan](https://github.com/ImranMZ/saferoute-pakistan)
- Default branch: `master`
- Framework: Next.js 15 App Router
- UI runtime: React 19
- Language: TypeScript
- Styling: Tailwind CSS 3
- Existing CI: GitHub Actions lint and production build workflow
- Backend and maps: Supabase and Mapbox are provisioned/connected at the account level; application integration is not yet verified.

### Findings

- The previous `src/app/page.tsx` was a temporary static marketing page, not the Figma product UI.
- Its map artwork was illustrative and not live geographic or safety data.
- Supabase and Mapbox application clients were not yet implemented.
- No dependency lockfile was present in the repository tree at audit time.
- The existing UI is being replaced in code only; the Figma source remains read-only.

### Guardrails

- Do not add mock safety scores, fabricated incident data, or fake live locations.
- Use server-only access for privileged Supabase operations.
- Keep public browser configuration separate from secrets.
- Make each step a small, reviewable commit.

## Step 2 — Figma-to-code inventory

**Source file:** [SafeRoute Pakistan — Frontend Design](https://www.figma.com/design/6DnbXTuO8fkl2tIWrcR58e/SafeRoute-Pakistan-Frontend-Design)

Inspected read-only. No Figma nodes, styles, variables, or components were changed.

### Design system captured

- **Theme modes:** Night, Daylight, Cream & Teal (70 variables in the Theme collection).
- **Shape collection:** 9 variables.
- **Reusable components:** ScoreBadge (Safer, Moderate, Elevated, High), Button (Primary, Secondary, Danger, Ghost), and Chip (selected/unselected).
- **Display type:** Bricolage Grotesque.
- **Interface type:** Instrument Sans.
- **Urdu:** Noto Nastaliq with RTL layout; phone numbers and coordinates remain LTR.
- **Motion:** 120 ms fast, 240 ms base, 480 ms slow, 900 ms hero; reduced-motion behavior is specified.
- **Safety bands:** colour is always paired with a distinct icon and text label. SOS is deliberately plain and high-visibility.

### Screen inventory

- Mobile: guest landing, map home (Night/Daylight), route planner, trip mode, SOS, RideCheck, verification, explore, saved, reports, offline, and interaction states.
- Desktop & Admin: `7:2` desktop map home; `9:30` admin overview; `9:287` Scoring Lab; `11:106` moderation queue; admin review and moderation states.

### Safety notes

- Figma screens contain prototype/sample values and synthetic demo labels. Never represent them as live production safety data.
- No area score, incident count, route rating, or live status should be hardcoded as real data.
- No-data must not be presented as safe. Show data coverage, confidence, freshness, and methodology when real data is available.
- SOS location data requires strict privacy and access controls.

## Step 3 — Desktop-first frontend

**First target:** Figma node `7:2`, **09 · Desktop map home (Night)**.

### Scope

- Desktop-first workspace: 72px navigation rail, 400px area panel, and flexible map canvas.
- Preserve the Night theme tokens already in `globals.css`.
- Defer mobile screen implementation until the desktop experience is established; retain a basic narrow-screen layout.
- Mapbox is configured through `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`; no token is committed.
- The first map view is a geographic basemap only. Safety overlays and area scores remain absent until backed by reviewed data.

### Asset note

The supplied ZIP contains PNG screenshot references, not SVG source assets. Figma design context identifies vector assets, but those temporary asset URLs are not committed or used as runtime URLs. The implementation must not use the screenshot itself as a UI background.

### Checklist

- [x] Inspect desktop map Figma node `7:2` read-only.
- [x] Confirm screenshot reference and desktop-first scope.
- [x] Remove the temporary marketing homepage from the implementation target.
- [x] Align the workspace palette with the Figma cream-and-teal theme and switch the basemap to Mapbox Light.
- [x] Add Figma-aligned 24-hour clock, safety-factor rows, and nearby-area panel with honest no-data states.
- [ ] Complete local lint/build and visual comparison.
- [ ] Verify Mapbox configuration in a local browser.
- [ ] Verify responsive side-panel behavior and compare the live screen against Figma node `7:2`.

**Next action:** finish Mapbox setup and validate the desktop map workspace against the Figma reference.


## Deployment and integration checkpoint

- Vercel Hobby project `safepath` is linked to `ImranMZ/saferoute-pakistan`; production branch is `master`.
- Production URL: https://safepath-2024csf056-7681.vercel.app
- Public environment variables are configured in Vercel for production, preview, and development: `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `.env.example` lists the public variables only. No credentials or service-role keys are committed.
- Supabase project `SafePath` is healthy in `ap-south-1` (Mumbai), PostgreSQL 17. A read-only connection check succeeded.
- The minimal private `profiles` table and owner-only RLS policies are live. Email/password authentication UI is deployed; the user confirmed the Supabase Auth Site URL and production callback allow-list are configured.
- The current Mapbox public token has no URL restrictions. Restrict it to the SafePath Vercel hostnames (and any approved custom domain) before public launch.
- Production deployment is connected to the `master` branch. Deployment for commit `22ba1ef37bff20df3f71255a984fc855d0f6b1f6` is READY; the production home and `/login` endpoints both returned HTTP 200. Vercel reported no production runtime error logs in the inspected 30-minute window. This HTTP check does not prove client-side Mapbox tile rendering or interactive behavior.

**Next action:** complete Mapbox point-selection checks and test the deployed email/password account flow.


## Step 4 — Supabase foundation

- Added `@supabase/supabase-js` and `@supabase/ssr` for typed, cookie-aware clients.
- Added separate browser and server client factories; server sessions use Next.js cookies.
- Added Next.js middleware session refresh using `auth.getClaims()`. It does not treat an unverified cookie session as authorization.
- Added generated TypeScript database types for the public schema.
- Applied migration `20261218135111_create_private_user_profiles` to the SafePath Supabase project.
- The `profiles` table contains only user ID, optional display name, and timestamps. New auth users receive a profile row automatically.
- RLS is enabled. Authenticated users can select only their own profile and update only the display-name column. Anonymous access and client inserts are denied; profile creation is handled by a restricted database trigger.
- Verified database grants: anonymous SELECT denied; authenticated SELECT allowed; authenticated INSERT denied; display-name UPDATE allowed; ID UPDATE denied.
- No service-role or secret key is used by the application.

### Checklist

- [x] Add typed browser and server Supabase clients.
- [x] Add cookie session refresh middleware.
- [x] Apply the minimal profile migration.
- [x] Enable and verify owner-only Row Level Security and column-level grants.
- [x] Generate TypeScript database types.
- [ ] Pass GitHub lint and production build on the new commit.
- [x] Verify the deployed application after the new build completes.

**Next action:** finish CI verification, then implement the sign-in/sign-up experience against the existing Figma screens.

## Step 5 — Map foundation (desktop interaction)

- The desktop map now accepts a deliberate map click and places a marker at the selected coordinate.
- The selected point and its latitude/longitude are reflected in the area panel; no device geolocation is requested or collected.
- The map camera moves to the selected point. The basemap remains the only geographic layer; no safety overlay or score is fabricated.
- Mapbox remains responsible for basemap rendering. Address lookup uses OpenStreetMap Nominatim on explicit form submission, restricted to Pakistan and capped at five results. There is no keystroke autocomplete; the client enforces a minimum 1.1-second interval between requests.
- Search results include OpenStreetMap attribution. Selecting a result moves the existing map marker to its coordinates.
- The public Nominatim service is a community resource, not a guaranteed SLA. Keep traffic modest and comply with its usage policy; move to a self-hosted or contracted geocoder if SafePath grows.
- The map remains centered on Lahore initially. The selection interaction does not transmit the clicked coordinate to Supabase.

### Checklist

- [x] Configure the public Mapbox token in Vercel.
- [x] Add deliberate map-click selection and a selected-point marker.
- [x] Display selected coordinates without implying verified safety data.
- [ ] Restrict the Mapbox public token to the production and preview hostnames.
- [x] Add explicit-submit OpenStreetMap address lookup for Pakistan with attribution and request pacing.
- [ ] Verify map click behavior in the live browser and complete Figma visual comparison.

**Next action:** verify the search flow in production, then implement the desktop authentication experience against the existing Figma screens.


## Step 6 — Email and password accounts

**Decision:** Use email + password. Do not implement phone-number sign-in, SMS, phone OTP, or six-digit verification-code entry.

- [x] Add email/password sign-in and registration using Supabase Auth.
- [x] Add password confirmation and client-side validation.
- [x] Add the email confirmation callback route for Supabase PKCE links.
- [x] Add a map-workspace entry point to the account screen.
- [x] Keep the Figma source file unchanged.
- [x] Pass GitHub Actions lint and production build checks.
- [x] Deploy the implementation to Vercel production.
- [x] User confirmed the Supabase Auth Site URL and production callback URL allow-list are configured.
- [ ] Test a real registration, email confirmation, sign-in, and session persistence.
- [x] Add sign-out and profile/session UI to the workspace.

**Production URL:** https://safepath-2024csf056-7681.vercel.app

**Supabase Auth URL settings required:**
- Site URL: `https://safepath-2024csf056-7681.vercel.app`
- Additional Redirect URL: `https://safepath-2024csf056-7681.vercel.app/auth/callback`

The current sign-up flow uses Supabase's email confirmation link when email confirmation is enabled. This is not a phone OTP or SMS flow.


## Current continuation checkpoint

- Mapbox URL restriction was deliberately deferred to avoid blocking development. The existing public token remains configured; restrict it before public launch.
- Added workspace account status that reads the authenticated user from Supabase Auth, displays the signed-in email, and provides sign-out.
- The account status uses the existing browser Supabase client and auth-state listener; it does not add phone, SMS, or OTP authentication.
- Remaining account verification: test registration, email confirmation, sign-in, session persistence, and sign-out with a real account. The user confirmed the Site URL and callback allow-list are configured.
- Production verification checkpoint: deployment `22ba1ef37bff20df3f71255a984fc855d0f6b1f6` is READY; `/` and `/login` return HTTP 200; no runtime error logs appeared in the inspected 30-minute window. This is a server/HTTP check only, not a browser interaction test.
- Remaining map verification: check live Mapbox tile rendering, map click selection, address search, and responsive/Figma alignment in a real browser. Do not mark these complete based on HTTP responses alone.

## Latest production verification — 18 December 2026

- Production deployment for commit `03bbf010ebf4d6afa2ddc294162050ab40e82be9` is READY on Vercel; GitHub's Vercel status is successful.
- The production home page (`/`) and login page (`/login`) both return HTTP 200.
- The live home page does not render the missing-Mapbox-token fallback, confirming the public token is supplied to the client build. This does not prove that style tiles load or that map interactions work in a browser.
- The Mapbox account currently has only its unrestricted default public token; URL restrictions remain a pre-launch task, as previously agreed.
- No production error/fatal runtime logs were returned for the inspected 30-minute window.
- The login page includes email/password sign-in and account creation, and explicitly states that phone number, SMS, and phone OTP are not required. The expired/invalid email-confirmation feedback fix is included in the READY deployment.
- Still unverified: real registration and email confirmation, session persistence and sign-out; Mapbox tile rendering, click selection and address search; desktop/mobile visual comparison against Figma node `7:2`.
- Do not mark client-side checks complete based on HTTP status or server-rendered HTML alone.

**Next action:** perform a real-browser smoke test of the map and the email/password account flow before beginning community-report implementation.

## Next production roadmap — delivery sequence

The next releases are ordered by dependency and risk. Each production is a small, testable increment; do not start the next production until its exit criteria are met. The existing Figma file remains read-only and is the UI source of truth. Authentication remains email/password only—no phone OTP or SMS.

### Production 1 — Foundation stabilisation (automated checks complete; browser checks deferred)

**Goal:** prove that the deployed map workspace and account foundation work in a real browser.

- Verify the current Vercel production deployment and CI result.
- Browser-test Mapbox style/tile rendering, map click selection, selected coordinates, Pakistan address search, and responsive layout.
- Compare the live desktop workspace with Figma node `7:2`; record visual gaps before making targeted fixes.
- Test email/password registration, confirmation link, login, session persistence, and sign-out.
- Fix issues found; keep the existing map free of invented safety scores or incident overlays.

**Exit criteria:** lint/build pass; production browser smoke test passes; auth lifecycle is verified; remaining limitations are documented. Do not infer client-side success from HTTP 200 alone.

### Production 2 — Community reports (implementation complete; browser smoke deferred)

**Goal:** allow authenticated users to submit structured incident observations safely.

- Agree report categories and required/optional fields before schema implementation.
- Create a reports schema with reporter ownership, location, category, description, timestamps, and moderation status.
- Add strict RLS so users can create and view only the records permitted by the product rules; protect evidence storage and metadata.
- Build the report form and submission states, including validation, duplicate-submit prevention, and clear privacy notice.
- Keep new reports private/pending until moderation; never treat an unreviewed submission as verified public safety data.

**Exit criteria:** schema migration and RLS checks pass; valid and invalid submissions are tested; users cannot read or alter another user's private report; pending reports are not exposed as verified map indicators.

### Production 3 — Moderation and verified safety information (in progress)

**Goal:** create a trustworthy review pipeline before showing community data publicly.

- Implement authorized moderator roles and server-enforced permissions.
- Add review queue, report detail, approve/reject/request-more-information actions, and audit history.
- Define verification rules, freshness/expiry, geographic coverage, and confidence methodology.
- Display only appropriately reviewed records, with status, date, source/coverage context, and clear uncertainty.
- Show “insufficient data” rather than implying an area is safe when evidence is absent.

**Exit criteria:** unauthorized moderation is blocked; every decision is auditable; approved and unverified records are visibly distinct; safety indicators are explainable and time-bounded.

### Production 4 — Route planning

**Goal:** provide useful route planning without promising a safe journey.

- Add origin/destination search and route alternatives using supported Mapbox services.
- Show distance, estimated duration, route geometry, and data coverage where available.
- Add safety context only where the underlying reviewed data supports it; explain gaps and freshness.
- Handle unavailable routes, geocoding failures, and network errors.

**Exit criteria:** route requests and failure states are tested; route claims are appropriately qualified; no route is labelled “safe” as a guarantee.

### Production 5 — SOS and trusted contacts

**Goal:** implement a reliable, privacy-preserving emergency workflow.

- Define trigger, cancellation, escalation, delivery acknowledgement, and failure behavior before coding.
- Add trusted-contact management with explicit consent and ownership checks.
- Scope location sharing to the emergency event and authorized recipients; minimize retention.
- Provide clear fallback instructions if connectivity or delivery fails.
- Test abuse prevention, accidental activation, permissions, and emergency-state transitions.

**Exit criteria:** end-to-end emergency scenarios are tested; location access is narrowly authorized; failure states are explicit; no unsupported claim of emergency-service dispatch is made.

### Production 6 — Admin and operations

**Goal:** operate the service safely as usage grows.

- Add role-controlled admin overview and moderation tools aligned with Figma admin nodes `9:30`, `9:287`, and `11:106`.
- Add audit trails for privileged actions and changes to safety methodology.
- Add operational monitoring, error reporting, backup/restore checks, and abuse controls.
- Document moderator procedures and incident response.

**Exit criteria:** privileged access is tested; important actions are auditable; backup/restore and operational runbooks are checked.

### Production 7 — Public release readiness

**Goal:** complete security, accessibility, performance, and operational checks before broad public launch.

- Restrict the Mapbox public token to approved production/preview hostnames and any approved custom domain.
- Review Supabase RLS, storage policies, environment variables, and exposed endpoints.
- Test accessibility, keyboard use, reduced motion, RTL/Urdu handling where in scope, mobile layouts, and low-bandwidth behavior.
- Check performance, monitoring, backups, privacy notices, retention rules, and support/escalation process.
- Publish known limitations and data methodology; run a final production smoke test.

**Exit criteria:** security and release checklist signed off; critical defects closed; monitoring and recovery procedures ready; production limitations communicated.

### Delivery rules

- Work in this order; do not skip foundation verification or expose unreviewed reports as safety indicators.
- For each production: inspect current code/schema, implement the smallest complete slice, run lint/build, verify database permissions where relevant, deploy, and record the commit/deployment and test evidence here.
- Keep Figma unchanged. Keep dependencies minimal. Never commit secrets.
- Treat Mapbox URL restrictions as a pre-launch requirement, not a blocker for current development.


## Production 1 closeout and Production 2 implementation — 18 December 2026

### Production 1 — automated closeout
- [x] Latest production deployment is READY and its Vercel build completed.
- [x] GitHub Actions CI passed lint and production build.
- [x] Production home and login endpoints returned HTTP 200; no Vercel runtime error/fatal logs were returned in the inspected window.
- [x] Supabase profiles RLS and security/performance advisors were checked.
- [ ] Real-browser Mapbox tile rendering, click/search interaction, responsive/Figma visual comparison, and real email-auth lifecycle remain unverified. These are explicitly deferred to release readiness; HTTP/build checks are not represented as browser proof.

### Production 2 — first vertical slice
- Added `public.community_reports` with fixed report categories, description length constraints, validated latitude/longitude, optional occurrence time, server-defaulted pending status, and created timestamp.
- Reports are private by default. Authenticated users can insert their own pending reports and read only their own reports. Anonymous access, client updates, deletes, and client-supplied moderation status are denied by grants/RLS.
- Added the authenticated report form at `/report`, with field validation, submission lock, privacy notice, and pending-review confirmation.
- Selecting a map point now provides a direct link to the report form with its coordinates prefilled.
- Added a private `community-report-evidence` Storage bucket (5 MB maximum; JPG, PNG, WebP, PDF only), owner-scoped object RLS, and private evidence metadata. Upload paths are bound to the authenticated user and an existing report. No public object URLs are generated.
- Unreviewed reports are not displayed on the map and must not be treated as verified safety information.
- [x] Apply database migration `20261218180000_create_community_reports`.
- [x] Add generated TypeScript table shape.
- [x] Add private report submission UI, optional evidence upload, and map-location handoff.
- [x] Add private evidence metadata table and owner-scoped Storage upload/read/delete policies.
- [x] Verify RLS is enabled, anonymous table access is denied, authenticated update/delete are denied, and the client cannot set moderation status.
- [x] Vercel production build completed successfully; `/report` returns HTTP 200 on the production alias.
- [x] Run rolled-back database RLS tests: owner insert succeeded, invalid category/description were rejected, spoofed reporter identity was blocked, another authenticated identity saw zero rows, and the new report defaulted to pending; no test rows were retained.
- [x] Private evidence bucket and object policies were checked; anonymous access is denied and evidence metadata is owner-only.
- [ ] Browser-level map, auth, report-form, and file-upload interaction checks remain deferred to release readiness; no browser behaviour is claimed from HTTP checks.


### Production 2 evidence handling — 18 December 2026
- Applied and versioned migration `20261218154512_add_private_report_evidence`.
- Private bucket: `community-report-evidence`; maximum 5 MB per object; allowed MIME types are JPEG, PNG, WebP, and PDF.
- Storage object policies require the authenticated user's folder and an existing report owned by that same user for upload. Reads and deletes are restricted to the uploader's folder.
- Evidence metadata records report ID, reporter ID, opaque object path, content type, byte size, and timestamp; table RLS keeps metadata owner-only and disallows client update/delete.
- Added an index on `reporter_id` after the Supabase performance advisor identified the missing foreign-key index.
- Security advisor returns no findings. Performance advisor's remaining unused-index notices are expected on newly created indexes before real report traffic.
- File content is not malware-scanned yet; attachments remain private and must not be treated as verified evidence until moderator review and an operational review process exist.


### Production 2 closeout — 18 December 2026
- [x] Report schema, validation constraints, owner-only RLS, and pending-by-default workflow are live.
- [x] Authenticated report form is deployed at `/report`; selected map coordinates prefill the form.
- [x] Private evidence upload and metadata are deployed; object size/type limits and owner/report folder checks are enforced.
- [x] Automated transaction tests verified valid owner submission, invalid category/description rejection, spoofed owner rejection, cross-account invisibility, and pending status. The transaction was rolled back and retained no test data.
- [x] Vercel production build is READY, the production alias serves `/report` with HTTP 200, and no runtime error/fatal logs were found in the inspected window.
- [x] Supabase security advisor returned no findings. Newly created indexes may show as unused until report traffic exists.
- [ ] Interactive browser tests for the map, email authentication, report form, and evidence upload remain deferred to release readiness. No client-side success is inferred from server/HTTP checks.
- [x] Figma remains unchanged; no unreviewed report is displayed as verified safety information.

**Next production:** moderator roles, review queue, decision audit trail, and a documented verification/freshness policy. Public safety indicators remain disabled until that methodology and privacy-safe publication path are implemented.


## Production 3 — moderation backend foundation — 18 December 2026
- Added private `private.user_roles` with `moderator` and `admin` roles. The table has RLS enabled, no direct table grants, and an explicit deny-all policy for client roles.
- Added `private.is_moderator()`, a narrowly scoped security-definer check that uses the authenticated user ID and private role records; user-editable metadata is not used for authorization.
- Extended report review states with `needs_information`, and added reviewer, review timestamp, private review note, and expiry metadata.
- Added moderator-only select/update RLS policies. Regular users retain only their own report access and cannot update reports or read the review audit.
- Added append-only `community_report_reviews` audit records generated by a database trigger on status transitions. Reviewer identity and review timestamp are set server-side. Approval receives a default 30-day expiry unless the moderator supplies another expiry.
- Automated transaction test: an assigned moderator approved a test report; reviewer identity, expiry, and one audit entry were recorded. A second unassigned identity's attempted status update did not change the approved record. All test users and reports were rolled back.
- Supabase security advisor returned no findings.
- Moderator assignment is intentionally empty. A project owner must assign the first trusted moderator account through a controlled database operation; no user has been silently promoted.
- No approved report is publicly displayed yet. Public safety indicators remain disabled until confidence, freshness, coverage, and privacy-safe publication rules are completed.
- [ ] Build the moderator review queue and report detail UI against the existing Figma moderation screen.
- [ ] Define and document verification, confidence, freshness/expiry, coverage, and public display rules before publishing any reviewed observations.


### Production 3 — moderation queue UI first slice — 18 December 2026
- Added the moderator workspace at `/admin/reports`, aligned to the existing Figma moderation queue structure and visual language; Figma remains unchanged.
- The page checks the signed-in user and a narrow `has_moderator_access()` RPC before loading any queue data. Database RLS remains authoritative for report and audit reads/updates.
- Queue supports filtering pending, under-review, needs-information, approved, and rejected reports; report detail shows description, timestamps, coordinates, private evidence metadata, and review history.
- Moderators can mark under review, request information, approve, or reject with an optional internal note. Status transitions are recorded by the existing database audit trigger. Approval receives a 30-day expiry; the page explicitly states that approval does not automatically publish a public safety indicator.
- Evidence contents are not yet downloadable in the moderator UI; only private attachment metadata is shown. This avoids broadening storage access before a dedicated moderator evidence-access policy and workflow are designed.
- Empty queues show an honest empty state; no synthetic report records are used.
- [ ] Production build, route HTTP check, and security advisor verification for this UI slice.
- [ ] Assign the first trusted moderator only after the account identity is confirmed.
- [ ] Define verification, freshness, confidence, geographic coverage, and public publication methodology.


### Production 3 — moderator authorization verification — 18 December 2026
- [x] Confirmed the latest moderation UI commit `eca5850f456bcf336c75d97832416814e84421a3` is READY on Vercel production.
- [x] Confirmed the deployed `/admin/reports` route responds HTTP 200 and is present in the production build. This is an HTTP/build check, not a browser interaction test.
- [x] Verified the public moderator-access RPC is not executable by `anon` and is executable by `authenticated`.
- [x] Simulated an authenticated user with no assigned role: `has_moderator_access()` returned false and the report query returned zero rows.
- [x] Simulated an assigned moderator using a temporary auth user and role inserted inside a transaction: the RPC returned true. The same test confirmed authenticated users cannot directly SELECT the private role table. The transaction was rolled back; no test account or role remains.
- [x] Confirmed there are currently zero real moderator assignments; no account was promoted.
- [x] Supabase security advisor returned no findings.
- [ ] Test authorization and review actions through a real signed-in browser session once the first trusted moderator account is confirmed.
- [ ] Continue with Step 1.2: exercise every moderation decision and verify the resulting audit records.


### Production 3 — moderation decision workflow database tests — 18 December 2026
- [x] Ran a rolled-back transaction with a temporary moderator, reporter, and four temporary reports.
- [x] Exercised all four dashboard status decisions against the live database policies: `under_review`, `needs_information`, `approved`, and `rejected`.
- [x] Confirmed the database audit trigger created exactly one corresponding audit entry for each status transition.
- [x] The test transaction was rolled back; no test users, role assignments, reports, or audit rows were retained.
- [ ] Still required: real-browser testing of the dashboard interactions and audit display using the first trusted moderator account.


## Production 3 — Step 1.4: report verification policy — 18 December 2026

### Purpose and limits
A moderator decision records the quality of the available evidence at review time. It does not establish criminal guilt, guarantee that an event occurred exactly as described, or certify that a location or route is safe. SafePath must not publish allegations about identifiable people.

### Review workflow
1. **Pending:** newly submitted report. Private to its owner and authorized moderators; never shown as a public safety signal.
2. **Under review:** a moderator has opened the case and is assessing relevance, recency, location, duplication, and supporting material.
3. **Needs information:** the report is plausible but important details are missing. Keep it private and request clarification through an in-app mechanism; do not expose the reporter's identity.
4. **Approved:** evidence meets the internal publication-quality threshold. This is a moderation outcome only; it does not itself make the report public.
5. **Rejected:** duplicate, irrelevant, materially inconsistent, unverifiable after reasonable review, abusive, or otherwise unsuitable for publication. Keep the audit trail; do not expose it publicly.

### Minimum review checklist
A moderator must assess and record:
- **First-hand basis:** whether the reporter witnessed the event, experienced it, or is relaying information from another source.
- **Time:** when the event allegedly occurred, whether that time is plausible, and whether it is recent enough for the intended display.
- **Place:** whether the coordinates and locality are plausible and sufficiently precise for a privacy-safe display.
- **Specificity:** whether the description contains a concrete event, category, and useful context rather than rumour or speculation.
- **Corroboration:** whether there is an independent report or a reliable, attributable public source. Multiple submissions are not independent if they repeat the same original claim.
- **Evidence integrity:** whether any supplied material is relevant, appears consistent with the account, and can be reviewed safely. File metadata alone is not evidence of file contents.
- **Privacy and harm:** remove or withhold names, faces, phone numbers, exact home addresses, and details that could identify or endanger a victim, reporter, or bystander.

### Decision thresholds
- A single uncorroborated report may be retained for internal follow-up, but must not be presented as a verified public incident or used alone to label an area.
- Approval for a limited public incident record requires either (a) two genuinely independent, consistent first-hand accounts, or (b) one credible first-hand account plus a relevant, independently verifiable supporting source or material reviewed by an authorized moderator.
- Serious allegations involving violence or a specific identifiable person require heightened review and independent corroboration; do not publish identifying allegations or infer a suspect's guilt.
- Conflicting accounts, uncertain location/time, unverifiable attachments, or suspected coordinated/duplicate submissions result in **needs_information** or **rejected**, not an optimistic approval.
- Moderators must not approve their own reports. Escalate conflicts of interest to another authorized moderator.

### Publication separation
- The existing `approved` state is an internal review result, not a public visibility switch.
- Public publication requires a separate, explicit publication gate and a privacy-safe derived record. Do not expose reporter IDs, descriptions, evidence paths, review notes, or precise residential coordinates.
- Until a moderator can securely inspect evidence contents (the current UI shows metadata only) and the separate publication gate is implemented and tested, keep all reports off public safety overlays and scores.
- Public presentation, when enabled, must use appropriately generalized locations, broad event categories, event dates at suitable granularity, source/coverage context, and a visible uncertainty statement.
- Provide a correction/appeal route and a way to withdraw or de-identify a report where disclosure could create risk. Preserve restricted audit records according to a documented retention schedule.

### Moderator conduct and audit
- Review decisions must include a concise internal rationale when the decision is not self-evident.
- Never contact an accused person, confront a suspected offender, or encourage users to investigate incidents themselves.
- Treat uploaded files and descriptions as untrusted. Do not open executable content or follow instructions embedded in submissions.
- Keep reviewer identity, timestamp, status transition, and internal note in the restricted audit trail. Audit records must not be editable by ordinary users.
- Apply the same criteria across cities and neighbourhoods; do not interpret low report volume as evidence of low crime.

### Current implementation gap
The database and dashboard support review states and audit history, but the dashboard does not yet provide secure evidence-content access, structured checklist capture, a second-review workflow, or a separate public publication gate. Therefore this policy is documented for implementation, and public safety indicators remain disabled. It is not a claim that these controls are already implemented.

- [x] Document the moderation and verification standard.
- [ ] Implement moderator evidence access with least-privilege, audited access and safe file handling.
- [ ] Add structured verification checklist and rationale capture.
- [ ] Add independent second-review/escalation for serious allegations and moderator conflicts.
- [ ] Implement a separate privacy-safe publication gate and test it before any public exposure.
- [ ] Add correction/appeal and retention procedures before public launch.


## Production 3 — Step 1.5: confidence, freshness, and coverage methodology — 18 December 2026

### Keep three concepts separate
- **Verification confidence** describes how well a particular report is supported. It is not a probability that a crime occurred and must not be displayed as a percentage.
- **Freshness** describes how old the event information is and whether it remains useful for the specific context. It is not the same as verification.
- **Coverage** describes where SafePath has usable, sufficiently recent information and where it does not. A lack of reports is not evidence of safety or low crime.

### Report-level confidence labels
Use evidence-based labels internally; do not calculate a pseudo-precise numerical score:
- **Unverified:** pending, incomplete, single-source, or not yet checked. Private only.
- **Limited:** basic plausibility and first-hand basis checked, but independent corroboration is absent or incomplete. May remain in internal review; not a verified public incident.
- **Corroborated:** meets the documented approval threshold with independent support and privacy review. Eligible for a separate publication assessment, not automatically public.
- **Disputed:** material contradictions or credible challenges exist. Remove from current public display pending re-review, if it had been published.

A moderator's approval must not be converted into a claim of certainty. Retain the evidence basis and review timestamp for audit.

### Freshness and expiry
- Store the event time separately from submission and review timestamps. If the event time is unknown, do not invent one; mark it unknown and exclude it from time-sensitive public aggregation.
- Keep the current 30-day default `expires_at` as a review/visibility checkpoint, not a claim that the event ceases to matter after 30 days.
- At expiry, remove the item from any current public view pending re-review. Retain restricted audit history under the retention policy.
- If re-reviewed, a moderator must check whether the information remains accurate and useful; renewal must be an explicit, audited action.
- Treat dynamic hazards (for example, a blocked road) as requiring much shorter operational freshness than historical incident records. A stale hazard must never remain marked active merely because it was once approved.
- Historical incident records may remain in a clearly dated archive if lawful, privacy-safe, and accurately labelled as historical; never blend them into a current live-risk signal.
- Do not publish an event with unknown or unreliable timing as a current warning.

### Area-level aggregation and confidence
- Do not average individual report labels into an area safety score.
- Do not use a raw report count as a crime rate, risk probability, or comparison between neighbourhoods. Reports are affected by awareness, access, trust, willingness to report, moderation capacity, and population size.
- Before any area-level indicator is designed, require a defined geographic unit, a stated time window, duplicate handling, category-specific inclusion rules, a credible denominator where rates are claimed, and a published methodology.
- Where those inputs are unavailable, show **Insufficient data** and explain the gap. Never map an empty area as safe.
- Suppress or generalize sparse geographic/category/time combinations where a person or household could be inferred. Do not expose exact incident coordinates in public layers.
- Keep incident observations and authoritative statistical datasets visibly separate; record the source and collection period for every external dataset.

### Coverage labels
Until city/neighbourhood source coverage and denominators have been measured, use only:
- **No data available:** no eligible records for the selected place/time.
- **Limited information:** some eligible records exist, but recency, source diversity, or geographic completeness is insufficient.
- **Coverage not assessed:** SafePath has not yet measured the relevant source and geographic coverage.

Do not use a positive label such as "well covered" until a documented coverage audit supports it. Never infer coverage from map tile availability or user activity alone.

### Public display requirements
Every future public indicator must disclose:
- event/data time window and last-updated timestamp;
- what sources are included and excluded;
- geographic unit and known coverage limitations;
- whether it represents community reports, official statistics, or another source;
- the confidence/verification meaning in plain language;
- a clear warning that it is informational and cannot guarantee personal safety.

### Implementation decision
For the current release, all reports remain private to their owners and authorized moderators. The existing 30-day approval expiry remains an internal review checkpoint. No area score, crime rate, "safe/unsafe" label, or public incident layer is enabled by this policy.

- [x] Document report confidence, freshness, and coverage rules.
- [ ] Implement explicit expiry handling and audited renewal/re-review.
- [ ] Implement duplicate detection and privacy-safe geographic aggregation.
- [ ] Build a coverage assessment before presenting area-level information.
- [ ] Publish a methodology and limitations page before any public indicator.


## Production 3 — Step 1.6: public publication security gate — 18 December 2026

### Current live security posture
- [x] Confirmed RLS is enabled on `community_reports`, `community_report_reviews`, and `community_report_evidence`.
- [x] Confirmed anonymous table SELECT/INSERT/UPDATE privileges are denied on all three report tables.
- [x] Confirmed authenticated SELECT remains filtered by RLS: reporters can see their own reports/evidence metadata, while moderator policies gate review queue and audit access.
- [x] Confirmed report review audit has no client INSERT/UPDATE grant; review rows are produced by the database transition trigger.
- [x] Confirmed the evidence bucket is private, limited to 5 MB, and restricted to JPEG, PNG, WebP, and PDF. Storage object policies are owner-folder scoped; no public bucket is enabled.
- [x] Confirmed there is no public report/safety view in the public schema.
- [x] Confirmed no public safety indicator or incident layer is currently enabled.
- [x] Supabase security advisor previously returned no findings.

### Publication decision
Do **not** create a public view or loosen report-table policies at this stage. The current schema does not yet contain a separately reviewed, privacy-safe publication record. Public access must not be granted to raw reports, evidence metadata, review notes, reviewer identities, or precise coordinates.

A future publication implementation must use a separate derived/publication table or tightly scoped server-side projection containing only approved, privacy-reviewed fields. It must have:
- a separate explicit publish/unpublish decision and audit record;
- a second check that approval is current and not expired;
- coarse location generalization and sparse-result suppression;
- no reporter/reviewer identifiers, raw descriptions, evidence object paths, or internal notes;
- a time-bounded public representation and correction/withdrawal handling;
- tests proving anonymous users can read only deliberately published derived records and cannot infer private source records.

### Step 1.6 outcome
- [x] Existing report data remains private; no public permissions were loosened.
- [x] No public publication view was added because the required derived-record and privacy controls do not yet exist.
- [ ] Implement and test the separate publication workflow only after moderator evidence review and privacy controls are ready.


## Production 3 — Step 1: structured verification checklist

- Added a typed moderator checklist to the private moderation queue: source basis, time checked/verified, location checked/verified, corroboration, privacy review, evidence review, and moderator rationale.
- The current checklist state is stored on the private report row and copied into each status-transition audit record.
- The review audit table remains read-only to authenticated clients; audit rows are written by the database trigger only.
- Final approve/reject decisions require the checklist, completed time/location/privacy/evidence review steps, and a rationale of at least 20 characters.
- Approval has stricter gates: time and location must be verified, source basis must be known, and independent corroboration must be recorded.
- Checklist changes cannot be made independently of a status transition. Review audit snapshots are immutable through client grants.
- This checklist does not itself grant evidence-file access or publish any report. Evidence remains private and public safety indicators remain disabled.

### Checklist verification

- [x] Apply the structured checklist schema to Supabase.
- [x] Add database validation for final moderation decisions.
- [x] Capture checklist snapshots in the status-transition audit trigger.
- [x] Add checklist controls to the moderator review UI.
- [x] Update generated TypeScript database types.
- [ ] Verify database privilege/trigger posture and negative validation cases.
- [ ] Confirm GitHub lint and production build.
- [ ] Verify deployed moderator checklist interaction in a real browser.

**Next action:** finish database and CI verification, then proceed to secure, audited moderator evidence access.


## Production 3 — Step 2: secure moderator evidence access

- The evidence bucket remains private; no public bucket or public object policy was added.
- Added moderator-only SELECT access to evidence metadata and storage objects, while preserving reporter-owned access.
- Added a private append-only evidence-access audit table recording evidence, report, moderator, and timestamp. Client roles cannot read or write the audit table directly.
- Added a narrowly scoped authenticated RPC that records a successful moderator access after verifying the caller's moderator role and evidence record.
- Added a server route that re-checks the signed-in user and moderator role, verifies the evidence belongs to the selected report, creates a 60-second signed URL, records the access audit, and only then redirects to the file.
- The moderator UI now exposes an explicit secure-open link. The short-lived URL is not stored in the database or exposed in the public report UI.
- No service-role key or privileged credential was added to the application.

### Verification

- [x] Apply storage and evidence-metadata moderator policies.
- [x] Add private evidence-access audit table and restricted audit RPC.
- [x] Verify anonymous execution of the audit RPC is denied.
- [x] Verify authenticated clients cannot read or insert audit rows directly.
- [x] Add 60-second server-issued signed URL route and moderator UI link.
- [ ] Run GitHub lint and production build.
- [ ] Verify non-moderator denial, moderator file access, audit row creation, and expired-link behavior in a real signed-in browser session. No real moderator is currently assigned, so the end-to-end moderator test remains blocked until the trusted account is identified.

**Next action:** verify CI and production deployment, then implement serious-case escalation, conflict-of-interest controls, and expiry/re-review workflow.


## Production 3 — Step 3: serious-case escalation, conflict controls, and re-review

- Added a serious-case flag and escalation lifecycle: open, acknowledged, resolved. Every escalation action requires a reason and writes to a private append-only audit table.
- Serious cases are prioritized at the top of the moderation queue.
- Added moderator self-recusal with a required reason. Recusal is stored privately and is unique per moderator/report.
- Report-specific review authorization now rejects a moderator who has recused from that report. The database blocks status transitions, evidence metadata reads, storage reads, evidence signed-link issuance, and evidence-access audit writes for recused moderators.
- Added an expired-approval queue. Approved reports whose 30-day expiry has passed remain private and are surfaced for re-review; a moderator can move them back to under-review. No public safety layer is activated by expiry or re-review.
- Escalation, recusal, and review actions do not grant public access to raw reports or evidence.

### Verification

- [x] Apply serious-case, escalation, and conflict-of-interest schema and RPC controls.
- [x] Apply report-specific moderator access check and enforce recusal on evidence policies and audit RPC.
- [x] Add UI controls for escalation, acknowledgement, resolution, and self-recusal.
- [x] Add expired-approval re-review filter and prioritize serious cases.
- [x] Update TypeScript database types and secure evidence route.
- [ ] Run CI lint and production build.
- [ ] Verify moderator/non-moderator/recused-user behavior in a signed-in browser session. This remains blocked by the lack of an assigned moderator account.
- [ ] Verify escalation and conflict audit records using a trusted moderator account.

**Next action:** verify CI and deployment; then complete the remaining frontend/backend workflows and integration checks.

### Additional security hardening

- Moved privileged write implementations for escalation, recusal, and evidence-access auditing into the non-exposed `private` schema. Public RPC endpoints are SECURITY INVOKER wrappers with explicit authenticated grants.
- Supabase security advisor now reports no findings for the new moderation controls.
- Recused moderators are also denied report details and review-history reads through report-specific RLS policies, not merely blocked from making decisions or opening evidence.


## Production 4 — Route planning foundation

**Status: implementation committed; live directions capability and browser interaction still need verification.**

- Added a desktop-first `/routes` workspace with start/destination search, swap, and driving/walking/cycling modes.
- Place search uses explicit-submit OpenStreetMap Nominatim queries restricted to Pakistan; selected places are required before route calculation.
- Added a server-side `/api/routes` endpoint that validates Pakistan-bounded coordinates and travel mode, then requests real alternative directions from OpenStreetMap community OSRM endpoints (driving, walking and cycling). Mapbox is used for map display only.
- Added a Mapbox route map that draws returned route geometry and lets users switch the highlighted option.
- Route cards show only provider-returned travel duration and distance. No safety score, risk band, crime data, or fabricated route ranking is shown.
- Route requests are not stored in Supabase. Precise origin/destination coordinates are sent to Mapbox only when the user explicitly requests route calculation.
- Added a new editable 1440×900 desktop route-planner frame, `20 · Desktop route planner`, to the existing Desktop & Admin Figma page. It follows the cream-and-teal map workspace shell, 72px navigation rail, 400px route panel, route inputs/modes/results, map canvas and explicit no-safety-ranking notice. Existing map-home and mobile frames remain untouched.
- Aligned the implementation's desktop grid to the Figma 72px rail + 400px panel proportions.

### Verification still required
- [x] Removed the Mapbox Directions dependency; a Directions-scoped Mapbox token is no longer required. Mapbox is used only for map rendering.
- [ ] Verify live route requests for driving, walking, and cycling from the deployed app; the community routing provider has no SLA and may apply fair-use limits.
- [ ] Browser-test place search, route selection, map drawing, swap, and error states.
- [ ] Compare the route workspace with the existing Figma visual language and decide whether to add a dedicated desktop route-planner frame.
- [ ] Re-run GitHub lint and production build; inspect the Vercel deployment.

**Next action:** verify CI and Vercel build, then resolve any integration errors before marking route planning complete.


## Production 3 & 4 — closeout audit — 18 December 2026

### Production 3 — moderation and verification
- [x] Rechecked moderation schema: report, evidence, and review tables in `public` have RLS enabled.
- [x] Rechecked append-only audit posture: authenticated clients have no direct INSERT/UPDATE/DELETE privileges on review audit rows.
- [x] Rechecked private-schema access: `anon` has no USAGE on `private`; `anon` and `authenticated` have no direct table privileges on the three private conflict/escalation/evidence-access audit tables. Their privileged operations are reached through authenticated RPC wrappers and private SECURITY DEFINER implementations.
- [x] Enabled RLS on `private.community_report_evidence_access`, `private.community_report_conflicts`, and `private.community_report_escalations` via migration `enable_rls_on_private_moderation_audit_tables`. Verified all three flags are enabled, no client policies exist, and `anon`/`authenticated` have no direct table grants. The tables are owned by `postgres`; the private SECURITY DEFINER implementations are also owned by `postgres`, which has `BYPASSRLS`, and `FORCE ROW LEVEL SECURITY` remains off. This preserves the privileged RPC path while denying direct client access.
- [ ] Real moderator end-to-end verification is blocked: the project currently has zero Auth users and zero assigned moderator/admin roles. No user has been invented or assigned.
- [ ] Test signed evidence access, recusal, escalation audit, checklist decision validation, and expiry/re-review with a trusted moderator and ordinary account.
- [x] Re-ran Supabase security advisor after enabling RLS. It now reports only three INFO-level `rls_enabled_no_policy` notices for the private audit tables; no client policies are intentionally defined because client roles have no grants and access is mediated by private SECURITY DEFINER implementations.

### Production 4 — route planning
- [x] Desktop route planner and Figma frame implemented.
- [x] Pakistan-scoped place search now goes through a server route with a SafePath User-Agent, one-day response caching, input validation, and a best-effort per-instance request throttle. The public Nominatim service remains a low-volume dependency; per-instance throttling is not a global distributed rate limiter.
- [x] Route map marker rendering now waits for the map style to load.
- [x] Verified that the connected Mapbox directions service can return driving, walking, and cycling route geometries for a Lahore sample. This validates the provider profiles, not the production app's credential.
- [x] Replaced the Mapbox Directions dependency with free OpenStreetMap community routing endpoints for driving, walking, and cycling; Mapbox remains responsible only for map display. The route API validates Pakistan-bounded coordinates, applies a best-effort per-instance request throttle, times out requests, validates provider responses, and returns alternatives. Community routing has no production SLA and remains subject to fair-use limits. Live response verification is still pending.
- [ ] Browser-test place selection, route calculation, route switching, map drawing, swap, and provider failure states.
- [ ] Re-run CI and inspect the newest production deployment after the latest search proxy and map-load fixes.

### Explicit closeout blockers
1. Live-test the three private moderation RPC workflows after RLS enablement using an authorized moderator account.
2. Create/sign in the trusted moderator account and assign its moderator role, then run the real moderator and non-moderator tests.
3. Verify the deployed OpenStreetMap community routing provider responses and its fair-use behavior; no paid Mapbox Directions token is required.


## Production 3 security follow-up — private audit-table RLS — 18 December 2026

- [x] Applied Supabase migration `enable_rls_on_private_moderation_audit_tables` to enable RLS on the three private moderation audit tables.
- [x] Verified all three tables report `relrowsecurity = true` and `relforcerowsecurity = false`.
- [x] Verified no RLS policies exist on these private tables and no direct `anon` or `authenticated` table grants exist. This is intentional: client access remains denied; privileged access is performed only by the private SECURITY DEFINER implementations.
- [x] Verified the private SECURITY DEFINER functions and their tables are owned by `postgres`, with `BYPASSRLS` enabled for that role. Public RPC wrappers remain SECURITY INVOKER.
- [x] Re-ran Supabase security advisor. The prior RLS-disabled findings are resolved; remaining findings are INFO-level `rls_enabled_no_policy` notices on these private tables, consistent with the deny-by-default design.
- [ ] Test RPC success and denial paths with a real authorized moderator and an ordinary authenticated account. No moderator account is currently assigned, so end-to-end authorization testing remains blocked.


## Production 6 — user report history — 19 December 2026

- [x] Added a signed-in user's private `/my-reports` page, querying only that account's own report rows and displaying submission time, optional observation time, category, description, and current moderation status.
- [x] Added plain-language explanations for pending, under-review, needs-information, approved, and rejected states. Approval is explicitly not presented as a public safety warning or guarantee.
- [x] Added an entry from the map navigation rail and a link to submit another observation.
- [x] Kept the page read-only; it does not expose reviewer notes, reviewer identities, evidence object paths, or other users' reports.
- [x] GitHub CI passed for the report-history page and styling commits (runs 50476642776 and 50476654960).
- [ ] Browser-test signed-out, empty-history, and populated-history states with test accounts.
- [x] Latest desktop frontend commits are deployed on Vercel production; browser smoke testing remains outstanding.

**Next action:** complete CI validation, then continue the remaining Figma-aligned desktop user workflows before the mobile pass.


## Production 6 — desktop Explore workflow — 19 December 2026

- [x] Added a desktop-first `/explore` place-discovery workspace using the existing 72px navigation rail, 400px information panel, cream-and-teal theme, and Mapbox geographic basemap.
- [x] Reused the server-side Pakistan-scoped OpenStreetMap Nominatim search endpoint; users explicitly submit searches and can select a result to focus the map and inspect coordinates.
- [x] Added map-click location selection and a direct hand-off to the existing community observation form.
- [x] Added Explore navigation from the map and route workspaces.
- [x] Kept all safety scores, risk bands, neighbourhood rankings, report-density claims, and sample timestamps out of the live UI. The page clearly communicates that validated safety data is not yet connected.
- [x] GitHub CI passed for the Explore page, styling, and navigation commits (runs 50477086320, 50477126575, 50477129193, 50477132595 and 50477142382).
- [ ] Browser-test place search, selection from results, map click, report hand-off, and map/provider failure states.
- [x] Latest Explore and desktop frontend commits are included in the current Vercel production deployment.

**Next action:** continue with the desktop Saved places and routes workflow, first checking whether a secure persistence model already exists before adding one.


## Production 6 — saved places and routes — 19 December 2026

- [x] Added `public.saved_items` with owner-scoped rows for saved places and routes, a bounded JSON payload, and a user/creation-time index.
- [x] Enabled RLS with separate authenticated owner-only SELECT, INSERT, UPDATE and DELETE policies; anonymous access is revoked.
- [x] Applied the migration to the connected Supabase project and verified RLS is enabled, four policies exist, authenticated SELECT is granted, and anonymous SELECT is denied.
- [x] Added generated TypeScript database definitions.
- [x] Added a private Saved places & routes library with loading, signed-out, empty, populated and remove states.
- [x] Added Save place to Explore and Save selected route to the route planner.
- [x] Added Saved navigation entry points from the map, Explore and route workspaces.
- [x] GitHub CI passed after correcting the generated `saved_items` database type placement (run 50477533307); subsequent Trip and Account CI also passed.
- [ ] Browser-test saved item deletion and owner isolation with two real accounts.
- [x] Saved-item deep links restore Explore selection and route-planner inputs.

**Next action:** continue the Trip mode desktop workflow after CI and saved-library verification.


## Production 6 — desktop trip mode and offline route access — 19 December 2026

- [x] Added a desktop Trip mode page that loads a selected route from the route planner.
- [x] Added explicit Start trip action; route geometry, origin/destination, travel mode, duration and distance are stored locally in the current browser.
- [x] Added manual journey completion and clear-local-trip actions.
- [x] Added online/offline state awareness and an offline route summary. Cached route details remain available without a network connection; live map tiles and fresh directions still require connectivity.
- [x] Kept location tracking, deviation detection, automatic rerouting, and emergency dispatch out of scope; the UI explains these limits.
- [x] Saved places/routes deep links restore Explore selection and route planner inputs.
- [x] GitHub CI passed for saved-items database types and the full lint + production build (c7e9939).
- [x] GitHub lint and production build passed for Trip mode (run 50477694020) and subsequent Trip/offline refinements (run 50478323260).
- [ ] Browser-test trip start, reload persistence, offline transition, completion, and clearing local data.
- [x] Added and reviewed the editable desktop Trip mode frame; final frame structure validated.

- [x] GitHub CI passed for trip mode (run 50477694020): lint and production build both succeeded.
- [x] Added editable desktop Trip mode frame (node 39:566) to the existing Desktop & Admin Figma page; all prior frames were preserved. The map area is deliberately neutral and does not imply fabricated route geometry.


## Production 6 — desktop account and Explore data transparency — 19 December 2026

- [x] Added a private account profile/settings screen with account email, editable display name, optional password update, sign-out, signed-out state, and clear authentication limitations.
- [x] Added a Profile shortcut beside the signed-in account status.
- [x] Added explicit Explore data-readiness fields for coverage, confidence, freshness, and methodology. Each is transparently marked unavailable/not assessed until a validated dataset exists.
- [x] Added editable desktop Figma frames for Trip mode (39:566) and Account settings (40:566), preserving existing frames.
- [x] Initial account page CI passed (run 50477816030).
- [x] GitHub lint and production build passed for account settings, account navigation, and Explore data transparency (runs 50477816030, 50477823126, 50477833180, 50477876644 and 50477884673).
- [ ] Browser-test sign-in, sign-up/email confirmation, profile update, password update, sign-out, and owner data isolation with real test accounts.
- [x] Latest desktop frontend commits are deployed to Vercel production; browser-level smoke tests remain outstanding.


## Production 6 — moderation database performance follow-up — 19 December 2026

- [x] Consolidated owner and eligible-moderator SELECT policies on community reports and evidence into one policy per table. The moderator predicate still calls private.can_review_community_report, preserving recusal denial.
- [x] Added indexes for nine moderation audit foreign-key columns flagged by the Supabase performance advisor.
- [x] Applied migration to the connected Supabase project and verified the two tables now each have exactly one combined SELECT policy.
- [x] Re-ran Supabase security advisor: no WARN/ERROR security findings; only three INFO-level deny-by-default notices remain on private audit tables.
- [x] Re-ran performance advisor: the multiple-permissive-policies WARN is resolved. Newly added indexes are currently unused because the project has no meaningful moderation workload yet; this is expected until production data and traffic exist.
- [x] Migration file committed and GitHub CI passed (runs 50478013776 and 50478027230).
- [ ] Exercise owner/moderator/recused moderator read paths with real accounts before production moderation use.

- [x] Added Trip mode shortcuts to the map, Explore, Saved and route-planner navigation rails; guarded local trip persistence against browser storage failures and malformed/oversized cached route geometry.

- [x] Added device-persisted, self-reported trip progress and a route-planner deep link for manual refresh/recalculation; no background GPS or automatic deviation detection is claimed.
- [x] Updated the editable Figma Trip mode frame with the manual-progress and route-refresh states; corrected spacing and validated the final frame structure.

- [x] Added a narrowly scoped service-worker cache for the Trip mode app shell and its Next.js static assets. Only the Trip page shell/static assets are cached; per-user route details remain in localStorage, and live map tiles/routing still require connectivity.
- [ ] Verify service-worker installation and offline reload behavior in a real browser; this cannot be confirmed by lint/build alone. The corrected service-worker implementation passed CI (run 50478323260) and is included in the latest READY production deployment.


## Production verification snapshot — 19 December 2026

- [x] Latest GitHub Actions run for commit `696e3ac43b34f825de83dc0256fd9afecb367a74` completed successfully; lint and production build passed.
- [x] Vercel production deployment `dpl_9axRoPQcPP8ADtAGjQgGSNi5rEKs` is READY and assigned the stable production alias `safepath-2024csf056-7681.vercel.app`.
- [x] Supabase security advisor reports no WARN/ERROR findings. Three INFO notices remain for private moderation audit tables that intentionally have RLS enabled with no client policies and no direct client grants.
- [x] Supabase performance advisor no longer reports the multiple-permissive-policy warning. It reports unused indexes only; the moderation tables currently have no meaningful production workload.
- [ ] Real-browser smoke testing remains outstanding: sign-in/account lifecycle, report submission/history, Explore/map provider failures, saved item persistence and isolation, route alternatives, SOS permissions, Trip offline reload, and desktop accessibility/keyboard review.
- [ ] Moderator authorization, recusal and evidence-access tests remain blocked until trusted test accounts and an authorized moderator role exist. No user has been assigned moderator access.

## Desktop continuation checkpoint — 19 December 2026

- [x] GitHub Actions lint and production build passed for Trip storage/navigation fixes (run 50478587557).
- [x] GitHub Actions lint and production build passed for Account-to-Trip navigation (run 50478590374).
- [x] GitHub Actions lint and production build passed for the routing-provider documentation correction (run 50478619333).
- [x] Vercel production deployment for commit 5da72b76941549bb1c0ee175e5a6d53197e629de is READY (deployment dpl_BbWsYB5X13ReLBBw8R5q6w2MQyhP).
- [ ] Real-browser interaction testing is intentionally deferred; no workflow is marked browser-verified.
- [ ] Continue the remaining desktop frontend and integration work without waiting on browser testing. Keep moderator-role tests blocked until a trusted moderator account is designated.

## Verification checkpoint — 19 December 2026 (continued)

- [x] SOS trusted-contact removal now catches Supabase/client failures, shows a safe error state, and prevents repeat removal clicks while a delete is pending. CI run 50478991172 passed; Vercel production deployment dpl_DTTxinoLauKYN7UrR1zYXUV9Q1hA is READY.
- [ ] Interactive browser workflow verification remains blocked: direct requests to the production alias are redirected to Vercel Login / Deployment Protection. No protection setting was weakened and no bypass credential was requested or exposed. An authorized Vercel Trusted Sources browser credential or approved preview access is needed to continue.
- [ ] Moderator-role allow/deny testing remains blocked until a real, authorized moderator test account is designated. Do not create or promote a user implicitly. Ordinary-user and recusal-path testing must use authorized test identities.


## 2026-12-19 — Desktop visual system and moderation review checkpoint

### Completed in this pass
- Introduced the SafePath visual-system v2 light palette in the shared frontend stylesheet: cool off-white/white surfaces, deep forest text, teal primary actions, slate secondary text, and semantic green/amber/rust/rose states.
- Unified the desktop workspace, account, report submission, SOS navigation, Explore, route planner, and admin/moderation styling around the same semantic tokens.
- Reworked admin cards, panels, navigation, status chips, forms, notices, focus rings, and reduced-motion styling to use the shared system.
- Updated the existing Figma Theme collection's former “Cream & Teal” mode to “SafePath Light”; refreshed all 70 color variables in that mode and added WEB code syntax to the 16 core semantic color tokens. Existing component and screen identities were preserved.
- Fixed a moderator-access verification failure state in the overview, moderation queue, and audit log so an RPC/network failure no longer leaves the page stuck indefinitely on an access-check spinner. Access fails closed and shows the error.
- Report submission page now has matching shared light styling.

### Verification and remaining work
- GitHub changes committed; latest Vercel production deployment for commit `a96651eafe605a56b2281502bcb0ef6a6868bfa8` is currently QUEUED. Do not mark build or production verification complete until it reaches READY.
- Continue the full desktop visual review: inspect each implemented screen against the refreshed Figma system, refine layout density and hierarchy, and address remaining per-screen inconsistencies.
- Continue admin/moderation review for accessible checklist layout, escalation/recusal states, evidence states, audit readability, and permission-denied/error/loading states.
- Real moderator-role testing remains blocked until an authorized moderator test account is designated.
- Browser end-to-end testing remains blocked by Vercel Deployment Protection; do not disable or weaken protection to bypass it.


## 2026-12-19 — Desktop admin/moderation layout refinement

- [x] Refined the desktop admin navigation rail, page width, heading hierarchy, overview metrics, and workspace spacing.
- [x] Improved moderation queue scanability, report-detail metadata, escalation/recusal control grouping, and verification checklist presentation.
- [x] Refined Scoring Lab and audit-log spacing, cards, and readable evidence/history surfaces.
- [x] Added tablet and mobile breakpoints for the admin navigation and moderation workspace.
- [ ] GitHub CI run 50480073821 is queued for commit `5315ee50ec34331156d9a79eb20d8b165f26c9d6`; verify lint/build result before treating this pass as build-verified.
- [ ] Sync the corresponding existing Figma admin overview and moderation queue frames to the refined layout while preserving existing page/frame identities.
- [ ] Continue screen-by-screen desktop visual refinement beyond admin: map home, Explore, routes, saved, Trip, account, SOS and reporting.
- [ ] Moderator allow/deny, recusal and evidence tests remain blocked pending an authorized moderator identity; browser tests remain blocked by Vercel Deployment Protection.


## 2026-12-19 — Desktop map-home and cross-screen visual refinement

- [x] Removed the obsolete per-page Night theme override from the desktop map home and aligned its surface, typography, search, navigation, selected-area card, map overlays and time controls with SafePath Light.
- [x] Replaced the map legend's implied risk bands with an explicit Map data status panel stating that no verified safety readings or live safety overlay are connected.
- [x] Refined Explore, route planner, Saved, Trip, Account and SOS screen families with consistent panel surfaces, inputs, buttons, card radii, semantic warning states and responsive spacing.
- [x] Updated existing Figma desktop map-home frame 7:2 in place: removed stale synthetic score, report and nearby-area claims, neutralized colored neighborhood overlay fills, and replaced them with honest unavailable-data states.
- [x] Updated existing Figma admin overview 9:30 and moderation queue 11:106 in place: replaced synthetic KPI values and demo badges, hid sample report rows/evidence, and clarified that no live moderation records are connected in the design preview. Existing frame identities were preserved.
- [x] Figma screenshots captured after updates for map home, admin overview and moderation queue; original frame IDs remain unchanged.
- [x] GitHub CI passed for map-home data-state and theme cleanup (run 50482551444) and the map-home visual overhaul (run 50482573298).
- [ ] Cross-screen CSS refinement commit 3d2cb6ec9ad0dd1be9480453287477af7c57c926 is in GitHub CI run 50482668128; verify lint/build result before marking it build-verified.
- [ ] Continue screen-by-screen Figma alignment for Explore, Routes, Saved, Trip, Account, SOS, reporting, Scoring Lab and audit log.
- [ ] Continue admin/moderation permission and error-state review; live role testing still requires an authorized moderator account.
- [ ] Browser workflow verification remains blocked by Vercel Deployment Protection; do not weaken protection to bypass it.


## 2026-12-19 — Admin permission and evidence-state hardening

- [x] Scoring Lab now displays the moderator-access verification error in its denied state instead of silently hiding the cause.
- [x] Moderation queue now checks report-specific review permission before requesting private review history or evidence; recused or otherwise ineligible reviewers receive neither dataset in the UI.
- [x] Permission-check failures fail closed and keep private evidence/history hidden.
- [x] If private evidence cannot be loaded, the review decision action is disabled until evidence access is restored or absence can be confirmed; the UI explains why.
- [ ] Verify GitHub CI for the Scoring Lab and moderation evidence-guard commits (runs 50482745333 and 50482757646).
- [ ] Live role/recusal tests still require an authorized moderator account; browser tests still require authorized access through Vercel Deployment Protection.


## 2026-12-19 — Figma Scoring Lab and moderation prototype safety alignment

- [x] Updated existing Figma Scoring Lab frame 9:287 to show unweighted evidence dimensions, no configured weighting, no live dataset and no area-level scores. Removed the old illustrative 61/54/48/56/58 values and band labels.
- [x] Updated existing Figma moderation review states 15:5161, 15:5231, 15:5301, 15:5371, 15:5441 and 15:5511 to clearly label illustrative-only workflows, remove synthetic safety scores, and avoid invented reviewer identities or event timestamps.
- [x] Preserved all existing Figma frame identities; only stale content and visual surfaces were updated.
- [ ] Continue remaining Figma admin-state alignment and audit-log design review.


## 2026-12-19 — Existing desktop Route, Trip and Account Figma alignment

- [x] Updated existing Figma Route Planner frame 32:566 to SafePath Light surfaces, teal action colors, neutral map canvas, and consistent card/input colors.
- [x] Updated existing Figma Trip mode frame 39:566 to the same light-first surfaces and semantic connectivity/action colors.
- [x] Updated existing Figma Account settings frame 40:566 to the shared light palette and clean white form/card surfaces.
- [x] Captured post-update screenshots for all three existing frames; frame IDs and editable contents were preserved.
- [ ] Remaining Figma alignment targets include the Scoring Lab/audit details and any desktop workflows that do not yet have an existing desktop frame; add only targeted frames without replacing existing design work.


## Deployment note — 19 December 2026

- [x] Confirmed the current production deployment is still commit 31f298dab323809d87faadfe6d2e4bc49ee416fb (READY).
- [ ] A manual production deployment of the latest code commit 249f62857f6dbae1db089c69a8479f4220685749 was rejected by Vercel with HTTP 402: Hobby-team API deployment limit exceeded (more than 100 deployment API calls in 24 hours; retry-after 24 hours). No project settings, plan or deployment protection were changed. Wait for the quota window to reset before retrying; do not upgrade or weaken security as a workaround.


## 2026-12-19 — Desktop Figma coverage: audit, Explore, Saved, SOS and reporting

- [x] Created a dedicated editable desktop Moderation Audit Log screen in the existing Desktop & Admin page (frame 50:514), reusing the established admin shell and adding a read-only event workspace, scope notice, search/filter affordances and honest empty state.
- [x] Created editable desktop Explore screen (frame 50:878) with place search, categories, area-data transparency and no-results state.
- [x] Created editable desktop Saved Library screen (frame 50:1077) with account-private scope and honest empty state.
- [x] Created editable desktop SOS screen (frame 50:1272) with explicit location-sharing action, trusted-contact empty state and privacy/no-automatic-alert messaging.
- [x] Created editable desktop Community Reporting screen (frame 50:1469) with category/location/evidence fields, privacy guidance and review-before-publication messaging.
- [x] Captured Figma screenshots for all four new workflow screens; all are native editable Figma layers built from the existing map-home shell, not flattened screenshots.
- [x] Added final audit-log surface refinements in CSS (commit 77737e4ed009d90da36add875336efde365240e3).
- [ ] Verify CI for the audit-log CSS commit and run browser workflows after Vercel deployment quota/access is restored.
- [ ] Finish the remaining Scoring Lab and Audit Log detail-state alignment, keyboard/accessibility review and desktop end-to-end verification.


## 2026-12-19 — Final Scoring Lab review-state prototype cleanup

- [x] Updated all four remaining Scoring Lab review-state frames (Draft, Awaiting Review, Changes Requested and Approved) to remove synthetic area scores, fabricated percentage impacts, invented weighting configurations, reviewer identities and timestamps.
- [x] Replaced them with explicit no-live-data, no-reviewer-assigned and scoring-disabled states; the screens no longer imply that draft v14 or its example decisions are real.
- [x] Captured an updated screenshot of the awaiting-review state.
- [ ] Review the full desktop Figma page at presentation scale and complete accessibility/keyboard and browser end-to-end verification after authorized deployment access returns.


## Desktop completion and accessibility pass — 19 December 2026

- Added first-pass editable Figma desktop frames for Explore, Saved Library, SOS, Community Reporting and Moderation Audit Log; updated the four Scoring Lab review-state prototypes to remove fabricated scores, weights, reviewer identities and timestamps.
- GitHub Actions CI passed for both Figma workflow documentation commits: `50483622674` and `50483677685`.
- Added a global keyboard-visible focus treatment for links, buttons, form controls, summaries and focusable elements, with a forced-colors fallback and scroll margins. Existing reduced-motion support remains in place.
- Source inspection confirms labels on key search/report forms and status announcements on key asynchronous states. This is a source-level review, not a completed assistive-technology or browser audit.
- Remaining desktop accessibility QA: keyboard traversal on every route, screen-reader announcements/landmarks, contrast verification for all component states, focus restoration after dialogs/menus, and responsive zoom/reflow checks.
- Browser E2E remains blocked by deployment protection; Vercel Hobby deployment quota previously returned HTTP 402. Do not mark the latest commits as production-deployed until a READY deployment points at the latest commit.
- Real moderator/ordinary-user/recused-moderator end-to-end tests remain blocked until an authorized moderator test identity is provided.


## Production browser access audit — 19 December 2026

- A read-only desktop browser inspection was run against the current production alias at 1920 × 962.
- All ten requested routes (`/`, `/explore`, `/routes`, `/saved`, `/trip`, `/account`, `/sos`, `/report`, `/my-reports`, `/admin`) redirected to the Vercel authentication page before SafePath loaded.
- This confirms Vercel Deployment Protection is blocking unauthenticated browser QA. No sign-in, bypass, form submission or other side effect was attempted.
- No SafePath app-side console/runtime result can be inferred from this run because the application JavaScript did not load. The browser inspection is therefore a blocker finding, not a successful E2E test.
- Next required step for browser QA: an authorized preview/deployment-protection access path must be available. Keep the protection enabled; do not weaken production access controls merely to make tests pass.


- Follow-up accessibility refinement: marked the active primary desktop navigation link with `aria-current="page"` on the map home, Explore, Routes, Saved and Trip screens so assistive technology can identify the current destination. GitHub Actions validation is pending for these changes.


### Desktop accessibility follow-up — 19 Dec 2026
- Confirmed successful GitHub Actions CI for the five primary desktop active-navigation changes and the browser-audit documentation update (runs 50486124994, 50486131262, 50486135140, 50486140366, 50486144969, 50486154590, and 50486099659).
- Source-reviewed Account, Community Reporting, My Reports, Admin Overview, Moderation Queue, Audit Log and Scoring Lab. Account/report form controls have explicit label associations; status and success/loading feedback use status or alert semantics; the report and account forms expose field labels and privacy guidance.
- Added `aria-current="page"` to the active navigation item in Admin Overview, Moderation Queue, Audit Log and Scoring Lab. This complements the earlier five primary-screen navigation updates.
- Remaining accessibility verification: authenticated browser/screen-reader pass, keyboard traversal and focus order across all desktop screens, and a full icon-only control/name audit. Production browser checks remain blocked by Vercel Deployment Protection; this protection remains enabled.


### Desktop accessibility and visual consistency completion pass — 19 Dec 2026

**Source-level accessibility updates**
- Converted the primary desktop rail on Map, Explore, Routes, Saved, Trip and Account from a labelled `aside` to a semantic `nav` landmark. Existing visible focus indicators and active-page semantics remain in place.
- Added `aria-pressed` state to the Sign in / Create account mode controls.
- Added live status semantics to asynchronous loading states on Saved, Account, SOS, Admin Overview, Moderation Queue, Audit Log and Scoring Lab, including the moderation report-list loading state.
- Switched Login and My Reports to the approved shared light theme; Report was already aligned. Account and the other signed-in desktop surfaces use the same light-first palette.
- Reviewed form labels, checkbox labels, status/error announcements, search result controls, route mode controls, and admin verification checklist associations. Existing form fields use explicit labels or wrapping labels; error feedback uses alert semantics and result/status regions use live announcements.

**Figma desktop visual consistency and data-integrity updates**
- Map Home: removed the unsupported nearby-area score/sample locations and coloured time/data bars. Replaced them with explicit unavailable/not-connected states.
- Route Planner: removed placeholder suggested/alternative route cards and replaced them with a truthful no-results state until both places are selected and a routing provider responds.
- Trip Mode: removed the sample active trip, sample origin/destination and fabricated 25% progress. Replaced with the no-active-journey state and privacy guidance.
- Account: removed the sample email address and aligned the canvas background with the shared light surface.
- Admin Overview: removed legacy illustrative activity/map content and unsupported time filters; added an explicit no-live-records state.
- Scoring Lab: rebuilt the Figma screen to match the implemented evidence-dimensions, dataset-readiness and publication-gates workspace. Removed old preview-map shapes and weighting sliders; no sample areas, scores or weights remain.
- Moderation Queue: aligned the admin rail with implemented workspaces and hid decision actions when no report is selected.
- Audit Log: corrected the title and aligned navigation. All four admin screens now show only implemented destinations: Overview, Map workspace, Moderation queue, Scoring Lab and Audit log.
- Captured and visually inspected desktop Figma frames for Map Home, Explore, Saved, Route Planner, Trip, Account, SOS, Community Reporting, Admin Overview, Moderation Queue, Scoring Lab and Audit Log. The editable Figma frames remain the design reference.

**Verification boundary / remaining checks**
- GitHub Actions runs for the latest light-theme, loading-status and semantic-navigation changes were still queued/in progress at the time of this update; do not mark them passed until their conclusions are successful.
- The production browser audit remains blocked by Vercel Deployment Protection. No app runtime, keyboard-only browser traversal or screen-reader interaction could be verified against the protected deployment. Protection remains enabled; a permitted authenticated preview path is still required for those checks.
- This is a source and Figma design audit, not a formal WCAG conformance certification. Follow-up should include authenticated browser keyboard traversal, screen-reader announcement checks, zoom/reflow and contrast verification once the protected deployment can be accessed.

- Follow-up Figma alignment: Admin Overview KPI labels now match Pending, Under review, Needs information and Review due; Moderation Queue now shows all seven implemented status filters (All waiting, Review due, Pending, Under review, Needs info, Approved, Rejected), with chip sizing corrected to avoid clipping.
- CI follow-up: all latest accessibility/light-theme changes and semantic navigation landmark changes passed GitHub Actions. Successful runs include 50487522818, 50487518734, 50487515024, 50487510914, 50487507601, 50487503487, 50487499439, 50487495402, 50487491795, 50487597472, 50487591643, 50487586468, 50487581674, 50487576327, 50487570154 and 50487633813.

- Archived (hidden, not deleted) 25 legacy Figma frames containing synthetic incident feeds, fabricated area scores, sample locations, or unimplemented review flows. The 12 current desktop/admin frames remain visible as the canonical design set; the archived frames are retained for reversible design history only.
- Final source-level status refinements: the Account sign-in-required state is announced as an alert, and the SOS trusted-contact count announces updates politely.


## Production 5 — release readiness checkpoint (19 December 2026)

### Verified
- [x] Confirmed GitHub `master` points to `0119cdc2257c83c8124cf3d2afbd33426164ca68`.
- [x] Confirmed GitHub Actions CI run `50488104269` for that exact commit completed successfully.
- [x] Confirmed the Vercel project is linked to `ImranMZ/saferoute-pakistan` and is on the Hobby plan.
- [x] Confirmed expected public client configuration entries exist for Supabase URL, Supabase publishable key and Mapbox browser token. Secret values were not retrieved.
- [x] Confirmed SSO deployment protection remains enabled for Vercel-hosted deployment URLs.

### Still open — do not mark Production 5 complete
- [ ] Latest GitHub commit `0119cdc2257c83c8124cf3d2afbd33426164ca68` is not yet confirmed deployed. The newest READY production deployment inspected is `dpl_G9Vv4xDsaqKdRDLUkoYHqphripCV`, running older commit `705b00eda5ff9960eba2d2e2b5b811ef6e82e26a`.
- [ ] Do not trigger repeated Vercel deployment API requests while the previously observed Hobby deployment quota window may still be active. Retry once the quota is known to have reset; do not upgrade the plan or weaken protection.
- [ ] Browser E2E remains blocked: the prior read-only inspection of ten desktop routes redirected to Vercel SSO before SafePath loaded. A permitted authenticated preview/browser access path is required.
- [ ] Complete desktop route-by-route functional, keyboard, focus, responsive zoom/reflow and screen-reader checks after authorized access is available. Source-level accessibility review is not formal WCAG certification.
- [ ] Validate Mapbox browser-token allowed origins against the actual SafePath Vercel domains; do not expose token values in logs or documentation.
- [ ] Validate sign-in, signed-in user journeys and sign-out in an authorized browser session.
- [ ] Moderator allow/deny, recusal and evidence-access tests remain pending a real authorized moderator identity. Do not create or promote a test user implicitly.
- [ ] Complete release sign-off only after the above blockers are resolved and recorded.

**Release status:** source and CI checks are green; deployment freshness and authenticated runtime QA remain outstanding. Production 5 is not complete. Production 6 dataset work remains deferred until Production 5 is closed.


## Production 5 — deployment and access follow-up (19 December 2026)

- [x] Confirmed GitHub Actions CI run 50492910752 for commit 85ae21ec4a8bf94c9c442eeb1d48b410d70943f0 completed successfully.
- [x] Confirmed Vercel production deployment dpl_ADp1qh9SD9L3Zp3Rjj66s6x3Cya4 is READY and is built from that exact latest commit (85ae21ec4a8bf94c9c442eeb1d48b410d70943f0). The prior stale-deployment blocker is resolved.
- [ ] Authenticated browser QA remains blocked. The shared Browser Use session has no interactive preview in the user's ChatGPT interface and is unauthenticated; it still redirects to Vercel Login. User is already signed in in their own browser, but that session is not shared with the cloud browser. No credentials, cookies, bypass tokens or protection settings were requested or changed.
- [ ] Verify the new READY deployment through an authorized browser session, including desktop routes, account journeys, keyboard/accessibility and responsive checks.
- [ ] Confirm Mapbox public-token allowed origins for the actual Vercel deployment domains without exposing the token.
- [ ] Moderator authorization, recusal and evidence-access tests remain pending a legitimately designated moderator identity.
- [ ] Final Production 5 sign-off remains open until the runtime and authorization checks above are completed.

**Current release status:** latest source is deployed and CI is green; browser QA, Mapbox origin validation and moderator-role testing remain outstanding. Production 5 is not yet complete. Production 6 dataset design remains deferred.


## Production 6 — Pakistan Safety Dataset kickoff (19 December 2026)

- [x] Started Production 6 after the Production 5 deployment-freshness blocker was resolved; Production 5's authenticated browser QA, Mapbox-origin validation, and moderator-role checks remain open and are tracked separately.
- [x] Inspected the live Supabase schema read-only: existing tables cover community reports/moderation, profiles, saved items and trusted contacts; no dedicated safety dataset tables currently exist.
- [x] Confirmed community reports are private user-submitted observations and must not be merged with official/historical dataset records.
- [x] Added `docs/PAKISTAN_SAFETY_DATASET.md` defining the source registry, incident-vs-aggregate separation, provenance, coverage, private staging, publication gates, category proposal, privacy rules, and Lahore pilot exit criteria.
- [x] Reviewed current Supabase guidance and changelog. New public tables require deliberate grants; grants and RLS are separate controls. Keep staging and import audit records private, grant only necessary public SELECT, and never expose service-role credentials. Official references: https://supabase.com/docs/guides/api/securing-your-api ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://supabase.com/docs/guides/deployment/database-migrations ; https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
- [ ] Complete source-by-source verification for Punjab Police, Lahore Police, Punjab Bureau of Statistics, Pakistan Bureau of Statistics, Punjab open-data/catalogue resources, and credible institutional sources. Record exact documents, availability, formats, terms, time span, and geography; discovery targets are not yet approved sources.
- [ ] Finalize the data contract and normalized taxonomy against actual source fields.
- [ ] Create versioned schema only after source/data-contract review; include private candidate staging, separate aggregate statistics, public published-only read paths, RLS/grants, and tests.
- [ ] Run a reproducible Lahore pilot import only from an accepted source; no synthetic or placeholder incidents.
- [ ] Produce a coverage/quality report and approve any city expansion only after review.

**Production 6 status:** architecture and governance documented; source audit in progress. No dataset tables or incident records have been created, imported, or published. Lahore is the proposed pilot, not a claim that a usable Lahore incident-level source has already been found.
