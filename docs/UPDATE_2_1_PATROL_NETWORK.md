# Update 2.1 — Patrol Network

Implemented on branch `feat/patrol-network` as a source-code feature set.

## Routes
- `/request-assistance` — authenticated user submits a location-based request with a service type, category and optional description.
- `/my-assistance` — private request history/status view for the signed-in requester.
- `/admin/patrol` — restricted fleet registry, live unit position view, request queue and dispatcher-approved assignment.
- `/officer` — linked officer shift controls, location reporting and assignment actions.

## Database migration
`supabase/migrations/20261220170000_patrol_network.sql` creates fleet, location-history, assistance-request, assignment and append-only audit tables. It enables RLS, adds the `patrol.manage` capability to the admin/super-admin roles, and provides checked RPCs for location reporting, dispatch assignment, officer assignment actions and shift changes.

## Operational safeguards
- Police fleet only; written police agency authorization is a prerequisite to real-world operation.
- Exact unit coordinates are visible only to authorized patrol administrators and the linked officer's own unit record.
- Officers can report location only for their linked unit while on duty.
- Dispatcher manually approves every unit assignment; only on-duty units with a location update within three minutes are eligible.
- Police units cannot be assigned to security or roadside requests. Those categories remain unavailable for dispatch until a matching participating provider is integrated.
- User requests are visible to their requester and authorized patrol administrators only.
- Location and assignment actions are recorded in the patrol audit table.
- No automatic dispatch, public patrol map, police CAD/radio integration, push notification, SMS dispatch, native background tracking or response guarantee.

## Setup required
Applied to the linked Supabase project after Admin Console Phases 6–10. No SafePath user role is currently assigned; a trusted operator must bootstrap the first super_admin after the account identity is confirmed. Obtain written police partnership approval, register only authorized vehicles, link verified officer auth IDs and publish a precise-location privacy/retention notice. Officer location reporting currently requires the officer portal to remain open in the browser.

## Verification status
GitHub source commits were created. No migration was applied, no partner or live fleet was connected, no tests/build/lint/CI/browser QA were run, and nothing was merged or deployed.
