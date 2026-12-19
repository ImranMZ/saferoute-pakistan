# SafePath Admin Console — Phase 5: Settings & governance

**Branch:** `fix/design-fixes`  
**Status:** Source implementation committed; runtime acceptance not performed.

## Delivered

- Added the moderator-gated `/admin/settings` workspace.
- Added a read-only control register for the safeguards visible in the existing authorization and moderation implementation.
- Separated enforced controls from controls not configured.
- Documented the boundary around secrets, privileged permissions, retention policy and human moderation decisions.
- Added Settings to the expandable Admin navigation and overview workspace cards.
- Added Voyager desktop styling and updated `docs/CURRENT_STATUS.md`.

## Why settings are read-only

The inspected system currently has a shared moderator/admin access gate, not an action-specific administrative permission matrix. It does not yet provide a governed platform-settings store, two-person privileged approval or a complete administrative audit workflow. Browser-side toggles would therefore suggest security guarantees that the server/database does not enforce. This phase intentionally adds visibility, not fictitious configuration controls.

## Audit limitations

The existing Audit Logs workspace reads the latest 100 permitted moderation review records. It is not a complete security-event export. Conflict/recusal, escalation and evidence-access records remain in restricted database storage and are not exposed as a comprehensive administrative event stream in this phase.

## Deferred

- Action-level permissions and distinct administrator/auditor roles.
- Audited role grants, removals and account suspension.
- Two-person approval for sensitive permission changes.
- Governed settings storage and server-side mutation endpoints.
- Approved retention/deletion policies and enforcement.
- A unified, permission-aware administrative audit API covering privileged events.

## Validation and release

Per the user's standing instruction, no tests, lint, build, CI or browser checks were run. Changes remain on `fix/design-fixes`; no merge or deployment was performed.
