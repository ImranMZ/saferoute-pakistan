# User Navigation Consolidation

## Canonical user workspaces

The signed-in user experience is organised around four primary destinations:

1. **Explore Safety** — the unified Safety Map and its Journey, Assistance, and Community workspaces.
2. **Journeys** — route planning.
3. **Get Help** — nearby emergency facilities and access to SOS/assistance.
4. **Community** — the user's report history and community reporting workflow.

The dashboard remains a concise landing page with links to those four workspaces. SOS remains persistently accessible in the navigation. Less-frequent destinations (saved places, trips, assistance requests, report submission, account, settings, notifications, methodology and help) are grouped under More.

## Consolidated map experience

The old Explore page duplicated map-based discovery and synthetic map context. Its route now redirects to /safety-map, which is the canonical map workspace. Place/address search, result selection, map focus and report-at-location handoff are retained inside the Safety Map. The home dashboard no longer renders a second interactive map or a second area-analysis experience.

The dedicated nearby facilities, journey planner, report submission/history, and assistance request/history pages remain available because they serve distinct tasks and are linked from their parent workspaces or More.

## Safety boundaries

This change is navigation and information-architecture work only. It does not change synthetic data, report moderation, patrol permissions, emergency dispatch, or the truthfulness/verification status of any dataset.

## Validation

No tests, lint, build, CI, or browser QA were run, in accordance with the project instruction. Review this branch before merging; it has not been merged or deployed.
