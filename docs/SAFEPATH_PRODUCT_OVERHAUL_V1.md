# SafePath Product Overhaul v1

> Working master plan and live progress log. Update this document in the same change set as each meaningful implementation milestone.

- **Working branch:** `overhaul/safepath-product-v1`
- **Baseline:** `master` at `f3873aabb0cd6a073d505338e658e05594875c2a`
- **Status:** Implementation in progress; public/admin navigation, content and sample-mode safety updates underway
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

The following routes were confirmed from current navigation references and source files. This is a working inventory, not a complete filesystem listing. Routes marked as supporting/internal must be checked for direct-entry behaviour, inbound links and whether they should remain in normal navigation.

| Experience | Route | Initial classification | Audit state |
|---|---|---|---|
| Public | `/` | Home | Reviewed |
| Public | `/safety-map` | Safety map | Reviewed |
| Public | `/routes` | Journey planning | Reviewed |
| Public | `/nearby` | Nearby help/facilities | Reviewed |
| Public | `/my-reports` | Community report history | Reviewed |
| Public | `/report` | Submit a report | Reviewed |
| Public | `/request-assistance` | Request assistance | Reviewed |
| Public | `/my-assistance` | Assistance history | Reviewed |
| Public | `/saved` | Saved places | Route reference confirmed |
| Public | `/trip` | Saved/current trips | Route reference confirmed |
| Public | `/ride-safety` | Ride safety | Reviewed; live functions paused in sample mode |
| Public | `/notifications` | Notifications | Route reference confirmed |
| Public | `/account` | Account | Route reference confirmed |
| Public | `/settings` | Settings and sample data mode | Reviewed |
| Public/support | `/help` | Help centre | Route reference confirmed |
| Public/support | `/data-methodology` | Data explanation | Reviewed |
| Public/support | `/about` | About SafePath | Route reference confirmed |
| Public/support | `/sos` | Emergency options | Reviewed; external actions blocked in sample mode |
| Public/support | `/exhibition` | Demonstration experience | Not promoted in primary navigation; review whether route can be retired |
| Public/support | `/demo`, `/punjab-demo`, `/simulation/moderation` | Legacy sample/demo routes | Not promoted in Settings; route/link audit pending |
| Public/auth | `/login`, `/forgot-password`, `/reset-password` | Authentication | Route reference confirmed |
| Admin | `/admin` | Overview | Reviewed |
| Admin | `/admin/reports` | Reports | Reviewed |
| Admin | `/admin/patrol` | Assistance operations | Reviewed |
| Admin | `/admin/verification` | Verification | Reviewed |
| Admin | `/admin/team` | Staff and access | Reviewed |
| Admin | `/admin/data` | Data | Reviewed |
| Admin | `/admin/health` | System health | Reviewed |
| Admin | `/admin/audit` | Audit history | Reviewed |
| Admin | `/admin/scoring` | Safety methodology | Reviewed |
| Admin | `/admin/settings` | Settings and sample data mode | Reviewed |

Next inventory pass must inspect every route's source, inbound links, form actions, permission gates, data queries, loading/error/empty states and responsive structure. A navigation reference alone does not prove that a route is complete or functional.

## 4. Shared design foundation

### 4.1 Visual direction

Retain the existing navy and emerald identity unless the audit demonstrates a concrete accessibility or usability problem.

| Token | Proposed value | Use |
|---|---|---|
| Deep navy | `#0B1930` | Navigation and strong structural surfaces |
| Emerald | `#087A61` | Primary actions and selected states |
| Cool mist | `#EEF3F7` | Main workspace background |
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

## 6. Page-by-page overhaul requirements

### Public

- [ ] Home: clear start page, primary actions, relevant information and concise safety limitation.
- [ ] Safety map: understandable legend, filters, map controls and selected-area details.
- [ ] Journey planner: simple origin/destination, route comparison and clear route context.
- [ ] Get help: distinguish emergency guidance, nearby facilities and assistance request.
- [ ] Community: reporting guidance, submission flow and status tracking.
- [ ] Account/settings: group personal details, preferences and notifications.
- [ ] Supporting pages: audit help, methodology, about and exhibition pages for relevance and duplication.

### Administration

- [ ] Overview: prioritised work, meaningful counts, alerts and next steps.
- [ ] Reports: coherent queue, filters, detail view, review checklist and decision history.
- [ ] Assistance: requests, unit availability, assignments and status.
- [ ] Verification: clear checks, evidence review and re-review requirements.
- [ ] Staff/access: staff directory, role definitions, permission explanations and approvals.
- [ ] Data: sources, freshness, dataset status and safe actions.
- [ ] System health: understandable service state and actionable technical details.
- [ ] Audit history: actor, action, affected record and timestamp.
- [ ] Methodology: explain scoring/data limitations in plain language.
- [ ] Settings: clear preferences, Synthetic Mode and only genuinely supported configuration.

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
| 1 | Repository and product audit | Complete route/component inventory, duplication and risk register | In progress |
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

### 2026-12-20 — Overhaul initiated

- Created isolated working branch `overhaul/safepath-product-v1` from the validated master baseline.
- Added this living Markdown plan and progress register.
- Inspected initial public and admin entry points, navigation components, admin settings, and global stylesheet layers.
- Confirmed the initial audit concerns: competing global style layers, over-grouped public navigation, abstract admin group labels, and implementation-facing settings copy.
- Simplified public navigation labels and section headings in `src/components/workspace-navigation.tsx` while preserving route targets and existing mobile/desktop behaviour.
- Reduced the public sidebar's secondary links to remove duplicate entry points for report submission and assistance requests; those routes remain available through their task pages and existing links.
- Reduced public sidebar clutter by removing secondary links that duplicate the primary Community and Get help destinations; retained saved places, trips, ride safety, notifications, account, settings and help as secondary destinations. Existing routes remain in the application.
- Replaced abstract admin navigation labels with task-oriented names in `src/components/admin-navigation.tsx`; route targets and permission boundaries were not changed.
- Rewrote administrator settings descriptions in `src/app/admin/settings/page.tsx` to remove internal migration-phase terminology and explain current safeguards and unavailable controls plainly.
- Updated the public home page heading and four task descriptions in `src/app/page.tsx`; aligned card titles and actions with the primary navigation.
- Clarified the admin overview description and renamed its sample-data indicator to “SAMPLE DATA MODE” in `src/app/admin/page.tsx`.
- Clarified sample-data language on the public safety map and journey planner so generated scenarios are not confused with verified incidents or live hazard alerts.
- Began the design-system audit. No stylesheet declarations have been removed yet because the overlapping theme and responsive scopes need a controlled consolidation plan to avoid regressions.
- Added a public-only site chrome boundary so the public footer and floating SOS shortcut are not rendered inside the restricted admin workspace. The global synthetic-mode banner remains shared across both portals.
- Simplified the admin Data, System health, Audit history, Safety methodology, Staff and access, Reports, Verification and Assistance operations page headings and descriptions.
- Clarified that report approval is a publication decision rather than independent incident confirmation; this safety boundary is now stated in the report review page description.
- Renamed the public report-history heading to “My community reports” and standardised submission/history copy around “community report” rather than switching between “observation” and “report”.
- Removed the admin Data page's separate Exhibition Mode call-to-action and linked its sample-data coverage section to the existing global Sample data mode setting instead. This reinforces one shared switch rather than presenting a second demo workspace.
- Rewrote the global sample-data banner and admin setting copy in plain language, removed the “Open Exhibition Mode” prompt from the banner and clarified that sample actions cannot change real records or dispatch real units.
- Simplified staff-role descriptions and explicitly stated that only Moderator and Admin access is currently active; the other role descriptions are planned, not active permissions.
- Replaced “Migration pending” with “Planned” in the administrator-facing safeguard register; internal migration-phase language has been removed from the visible descriptions.
- Aligned admin navigation groups to Operations, Management and Platform.
- Kept all changes on the isolated overhaul branch and opened draft PR #10 as a review checkpoint; no production deployment was attempted.
- These are the first content/navigation improvements, not completion of the full redesign. Route consolidation, page layouts, shared component work and stylesheet consolidation remain outstanding.
- No production deployment attempted. GitHub Actions CI run `50661326820` completed successfully on commit `1c072095a5ad96df494159be7de8e827f68723f0`. Synthetic fixture safeguards, Punjab fixture checks, accessibility baseline, lint and production build all passed for the application changes in that commit. Subsequent changes to sample-mode safeguards, public page shells and shared CSS consolidation are not covered by that run and still require CI validation. No manual tests or browser QA were run. Vercel continues to report the known build-rate-limit failure; no deployment was attempted.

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
