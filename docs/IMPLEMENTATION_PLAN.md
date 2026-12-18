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
| 3. Frontend foundation | Implement the first approved Figma screen in Next.js; establish only the reusable components and styles it needs. | Desktop map workspace structure implemented; responsive behavior checked. | **In progress** |
| 4. Supabase foundation | Add typed client setup, environment validation, schema migrations, and Row Level Security. | No privileged keys in the browser; policies tested. | **Complete** |
| 5. Map foundation | Complete Mapbox integration and real map interactions for the approved desktop design. | Map loads with safe handling for missing configuration and location permission. | **In progress** |
| 6. Accounts and profiles | Implement the authentication and profile flows shown in Figma. | Sign-in, sign-out, and profile access work securely. | **In progress** |
| 7. Community reports | Add report submission, evidence handling, review states, and moderation. | Unreviewed reports do not affect public safety indicators. | **Planned** |
| 8. Safety information | Add transparent area indicators, methodology, coverage, confidence, and freshness. | No-data is never presented as safe; indicators are explainable. | **Planned** |
| 9. Route planning | Add route search and comparison using Mapbox and available safety context. | Routes show limitations and never promise safety. | **Planned** |
| 10. SOS and trusted contacts | Implement emergency flows and carefully scoped location sharing. | Access is restricted and emergency behavior is tested before release. | **Planned** |
| 11. Admin and operations | Add moderation/admin tools, audit trails, monitoring, and operational safeguards. | Privileged actions are authorized and auditable. | **Planned** |
| 12. Release readiness | Test accessibility, performance, security, backups, and deployment. | Production checks pass; known limitations are documented. | **Planned** |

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
