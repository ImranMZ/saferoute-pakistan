# Production 8 — Release acceptance

**Status:** In progress. This document defines the release gate and records evidence honestly; a checklist is not a substitute for running the tests.

## Current verified baseline

- The application has dedicated routes for the home/map workspace, Explore, Routes, Report, SOS, account/authentication, My Reports, Saved items, Admin/moderation, the Lahore synthetic demo, and the Punjab synthetic dataset explorer.
- Main application routes inspected in source expose a main landmark and page-level heading.
- Explore, Routes, Report, and SOS contain user-facing loading/error handling; the map components contain map error handling.
- A reduced-motion media query is already present in the global stylesheet.
- Production 8 provides a consistent `:focus-visible` outline, forced-colors focus treatment, reduced-motion overrides, and a global skip link targeting `main-content` on the major routes.
- Map and route-map components now expose labelled map regions, polite loading/setup announcements, and alert semantics for map failures.
- Added `scripts/validate-accessibility-basics.mjs` and wired it into GitHub Actions to guard skip-link targets, keyboard focus, reduced motion, forced colors and map status semantics. This is a source-level baseline check, not a replacement for browser/screen-reader testing.
- Source review confirms responsive CSS breakpoints exist for the map workspace, Explore, Routes, Saved, SOS and Admin layouts. Actual visual viewport/zoom testing remains unperformed.
- GitHub Actions runs `50513046186` and `50513148615` completed successfully. They passed Lahore fixture validation, deterministic Punjab fixture regeneration/diff check, Punjab safeguards validation, accessibility baseline validation, ESLint and the Next.js production build. This confirms the source/build baseline only; it does not replace browser or assistive-technology acceptance.
- No browser automation/test framework is currently configured in `package.json`. No authenticated browser, screen-reader, or real-device test is claimed as performed. The CI accessibility script validates source-level invariants only. Per the current project decision, all acceptance testing is deferred until the remaining implementation work is frozen.

## Route-by-route desktop and mobile test matrix

Run each route at desktop (1440×900) and mobile (390×844), then repeat at 200% browser zoom. Record browser/version, viewport, account role, result, and a screenshot or trace for each failure.

| Route | Desktop + mobile checks | Failure/empty/loading checks |
|---|---|---|
| Home / map | Navigation, map controls, search, panels, responsive layout, keyboard order | Map token/provider unavailable, no search results, map load failure |
| Explore | Search/filter interaction, result selection, map/list synchronization | Empty results, provider timeout, malformed response, rate limit |
| Routes | Origin/destination entry, mode selection, route display, save/share controls | Missing inputs, no route, routing provider timeout/429/5xx |
| Report | Required fields, validation, evidence selection, submit feedback | Signed-out state, invalid fields, upload failure, duplicate/retry behavior |
| SOS | Trusted-contact list, explicit location-sharing consent, revoke/stop flow | Location denied/unavailable, no contacts, permission/session error |
| Login / account | Keyboard form completion, validation, sign-in/out and session expiry | Invalid credentials, network failure, expired session |
| My Reports / Saved | Owner-scoped list/detail and empty states | Signed-out state, no records, read/delete failure |
| Admin / moderation | Authorized role access, review workflow and audit visibility | Ordinary-user denial, recusal denial, no pending reports |\n| Lahore / Punjab demo | Supabase data load, visible synthetic disclaimers, map markers, city/category filters and search | Empty dataset, Supabase read failure, missing/invalid synthetic labels, map token failure |\n| Global synthetic-data setting | Default OFF, toggle ON/OFF, preference persists across reloads/tabs, all demo routes/overlays hidden when OFF, regular app flows remain available | Storage unavailable, stale open tabs, route entered directly while disabled |

## Accessibility acceptance

- [ ] Keyboard-only: all interactive controls reachable in a logical order; no keyboard traps; Enter/Space activate controls as expected. Source-level focus and skip-link support is implemented; manual verification remains open.
- [x] Implement global visible focus styling, forced-colors focus styling and skip-to-main-content navigation.
- [ ] Verify focus rings are never clipped or obscured; verify modal/dialog focus is managed and returned appropriately.
- [ ] Screen reader: landmarks, headings, form labels, validation errors, status updates, and map alternatives are understandable. Map regions and loading/error announcements now have explicit semantics; test with real screen readers.
- [ ] Zoom/reflow: no loss of content or functionality at 200% zoom and 320 CSS-pixel width; no unintended horizontal scrolling. Responsive CSS breakpoints were source-reviewed; visual verification remains open.
- [x] Keep the global `prefers-reduced-motion: reduce` override and add CI validation for its presence.
- [ ] Verify actual animated screens and map transitions honor reduced motion.
- [ ] Color/contrast: text, controls, focus indicators, and status colors meet WCAG 2.2 AA contrast expectations; meaning is not conveyed by color alone.
- [ ] Touch: mobile targets are comfortably operable and do not overlap.

## Reliability and failure-state acceptance

- [ ] Every asynchronous page exposes a visible loading state and does not leave a permanent spinner after failure.
- [ ] Empty states distinguish “no records/results” from unavailable or failed data.
- [ ] API errors are actionable and do not expose secrets, stack traces, internal SQL, or private report data.
- [ ] Retry actions do not create duplicate reports or duplicate trusted contacts.
- [ ] Location permission denial is handled without repeated prompts or implied emergency dispatch.
- [ ] Map/routing provider failures do not present stale or fabricated routes as current.

## Security and performance release checks

- [ ] Confirm no service-role key or other secret appears in client bundles, source maps, logs, or public environment variables.
- [ ] Confirm deployment protection remains enabled and private pages/APIs deny unauthenticated or unauthorized access.
- [ ] Confirm report/evidence/contact data remain owner-scoped; moderation evidence access remains role- and recusal-aware.
- [ ] Check dependency/build output for actionable vulnerabilities and resolve or document accepted risk.
- [ ] Measure production route load, client bundle, map initialization, and API latency on desktop and a mid-range mobile device.
- [ ] Verify cache behavior does not expose private or user-specific responses across accounts.
- [ ] Verify the deployed production commit SHA equals the reviewed GitHub commit SHA.

## Release decision

**Do not approve public-safety launch** until the build is green, browser and accessibility checks have actual recorded evidence, authenticated permissions have been tested with authorized accounts, and the final deployed commit is verified. A failed provider, unavailable data, or no data must never be described as evidence that an area is safe.
