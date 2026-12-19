# SafePath Patrol Network

## Included
- User assistance request at /request-assistance and private request tracking at /my-assistance.
- Dispatcher workspace at /admin/patrol, gated by the patrol.manage capability.
- Enrolled officer workspace at /officer.
- On-duty location reports via a permission-checked RPC; location history is dispatcher-only.
- Human-approved assignment workflow with officer accept/decline/respond/resolve actions.
- Append-only patrol audit event table.
- Police-only fleet registry by default. Additional security and roadside service categories are selectable only as explicitly participating providers become available.

## Database
Apply `supabase/migrations/20261220170000_patrol_network.sql` after Admin Console Phase 10. It extends the private role capability constraint and grants patrol.manage to admin and super_admin. It creates the fleet, location history, assistance, assignment and audit tables with RLS.

## Required operator setup before real use
1. Obtain written police agency authorization and agree on dispatch, escalation, safeguarding, retention and incident protocols.
2. Apply the migration after the prerequisite admin migrations. Confirm Phase 10 has been applied and a trusted super_admin/admin account is provisioned.
3. Register only authorized units in /admin/patrol and link each to a verified officer auth UUID.
4. Officers sign in to /officer, start their shift and grant location permission. Location reporting occurs only while the officer portal remains open and on duty.
5. Train dispatchers to verify every request and assign units manually. The interface only presents eligible units with recent location updates; it does not auto-dispatch.
6. Configure participating providers and service availability before offering security or roadside response as an operational service.
7. Publish a clear privacy notice and retention schedule for precise officer and requester location data.

## Important limitations
- Browser geolocation updates require the officer portal to remain open; this is not a native background-tracking service.
- No push notifications, SMS dispatch, police CAD integration, radio integration, emergency number integration or guaranteed response is included.
- No live police fleet data is populated. All units and officers must be explicitly enrolled and authorized.
- Exact coordinates are never exposed in public user-facing views. The user sees only their own request state.
- Location reports are recorded through a checked RPC; officers cannot submit location for another unit.
- A service category does not imply that a provider is contracted or available.
- Apply migrations and verify policies/RPC behavior in the target Supabase project before production use.

## Status
Source implementation committed and database migrations applied to the linked Supabase project, including the patrol RPC hardening follow-up. No administrator role has been assigned, no police partner was connected, no deployment was performed, and no tests/build/lint/CI/browser QA were run.
