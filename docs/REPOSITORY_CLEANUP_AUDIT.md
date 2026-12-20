# SafePath Repository Cleanup Audit

## Changes made in this cleanup branch

- Added the missing `npm run validate:demo` command for the existing Lahore fixture validator, matching the already exposed Punjab validation command.
- Updated the README to describe the current consolidated feature set and correct the stale development-branch guidance.
- Consolidated five global design stylesheets into two files while preserving their exact source order and their positions relative to feature stylesheets in the root layout:
  - `safepath-fixes.css`, `voyager-desktop.css`, and `voyager-foundation.css` → `safepath-design-foundation.css`.
  - `safepath-modern.css` and `safepath-readability.css` → `safepath-design-overrides.css`.
- Updated the root layout imports and removed the five superseded source files after the consolidated files were created.
- Extracted duplicated synthetic-record category label and summary helpers into `src/lib/synthetic/formatters.ts`, then reused them from both legacy demonstration pages.
- Extracted the shared synthetic map-point join and display mapping into `src/lib/synthetic/map-points.ts`. The site-wide provider now uses that single mapper for both Punjab and Lahore demo datasets instead of maintaining two near-identical transformations.
- Kept the existing dataset integrity checks, expected record counts, local-storage preference, and provider context contract unchanged.

## Files deliberately retained

### Demonstration routes and data

The `/demo` and `/punjab-demo` routes are older experiences, but they are not currently dead code. The global synthetic-data provider still reads both the Lahore demo tables and Punjab demo tables, and the settings/map experience consumes that provider. Removing the routes, fixtures, seed scripts, or tables without first redesigning those dependencies could break existing synthetic-data workflows.

The newer `/exhibition` experience is the preferred guided exhibition surface, but it uses a separate isolated dataset. The shared map mapper is only a code-level consolidation; it does not merge the underlying data models or move Exhibition Mode records into the operational synthetic map provider. A future retirement should first migrate any still-needed map examples and settings behaviour to an explicitly chosen source, then remove old tables and routes only after all consumers are accounted for.

### CSS

The global design cascade is now organized into two files. The original stylesheet contents were concatenated in their original order, and the two consolidated imports retain the original positions relative to feature-specific stylesheets in the root layout. This reduces five global design files to two without intentionally changing selector order. It is a structural consolidation, not a visual redesign; browser-level visual verification remains outstanding.

### Supabase migrations

Keep all applied migrations, including corrective and security-hardening migrations. They are an ordered database history, not disposable duplicate files. Do not squash or delete them from the repository after they have been applied to the shared Supabase project.

### Documentation

The large implementation-plan and current-status documents contain historical context. Archive or replace them only after extracting current operational guidance and checking references. Do not discard them as part of a size-only cleanup.

## Repository branch caution

At the time of this audit, `master` and `feat/safety-data-map` have diverged: the feature branch is 190 commits ahead and 4 commits behind the default branch. Do not force-push, reset, or merge this large divergence blindly. First inspect the four commits unique to `master`, identify any security/configuration fixes, and reconcile them deliberately. The cleanup PR targets `feat/safety-data-map`, not `master`.

## Recommended next cleanup phases

1. Inventory all consumers of the legacy Lahore and Punjab demo tables, routes, fixtures, and seed scripts. Decide whether each remains needed, should read the newer safety synthetic dataset, or belongs only in Exhibition Mode. Retire old assets only after each consumer is migrated.
2. Audit CSS selectors and route coverage, then merge historical style layers only where cascade order and responsive behaviour can be preserved.
3. Review route and component imports for genuinely unreachable UI, duplicate components, and dead exports.
4. Review package dependencies against actual imports before removing any dependency.
5. Archive historical documentation after writing a concise current architecture and operational guide.
6. After the cleanup is complete, bring the default `master` branch up to date with the consolidated implementation through a reviewed PR.

## Verification status

No tests, lint, build, CI, or browser checks were run as part of this change. The branch was checked through GitHub file readback and commit metadata only. Run the project's agreed release checks before merging or deploying.
