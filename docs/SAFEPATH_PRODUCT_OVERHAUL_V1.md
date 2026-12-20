# SafePath Product Overhaul v1

> Working master plan and live progress log. Update this document in the same change set as each meaningful implementation milestone.

- **Working branch:** `overhaul/safepath-product-v1`
- **Baseline:** `master` at `f3873aabb0cd6a073d505338e658e05594875c2a`
- **Status:** Implementation in progress; latest branch CI passes, but route acceptance and browser QA remain incomplete
- **Draft PR:** [#10 — SafePath product-wide UX and design overhaul](https://github.com/ImranMZ/saferoute-pakistan/pull/10)
- **Scope:** Public portal, administration portal, shared design system, content, navigation, accessibility, functional consistency and release readiness.

## 1. Product goal

Make SafePath one coherent platform with two clearly differentiated experiences:

- **Public portal:** help people understand area-level safety information, plan journeys, find help and participate in community reporting.
- **Operations portal:** give authorised staff clear, safe workflows to review reports, manage assistance operations, verify information and oversee the platform.

Every page must have a clear purpose, plain-language wording, a predictable layout and only the controls needed for its task. A visual redesign must not weaken authentication, permissions, emergency safeguards, privacy or data integrity.

## 2. Non-negotiable product principles

1. Plain language before internal or technical terminology.
2. One authoritative design system; no growing stack of corrective CSS overrides.
3. Navigation reflects user tasks, not internal organisational jargon.
4. Related pages share layouts, components, labels and interaction patterns.
5. Every control has a real, understandable outcome; no decorative or dead controls.
6. Loading, empty, error, success and permission-denied states are designed consistently.
7. Synthetic Mode is clearly identified and safely isolated from production writes and real dispatch.
8. Do not imply that illustrative or synthetic information is verified, live or predictive.
9. Keep emergency access prominent and accessible.
10. No deployment while the known Vercel build-rate limit blocks it; do not repeat failed deployment attempts.

## 3. Proposed information architecture

### 3.1 Public portal

Primary navigation:

| Destination | Purpose | Existing route candidates |
|---|---|---|
| Home | Starting point and key actions | `/` |
| Safety map | Explore area-level safety information | `/safety-map` |
| Plan journey | Compare routes and manage journeys | `/routes`, `/trip` |
| Get help | Emergency guidance, nearby facilities and assistance | `/nearby`, `/request-assistance`, `/my-assistance` |
| Community | Submit reports and track submissions | `/my-reports`, `/report` |

Profile/account area:

- Account and preferences: `/account`, `/settings`
- Saved places: `/saved`
- Notifications: `/notifications`
- Ride safety: `/ride-safety`
- Help and methodology: `/help`, `/data-methodology`
- About and exhibition content: `/about`, `/exhibition` (review necessity and remove duplication, not content blindly)

The final route mapping must be confirmed by a full repository inventory before moving, merging or deleting routes. Preserve existing deep links or provide redirects where routes are retired.

### 3.2 Administration portal

Proposed primary navigation:

1. **Overview** — workload, important alerts and next actions.
2. **Reports** — community report queue, review, verification and decisions.
3. **Assistance** — assistance requests, patrol units and assignments.
4. **Verification** — verification checks, evidence and re-review.
5. **Staff and access** — staff, roles, permissions and access requests.
6. **Platform** — data, system health, audit history, methodology and settings.

Candidate existing routes:

| Proposed section | Existing routes |
|---|---|
| Overview | `/admin` |
| Reports | `/admin/reports` |
| Assistance | `/admin/patrol` |
| Verification | `/admin/verification` |
| Staff and access | `/admin/team` |
| Platform | `/admin/data`, `/admin/health`, `/admin/audit`, `/admin/scoring`, `/admin/settings` |

Do not merge routes until their permissions, data sources and workflows have been inspected. Platform can use a secondary navigation or tabs where that improves clarity.

## 3.3 Route inventory — first pass

The source-tree inventory contains 38 page routes, four API route handlers and one authentication callback handler. The officer workspace is classified under field operations rather than the public portal. This table is the route-purpose baseline; “Initial pass” means a first review only, not completed page acceptance. Routes marked as supporting/internal must be checked for direct-entry behaviour, inbound links and whether they should remain in normal navigation.

| Experience | Route | Initial classification | Audit state |
|---|---|---|---|
| Public | `/` | Home | Initial pass |
| Public | `/safety-map` | Safety map | Initial pass |
| Public | `/routes` | Journey planning | Initial pass |
| Public | `/nearby` | Nearby help/facilities | Initial pass |
| Public | `/my-reports` | Community report history | Initial pass |
| Public | `/report` | Submit a report | Initial pass |
| Public | `/request-assistance` | Request assistance | Initial pass |
| Public | `/my-assistance` | Assistance history | Initial pass |
| Public | `/saved` | Saved places | Route reference confirmed |
| Public | `/trip` | Saved/current trips | Route reference confirmed |
| Public | `/ride-safety` | Ride safety | Initial pass; live functions paused in sample mode |
| Public | `/notifications` | Notifications | Route reference confirmed |
| Public | `/account` | Account | Route reference confirmed |
| Public | `/settings` | Settings and sample data mode | Initial pass |
| Public/support | `/help` | Help centre | Route reference confirmed |
| Public/support | `/data-methodology` | Data explanation | Initial pass |
| Public/support | `/about` | About SafePath | Route reference confirmed |
| Public/support | `/sos` | Emergency options | Initial pass; external actions blocked in sample mode |
| Public/support | `/exhibition` | Legacy demonstration route | Redirects to `/settings` |
| Public/support/admin | `/demo`, `/punjab-demo`, `/simulation/moderation` | Legacy demonstration routes | Redirect to shared Sample data mode or protected admin reports |
| Public/auth | `/login`, `/forgot-password`, `/reset-password` | Authentication | Route reference confirmed |
| Admin | `/admin` | Overview | Initial pass |
| Admin | `/admin/reports` | Reports | Initial pass |
| Admin | `/admin/patrol` | Assistance operations | Initial pass |
| Admin | `/admin/verification` | Verification | Initial pass |
| Admin | `/admin/team` | Staff and access | Initial pass |
| Admin | `/admin/data` | Data | Initial pass |
| Admin | `/admin/health` | System health | Initial pass |
| Admin | `/admin/audit` | Audit history | Initial pass |
| Admin | `/admin/scoring` | Safety methodology | Initial pass |
| Admin | `/admin/settings` | Settings and sample data mode | Initial pass |

Next inventory pass must inspect every route's source, inbound links, form actions, permission gates, data queries, loading/error/empty states and responsive structure. A navigation reference alone does not prove that a route is complete or functional.

## 4. Shared design foundation

### 4.1 Visual direction

Retain the existing navy and emerald identity unless the audit demonstrates a concrete accessibility or usability problem.

| Token | Proposed value | Use |
|---|---|---|
| Deep navy | `#0B1930` | Navigation and strong structural surfaces |
| Emerald | `#087A61` | Primary actions and selected states |
| Cool mist | `#F4F7FA` | Main workspace background |
| Soft surface | `#EAF0F4` | Secondary panels and controls |
| White | `#FFFFFF` | Cards and elevated surfaces |

Public pages should feel welcoming and simple. Admin pages should be precise and information-dense without feeling crowded. Both use the same typography, spacing, controls, status semantics and interaction rules.

### 4.2 Component standards

Create or consolidate shared patterns for:

- Application shell, header, sidebar and mobile navigation.
- Page heading with title, short purpose statement and primary action.
- Buttons, links, form fields, selects, filters and confirmation dialogs.
- Cards, tables, queues, detail panels and pagination.
- Status labels with text plus colour (never colour alone).
- Alerts, notices, loading skeletons, empty states and errors.
- Help text and progressive disclosure for technical detail.
- Accessible focus states, keyboard interaction and reduced motion.

### 4.3 CSS consolidation

- Identify all global stylesheets, import order, token declarations and repeated selectors.
- Select one authoritative token source.
- Consolidate overlapping public/admin shell and component rules.
- Remove obsolete declarations only after checking their consumers.
- Avoid introducing new override files as a shortcut.
- Preserve responsive and accessibility behaviour.

## 5. Plain-language content standard

Use short, task-oriented wording. Explain what a user can do and what happens next.

| Avoid | Prefer |
|---|---|
| Command | Overview |
| Governance | Platform management |
| Data centre | Data |
| Moderation | Review reports |
| Escalation | Escalated request |
| Synthetic read data | Sample data mode |
| Capability matrix | Staff permissions |
| Review due | Needs re-review |
| Return to user workspace | Open public portal |

Do not expose migration phases, schema names, implementation notes or unfinished engineering plans in ordinary product UI. Keep technical diagnostics in a restricted technical view.

Each page should contain:
1. A clear page title.
2. One short sentence explaining its purpose.
3. A visible primary action where applicable.
4. The content needed for the task.
5. Secondary explanations only when useful.

## 6. Page-by-page overhaul checklist

This is the working acceptance checklist. A route is checked only after its layout, copy, controls, states, responsive behaviour and permission/data boundaries have been reviewed. A wording-only change does not count as a completed page redesign.

### Public portal — 27 routes

- [ ] `/` — Home: clear first steps, primary actions, concise safety limitations.
- [ ] `/safety-map` — Map: legend, filters, map controls, selected-area details and mobile map behaviour.
- [ ] `/routes` — Journey planner: origin/destination, route comparison and clear route context.
- [ ] `/trip` — Saved/current trips: clear trip status and actions.
- [ ] `/nearby` — Nearby help: facility details, source limitations and clear next steps.
- [ ] `/request-assistance` — Assistance form: fields, validation, privacy, confirmation and sample-mode isolation.
- [ ] `/my-assistance` — Assistance history: understandable statuses and safe location links.
- [ ] `/sos` — Emergency options: clear choices, safety boundaries and accessible actions.
- [ ] `/report` — Report form: plain-language guidance, validation and submission result.
- [ ] `/my-reports` — Community reports: status definitions, history and next actions.
- [ ] `/ride-safety` — Ride safety: explain supported functions and sample-mode restrictions.
- [ ] `/saved` — Saved places: empty state, saved items and removal behaviour.
- [ ] `/notifications` — Notifications: read state, settings and empty/error states.
- [ ] `/account` — Account details: profile data and account actions.
- [ ] `/settings` — Preferences: clear groups and one shared Sample data mode control.
- [ ] `/help` — Help centre: task-based guidance and working support links.
- [ ] `/data-methodology` — Data explanation: source limits and one shared page frame.
- [ ] `/about` — About: concise purpose and no duplicated marketing content.
- [x] `/exhibition` — Retired as a separate experience; redirects to Settings and the shared Sample data mode switch.
- [x] `/explore` — Legacy map URL already redirects to the canonical `/safety-map` page.
- [ ] `/start` — Onboarding: clear steps, skip/back behaviour and responsive form controls.
- [x] `/demo` — Retired as a separate experience; redirects to Settings and the shared Sample data mode switch.
- [x] `/punjab-demo` — Retired as a separate experience; redirects to Settings and the shared Sample data mode switch.
- [x] `/simulation/moderation` — Retired as a separate experience; redirects to the permission-protected admin Reports page.
- [ ] `/login` — Authentication: clear sign-in, guest and error states.
- [ ] `/forgot-password` — Password recovery: clear request and confirmation states.
- [ ] `/reset-password` — Password reset: validation and expired-link states.

### Administration and field operations — 11 routes

- [ ] `/admin` — Overview: prioritised work, useful counts, alerts and next steps.
- [ ] `/admin/reports` — Reports: queue, filters, detail, review checklist and decision history.
- [ ] `/admin/patrol` — Assistance: requests, unit availability, assignment and status.
- [ ] `/admin/verification` — Verification: checks, evidence access and re-review.
- [ ] `/admin/team` — Staff/access: roles, permissions and approvals.
- [ ] `/admin/data` — Data: source ownership, freshness, sample data and safe actions.
- [ ] `/admin/health` — System health: service state, limitations and actionable diagnostics.
- [ ] `/admin/audit` — Audit history: actor, action, affected record and timestamp.
- [ ] `/admin/scoring` — Safety methodology: data limitations and publication requirements.
- [ ] `/admin/settings` — Settings: supported preferences, Sample data mode and access boundaries.
- [ ] `/officer` — Field officer workspace: shift controls, location sharing, assignment actions and role restrictions.

### Shared components and route handlers

- [ ] Public navigation: labels, active states, mobile overflow and deep links.
- [ ] Admin navigation: labels, active states, mobile overflow and deep links.
- [ ] Public/admin shells: consistent headings, content widths, page spacing and footers.
- [ ] Shared controls: buttons, forms, filters, status labels, alerts and empty/error/loading states.
- [ ] Maps: keyboard alternatives, readable legends and mobile interaction.
- [ ] API route handlers: `/api/admin/reports/[reportId]/evidence/[evidenceId]`, `/api/emergency-facilities`, `/api/places`, `/api/routes`, and `/auth/callback`.
- [ ] Authentication, role checks, evidence access, recusal, audit and emergency safeguards.
- [ ] Sample data mode: shared persistence, coherent data and no live writes/dispatch/notifications.
- [ ] Responsive, keyboard, screen-reader and reduced-motion review across all routes.

## 7. Functional and safety requirements

- Keep authentication and server-side permission checks authoritative.
- Do not grant elevated access through UI labels or client-side state.
- Synthetic Mode must use coherent sample data across relevant public and admin views.
- Synthetic actions must not mutate production records, dispatch real units or trigger real-world notifications.
- Switching Synthetic Mode off must restore normal data sources predictably.
- Do not represent sample data as live or verified.
- Preserve privacy protections, evidence access controls, recusal rules, audit history and escalation safeguards.
- Emergency access must remain easy to find and must not be represented as a guaranteed emergency response service.
- Every form must explain required information, validation and submission result.
- Every navigation item must resolve to a valid route and show the correct active state.

## 8. Execution phases and exit criteria

| Phase | Work | Exit criteria | Status |
|---|---|---|---|
| 1 | Repository and product audit | 38 page routes and 5 route handlers inventoried; source/action audit and risk register still to complete | Inventory captured; audit in progress |
| 2 | Design foundation | One token system and reusable page/component patterns | Audit in progress |
| 3 | Public portal | All public journeys use the agreed IA and shared patterns | In progress |
| 4 | Admin portal | All admin workflows use agreed navigation and page patterns | In progress |
| 5 | Content and terminology | UI wording reviewed across all routes; internal jargon removed | In progress |
| 6 | Functional consistency | Permissions, data, Synthetic Mode and actions remain correct | In progress |
| 7 | Integration and release readiness | Changes integrated, CI passes, deployment availability confirmed | Not started |

## 9. Repository audit register

Initial source observations (baseline commit):

- `src/app/layout.tsx` imports several global CSS files, including foundation and override layers.
- `src/app/globals.css` contains an earlier set of global theme tokens.
- `src/app/safepath-design-foundation.css` and `src/app/safepath-design-overrides.css` contain later design layers. Their overlapping responsibilities need a selector/token audit before consolidation.
- `src/components/workspace-navigation.tsx` contains primary, personal and account destinations in one navigation component; the grouping and labels need simplification.
- `src/components/admin-navigation.tsx` currently groups items under COMMAND, MANAGEMENT and GOVERNANCE, and includes a collapsible sidebar plus a second mobile navigation.
- `src/app/page.tsx` is a four-card workspace launcher but presents itself as a dashboard; its actual user purpose needs to be made explicit.
- `src/app/admin/page.tsx` presents moderation metrics and a restricted access check; retain the permission boundary while improving the overview.
- `src/app/admin/settings/page.tsx` exposes implementation and migration language in its controls list; rewrite for administrator comprehension and distinguish implemented controls from pending/not-configured controls.
- Existing admin pages use different permission RPCs and data loading patterns. Audit them before refactoring; do not weaken access checks to make the UI appear consistent.
- Initial route-level review covered the public home, safety map, journey planner, nearby facilities, community reports and settings, plus admin overview, reports, verification, assistance/patrol, staff, data, system health, audit history, methodology and settings. This is a representative first pass, not yet a full exhaustive route-by-route inventory.
- The root layout imports multiple global stylesheets. `globals.css`, `safepath-design-foundation.css` and `safepath-design-overrides.css` each declare global/theme tokens. The override layer establishes the current navy/emerald palette, but token ownership and theme-selector behaviour need a controlled CSS audit before consolidation.
- The first token audit found conflicting definitions for the same variables: display/UI fonts are declared as Bricolage Grotesque/Instrument Sans and later as Inter; card radius appears as 14px, 16px, 18px, 20px, 24px and 26px; motion durations and status/accent colours also vary between layers. Some differences are scoped to theme or desktop media queries, so they must be reconciled deliberately rather than deleted with a broad text replacement.
- Centralised the new public report, assistance, SOS and methodology workspace frame rules in `safepath-design-overrides.css` and removed their separate layout additions from page-specific stylesheets.
- Removed duplicate root/light-theme token blocks from `globals.css` and `safepath-design-foundation.css`; the final light-theme palette, typography, spacing, motion, status colours and compatibility aliases now live in the shared design override token block. Existing dark-theme selectors and legacy component-specific rules remain for the next cascade/accessibility review.
- Synthetic Mode provider and safeguards are established work and must be preserved.
- Initial public and admin navigation wording has been simplified, but the underlying number and grouping of destinations has not yet been structurally reduced.
- Public home copy now describes the four primary tasks rather than referring to an abstract set of workspaces.
- Admin settings copy now describes controls and their availability in plain language. Existing technical/security boundaries remain visible without exposing internal migration phase names.

**Inventory still required:** all route directories, page components, shared components, CSS imports/selectors, route links, forms/actions, permission gates, data queries, loading/error/empty states, and mobile layouts. This list is not yet a claim of exhaustive coverage.

## 10. Progress log

### 2026-12-20 — Audit and navigation/content baseline

- Created isolated branch `overhaul/safepath-product-v1` from the validated master baseline and opened draft PR #10.
- Added this living plan, first-pass public/admin route inventory and implementation checklist.
- Simplified public navigation labels and removed duplicate sidebar entry points while preserving route destinations.
- Replaced abstract admin navigation group names with Operations, Management and Platform; clarified the labels for reports, assistance, staff access, data, audit and methodology.
- Rewrote public home, safety map and journey-planner copy so users can understand the main tasks and sample-data limitations.
- Rewrote admin settings, staff-role, reports, verification, data, health, audit and methodology descriptions in plain language.
- Clarified that approving a community report is a publication decision, not independent confirmation that an incident occurred.
- Simplified report terminology so public submission and history pages consistently use “community report”.
- Removed the separate Exhibition Mode entry point from admin Data and removed links to separate demo experiences from public Settings. The shared Sample data mode setting is the primary switch.

### 2026-12-20 — Shared layouts and visual foundation

- Added a public-only site chrome boundary so the public footer and floating SOS shortcut are not rendered inside the restricted admin workspace.
- Replaced the data-methodology page's standalone navigation (including an outdated `/explore` link) with the shared public navigation and public workspace frame.
- Aligned report submission, community report history, assistance requests, assistance history and SOS with the shared public navigation and responsive workspace layout.
- Kept the parent Community and Get help navigation items selected while users open their related submission, SOS and assistance pages.
- Centralised the new public report, assistance, SOS and methodology workspace frame rules in `safepath-design-overrides.css` and removed their separate layout additions from page-specific stylesheets.
- Removed duplicate root/light-theme token blocks from `globals.css` and `safepath-design-foundation.css`. The final light-theme palette, typography, spacing, motion, status colours and compatibility aliases now live in the shared design override token block.
- Rebuilt the methodology page's visual styling around the shared navy/emerald tokens, surfaces, spacing and typography instead of its previous independent green palette.
- Aligned the sign-in experience's panel, form controls, focus states and map-hero accents with the shared navy/emerald/sage palette.
- Removed the methodology page's duplicate internal footer; retained its data-integrity statement as a compact note and left the shared site footer as the single page footer.
- Existing dark-theme selectors and legacy component-specific rules remain for the next cascade and accessibility review.

### 2026-12-20 — Sample-mode safety and functional consistency

- Rewrote the global sample-data banner and admin setting copy in plain language. Both portals now use “Sample data mode” for the shared switch.
- Extended the browser-only synthetic workspace with sample assistance requests. In sample mode, requests are saved locally, use a generated sample location without requesting device geolocation, and never call the live assistance-request insert.
- Assistance history reads the local sample queue and hides external map links for sample locations. Switching modes clears the sample location from the request form, and the confirmation explicitly says “Sample request saved”.
- Made Ride Safety respect Sample data mode: live trusted-contact reads, device-location tracking and real ride-report submission are paused. Any previously active local tracking is marked unavailable so it cannot silently resume after switching modes.
- Aligned SOS with the shared public navigation. In sample mode, it uses local sample contacts and a message preview only; device location is not accessed, and call, SMS, WhatsApp and device-share actions are blocked.
- Kept nearby emergency-facility listings on their public directory source rather than substituting fictional facilities, and clarified that listings are not confirmed as open or operational.
- Clarified that Trip continues to show the journey saved on the user's device; Sample data mode does not invent or replace route directions.
- Simplified admin Data inventory/source-readiness wording, system-health limitations, audit privacy explanations, verification empty states, safety-score readiness and assistance-operation labels.
- Standardised report queue and overview wording (“All reports”, “Needs re-review”) and changed the administrator-facing safeguard status from “Enforced” to “Active”.
- Explicitly stated that only Moderator and Admin access is currently active; other role descriptions are planned, not active permissions.

- Removed the methodology page's duplicate internal footer, retaining one concise data-integrity note above the shared site footer.
- Updated the sign-in experience to use the shared SafePath palette rather than a separate green/cream colour system.
- Captured the complete source-tree inventory: 38 page routes, 4 API route handlers and the auth callback handler. Replaced broad portal checkboxes with route-level acceptance items so a page is not marked complete after a copy-only change.
- Simplified the public navigation labels to “Safety map” and “Community”. Reduced the admin mobile navigation to three priority destinations plus an accessible “More” menu, keeping all existing destinations available. Reused the shared mobile menu control styling for consistent sizing and selected-state feedback.
- Renamed the account page heading to “Account details” and clarified its purpose, removing the overlap with the separate Settings page.
- Retired four standalone demonstration routes: `/exhibition`, `/demo` and `/punjab-demo` now redirect to Settings, while `/simulation/moderation` redirects to the permission-protected admin Reports page. Confirmed the older `/explore` route already redirects to the canonical Safety map. Removed the three CSS files used only by those retired experiences; existing routes remain compatible through redirects.
- Made the field officer workspace respect Sample data mode. It no longer loads live unit/assignment data, starts device-location sharing or allows shift/assignment updates while sample mode is enabled; the page explains how to return to live operations.
- Removed notification preference switches that were not connected to a live notification service, removed duplicate Account/Emergency links in Settings and rewrote the Notifications page to consistently say “Sample data mode”. The UI now states clearly that live account, SMS, email and push notifications are not available.
- Changed the sample-mode off label from “Live data” to “Normal data” so pages are not presented as live when their data source may be unavailable; clarified that sample mode blocks live dispatch and location updates.

### 2026-12-20 — Route inventory, mobile navigation and duplicate demo retirement


- Public routes and supporting/demo/authentication routes are now listed individually in the acceptance checklist; the ten admin routes are tracked separately.
- Added shared-component and route-handler acceptance checks for permissions, sample-mode isolation, navigation, accessibility and responsive behaviour.
- CI for the previous branch head passed. The current navigation and checklist commits are awaiting their own CI run; no browser-based manual QA has been run.

### Validation and release status

- Latest GitHub Actions CI run `50664157359` passed on branch head `7cb302b4e47f0d8ba6ec65b68e126d7776e5cc65`. The current code passes the repository CI workflow, including synthetic fixture safeguards, Punjab fixture checks, accessibility baseline, lint and production build.
- GitHub Actions CI run `50661326820` completed successfully on commit `1c072095a5ad96df494159be7de8e827f68723f0`. Synthetic fixture safeguards, Punjab fixture checks, accessibility baseline, lint and production build passed for the application changes in that commit.
- GitHub Actions CI run `50662849063` passed on PR head `5591fb7858833f496fde3ee55fec06a2a125dc29`.
- The latest navigation, sample-mode and checklist changes are included in the passing head above.
- Static source inspection has been extended to onboarding, help, SOS, saved-trip and supporting routes. This is not a substitute for browser-based interaction, responsive, keyboard or screen-reader testing.
- No manual tests or browser QA were run; page acceptance checkboxes therefore remain open unless a route is explicitly retired or redirected.
- Vercel continues to report the known build-rate-limit failure. No production deployment was attempted.
- The draft PR is a work checkpoint, not a release-ready change. Route consolidation, the remaining page-by-page audit, legacy component CSS review, accessibility/responsive review and final validation remain outstanding.

### Progress update template

For each subsequent milestone, record:
- Date and phase.
- Files/routes changed.
- User-facing improvements.
- Functional/security safeguards preserved.
- Validation evidence (only checks actually run).
- Remaining issues and next step.

## 11. Definition of done

The overhaul is complete only when:

- Every user-facing route has an agreed purpose and belongs to the right navigation group.
- Public and admin portals share a coherent visual language.
- No unexplained internal engineering terminology remains in normal UI.
- Duplicate or unnecessary content has been removed or consolidated with route compatibility considered.
- Forms, buttons, filters and links have clear working behaviour.
- Permissions and Synthetic Mode safeguards remain intact.
- Responsive, keyboard and screen-reader basics are addressed.
- GitHub CI passes on the overhaul changes.
- Deployment is only attempted when the platform quota permits it, and successful deployment is verified rather than assumed.


### 2026-12-20 — Latest checklist validation checkpoint

- Rechecked the draft PR head and confirmed the latest CI run (`50664157359`) completed successfully on `7cb302b4e47f0d8ba6ec65b68e126d7776e5cc65`.
- Reviewed source for onboarding (`/start`), help (`/help`), SOS (`/sos`) and saved-trip (`/trip`) behaviour, including official-access verification, local trip storage, sample-mode boundaries and user-initiated sharing.
- Kept these routes unchecked because a source read alone does not validate rendered layout, responsive breakpoints, keyboard/screen-reader behaviour or end-to-end actions.
- The four retired/redirected route items remain the only completed route checkboxes. All remaining page and shared-component acceptance items are explicitly outstanding; no false completion claims were made.
- Next required work: complete browser-based route-by-route acceptance, resolve any defects, rerun CI on the final head, then review release/deployment availability.


## 9. Visual interaction milestone — shared foundation

- [x] Added a product-wide visual interaction layer to the shared design overrides.
- [x] Added distinct accent treatments for public task cards and admin workspace cards, including icon surfaces and hover feedback.
- [x] Added clearer visual hierarchy to admin workload metrics, with differentiated metric accents.
- [x] Standardised selected filter/tab states, form focus feedback, disabled-control affordances and semantic success/warning/error surfaces where the existing page classes expose those states.
- [x] Preserved the existing navy/emerald identity and added supporting blue, purple and amber semantic accents.
- [x] Respected reduced-motion preferences and avoided hover lift on touch-only devices.
- [ ] Page-specific visual refinement and functional review remain open for all 38 routes.
- [ ] Contrast, keyboard, responsive and real-browser verification remain open; CSS implementation is not acceptance evidence by itself.

### Progress log

- **2026-12-20 — Shared visual interaction layer:** Added differentiated colour, icon surfaces, interactive card feedback, admin metric hierarchy, semantic status surfaces and consistent control states in `src/app/safepath-design-overrides.css`. This is a shared foundation milestone, not completion of page-by-page redesign. The route checklist remains open pending page-specific implementation and end-of-project verification.


### Page-family implementation pass

- [x] Safety map: differentiated discovery controls, selected-place surfaces, map legend and synthetic-data indicator.
- [x] Journey planning: origin/destination markers, route cards, mode controls and safety/context notes.
- [x] Nearby help: category filters, facility result selection and source note.
- [x] Report submission: form field hierarchy, privacy guidance, caution notice and feedback states.
- [x] Settings: preference-group surfaces, jump navigation and sample-data mode panel.
- [x] Admin reports: queue selection, status pills, detail metadata, evidence and review boundary surfaces.
- [ ] These are visual implementation checks only; verify every state and control at final functional/accessibility QA.


### Page-family implementation pass — assistance and operations

- [x] Assistance request/history: request steps, confirmation, form sections, disclaimers and history cards.
- [x] SOS: high-visibility emergency action treatment, calmer trusted-contact management and limitation notice.
- [x] Community report history and notifications: scannable record cards and clear empty states.
- [x] Ride safety: active-session, check-in, emergency, setup and privacy surfaces differentiated by state.
- [x] Help centre: task-oriented topic cards and information notices.
- [x] Admin patrol, verification and team: operational record panels, metrics and governance surfaces.
- [ ] Final route-by-route interaction, keyboard, contrast and viewport checks remain outstanding.


### Page-family implementation pass — platform and account

- [x] Admin data and health: dataset/readiness and provider-status panels.
- [x] Admin audit: searchable record surface, timeline entries and rationale details.
- [x] Admin scoring: explicit non-published-score boundary, methodology dimensions and readiness gates.
- [x] Admin settings/governance: consistent governance panels and metrics.
- [x] Data methodology: principle cards, dark explanatory section, tier treatments and integrity boundary.
- [x] About and account: profile presentation, disclaimer and account form hierarchy.
- [x] Saved places and trips: record cards, route progress and offline/data limitation notes.
- [x] Login: retained map-led identity with clearer form, feedback and action states.
- [ ] Password recovery/reset and remaining supporting routes still need page-specific pass and final QA.


### Page-family implementation pass — remaining supporting screens

- [x] Password recovery and reset: shared authentication form, feedback and privacy treatments.
- [x] Onboarding wizard: progress, choice selection, step surfaces and responsive action layout.
- [x] Admin overview: dashboard metrics and destination-card hierarchy.
- [x] Field-officer workspace: assignment and operational notice surfaces.
- [x] Shared admin/public navigation retained within the shared navigation styling foundation.
- [ ] Route-level functionality and visual acceptance are still pending; styling does not certify workflow correctness.


## Functional workflow implementation checkpoint — 20 December 2026

This checkpoint adds real local-only behaviour to previously read-only sample workflows. It does not mark any route accepted; full route, browser, permission and accessibility checks remain required.

- Added browser-local overrides for sample admin report decisions, conflict declarations and escalation state. These overrides survive page reloads and are applied to the generated sample report dataset.
- Admin Reports now records sample review decisions and escalation actions locally, updates the visible queue and creates sample audit/notification entries. These actions never write to production report tables or trigger dispatch.
- Admin Audit now includes locally recorded sample workflow events alongside generated training examples.
- Admin Assistance Operations now supports registering a fictional sample unit, marking sample requests under review and recording sample unit assignments in the current page session. No real unit or officer is contacted.
- Field Officer workspace now presents fictional sample assignments and supports local start/end shift and assignment state transitions. Sample mode does not access device location, send coordinates or contact dispatch.
- Live authentication and server-side permission checks remain in place before admin/field operation pages are exposed; Sample data mode does not grant roles or permissions.

Still outstanding: persist sample patrol unit/assignment changes across reloads; inspect and validate all remaining public/admin routes and their controls; run automated build/type/lint checks on the latest head; verify all live and sample-mode data boundaries; complete real-browser responsive, keyboard and screen-reader acceptance. No route has been marked complete based solely on these changes.


### Cross-portal sample workflow integration

- Public sample report submissions are now included in the restricted admin Reports queue.
- Admin sample review decisions and notes are stored as local overrides and shown back in the public My Reports history.
- Public sample assistance requests are now included in the admin Assistance Operations queue.
- Sample assistance review/assignment status changes are stored locally and reflected in the user's My Assistance history.
- Local sample review/escalation actions are included in the admin Audit history and generate sample notifications.
- These integrations preserve the separation between sample and production records. They do not bypass the normal authentication or staff permission checks.


## Shared design consistency milestone — 20 December 2026

- Added shared semantic colour tokens for navy, emerald, blue, purple, amber, red and green surfaces, plus shared card, control, focus, spacing, radius and typography tokens.
- Standardised heading hierarchy, supporting copy, card surfaces, border radii and shadows across the public and admin page families.
- Standardised form-control minimum heights, borders, backgrounds, focus rings and disabled states.
- Standardised primary action dimensions and selected states while retaining semantic error/success treatments.
- Added shared responsive workspace spacing and typography rules for narrow viewports and reduced-motion handling.
- This is a shared consistency implementation milestone, not evidence that all legacy one-off colours or duplicate declarations have been removed. Page-specific overrides remain and will be consolidated in the next cleanup pass.
- Testing is intentionally deferred at the user's direction. No build, lint, browser, contrast or responsive acceptance is claimed.
