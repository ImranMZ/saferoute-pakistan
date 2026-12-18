# SafePath Implementation Plan

> Working rule: the existing Figma file **SafeRoute Pakistan — Frontend Design** is the source of truth for the product UI. Implement it faithfully in code. Do not edit, replace, or redesign the Figma file.

## Principles

- Keep the codebase small, readable, typed, and fast.
- Prefer existing dependencies and native platform features over adding packages.
- Build only what is needed for the current step.
- Keep secrets server-side; never commit credentials.
- Treat safety data as uncertain, time-sensitive information—not a guarantee.
- Protect SOS and precise location data with strict access controls.
- Run lint and production build checks before each implementation push.

## Delivery steps

| Step | Scope | Completion criteria | Status |
|---|---|---|---|
| 1. Foundation audit | Inspect the repository, identify temporary scaffolding, record architecture and implementation guardrails. | Baseline documented; no existing work or Figma screens overwritten. | **Complete** |
| 2. Figma-to-code map | Inspect the Figma pages, screens, components, tokens, and interactions; map each to implementation tasks. | Screen/component inventory and implementation order documented. | **Complete** |
| 3. Frontend foundation | Implement the first approved Figma screen in Next.js; establish only the reusable components and styles it needs. | Browser UI matches Figma; responsive behavior checked. |
| 4. Supabase foundation | Add typed client setup, environment validation, schema migrations, and Row Level Security. | No privileged keys in the browser; policies tested. |
| 5. Map foundation | Add Mapbox configuration and the first real map experience from the approved design. | Map loads with safe handling for missing configuration and location permission. |
| 6. Accounts and profiles | Implement the authentication and profile flows shown in Figma. | Sign-in, sign-out, and profile access work securely. |
| 7. Community reports | Add report submission, evidence handling, review states, and moderation. | Unreviewed reports do not affect public safety indicators. |
| 8. Safety information | Add transparent area indicators, methodology, coverage, confidence, and freshness. | No-data is never presented as safe; indicators are explainable. |
| 9. Route planning | Add route search and comparison using Mapbox and available safety context. | Routes show limitations and never promise safety. |
| 10. SOS and trusted contacts | Implement emergency flows and carefully scoped location sharing. | Access is restricted and emergency behavior is tested before release. |
| 11. Admin and operations | Add moderation/admin tools, audit trails, monitoring, and operational safeguards. | Privileged actions are authorized and auditable. |
| 12. Release readiness | Test accessibility, performance, security, backups, and deployment. | Production checks pass; known limitations are documented. |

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

- The repository currently contains a temporary, static marketing-style homepage in `src/app/page.tsx`. It is not confirmed to match the Figma design.
- The homepage's map artwork is explicitly illustrative; it is not live map or safety data.
- Supabase and Mapbox environment variable names are documented, but live application clients are not yet implemented.
- No dependency lockfile was present in the repository tree at the time of this audit.
- The existing UI must not be treated as the final design. Replace it in code only after inspecting the corresponding Figma screens; do not modify Figma.

### Implementation guardrails

- Keep the current app bootstrappable while the Figma inventory is prepared.
- Do not add a UI library, state library, or mapping wrapper without a concrete need.
- Do not add mock safety scores, fabricated incident data, or fake live locations.
- Use server-only access for privileged Supabase operations.
- Keep public browser configuration separate from secrets.
- Make each step a small, reviewable commit.

### Step 1 checklist

- [x] Inspect repository tree, package scripts, current page, layout, styles, and CI.
- [x] Identify temporary UI and unimplemented service integrations.
- [x] Record Figma preservation and code-quality guardrails.
- [x] Record the read-only Figma inspection as the next step; detailed screen/component inventory belongs to Step 2.

**Next action:** inspect the existing Figma file read-only, then plan the first code implementation against its actual screens.


## Step 2 — Figma-to-code inventory

**Source file:** [SafeRoute Pakistan — Frontend Design](https://www.figma.com/design/6DnbXTuO8fkl2tIWrcR58e/SafeRoute-Pakistan-Frontend-Design)

Inspected read-only. No Figma nodes, styles, variables, or components were changed.

### File structure

| Figma page | Purpose | Top-level frames |
|---|---|---:|
| Design System (`0:1`) | Tokens, type, motion, reusable components | 7 |
| Mobile (`1:2`) | Guest, map, routes, trip, SOS, reporting, and supporting flows | 40 |
| Desktop & Admin (`1:3`) | Desktop map and operational/admin workflows | 28 |

### Design system captured

- **Theme modes:** Night, Daylight, Cream & Teal (70 variables in the Theme collection).
- **Shape collection:** 9 variables.
- **Reusable components:** ScoreBadge (Safer, Moderate, Elevated, High), Button (Primary, Secondary, Danger, Ghost), and Chip (selected/unselected).
- **Display type:** Bricolage Grotesque.
- **Interface type:** Instrument Sans.
- **Urdu:** Noto Nastaliq with RTL layout; phone numbers and coordinates remain LTR.
- **Text styles:** Display/64, Heading/40, Heading/28, Title/20, Body/16, UI/16 Semibold, UI/14, UI/14 Semibold, Caption/12.
- **Motion:** 120 ms fast, 240 ms base, 480 ms slow, 900 ms hero; reduced-motion behavior is specified.
- **Safety bands:** colour is always paired with a distinct icon and text label. SOS is deliberately plain, high-visibility, and free of decorative clutter.

### Mobile screen inventory

**Core screens**
- `4:2` — 01 · Landing (guest)
- `4:85` — 02 · Map home (Night)
- `4:247` — 03 · Map home (Daylight)
- `5:36` — 04 · Route planner
- `5:179` — 05 · Trip mode
- `5:261` — 06 · SOS
- `6:57` — 07 · RideCheck
- `6:138` — 08 · Verify code

**Emergency and route interaction states**
- SOS motion: Ready, Holding, Complete.
- Route tiles: Compare, Safest expanded, Balanced expanded, Fastest expanded.
- Map sheet: Compact and Expanded.
- Route planner: Now, In 30 minutes, In 60 minutes, Why this route?
- Trip: Route update available, Compare reroute, Current route kept, Reroute accepted.
- Motion controls demo action.

**Explore, saved, reporting, and offline**
- Explore: Labeled map, Nearby list, Score confidence, Limited reports.
- Saved: Places and routes.
- Trip tools: Connected.
- Incident report: Category, Location, Review, Evidence attached, Receipt.
- Offline trip: Status, Saved directions.

### Desktop and admin inventory

- `7:2` — 09 · Desktop map home (Night).
- `9:30` — 10 · Admin overview.
- `9:287` — 11 · Admin · Scoring Lab.
- `11:106` — 12 · Admin · Moderation queue.
- Admin bento states: Live, Reading earlier, New reports waiting, Latest report arrival, Feed settled.
- Moderation cases: Johar Town, Suspicious vehicle, Iqbal Town lighting, Gulberg III lighting.
- Map previews: Gulberg III and Model Town at multiple time snapshots.
- Moderation review workflow: Case queue, Evidence review, Confirm verification, Confirm information request, Verified in queue, Awaiting information in queue.
- Scoring review workflow: Draft, Awaiting review, Changes requested, Approved.

### Implementation map

| Build order | Figma source | Code deliverable |
|---|---|---|
| 1 | Design System | Theme tokens, typography, spacing/shape rules, reusable badge/button/chip primitives. |
| 2 | Mobile Landing + Map home | Guest entry and primary map experience; Night/Daylight themes. |
| 3 | Explore + score confidence | Area detail, report coverage, confidence and freshness states. |
| 4 | Route planner + route tiles | Origin/destination, time selection, route comparison and explanation. |
| 5 | Trip mode + reroute states | Active journey, route update and reroute decisions. |
| 6 | SOS + SOS motion states | Hold-to-confirm interaction and emergency state handling. |
| 7 | RideCheck + verification | Ride verification flow, based on actual screen details. |
| 8 | Incident report + offline | Report workflow, evidence, receipt, and saved offline directions. |
| 9 | Desktop map | Desktop map workspace and responsive navigation. |
| 10 | Admin overview + moderation | Queue, evidence review, decisions, audit trail. |
| 11 | Scoring Lab | Draft/version comparison, independent review, approval workflow. |

### Fidelity and safety notes

- The Figma screens include prototype/sample values and synthetic demo labels. These must not be represented as live production safety data.
- No area score, incident count, route rating, or live status should be hardcoded as real data.
- Preserve both Night and Daylight themes and the specified Urdu/RTL behavior.
- Route and safety explanations must expose uncertainty and report coverage.
- SOS implementation must follow the explicit hold duration and interaction states; it must not be treated as a decorative button.
- Build only the next approved slice; do not implement every screen in one large, coupled page.

### Step 2 checklist

- [x] Inspect all three Figma pages and enumerate top-level screens.
- [x] Capture theme modes, component variants, typography, and motion rules.
- [x] Inspect representative mobile, route, SOS, desktop, and admin designs through design context.
- [x] Map the screen groups into an implementation sequence.
- [x] Confirm Figma remains read-only.
- [ ] Begin Step 3: implement the first approved Figma screen in Next.js, after selecting the first screen and confirming its full design context/assets.

**Next action:** Step 3 starts with the first mobile screen and the shared design tokens. The current temporary homepage remains untouched until the first Figma-backed implementation is ready to replace it in code.
