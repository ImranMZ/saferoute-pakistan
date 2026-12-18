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
| 2. Figma-to-code map | Inspect the Figma pages, screens, components, tokens, and interactions; map each to implementation tasks. | Screen/component inventory and implementation order documented. |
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
