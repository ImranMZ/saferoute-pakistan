# SafePath Admin Console — Phase 8: privileged role-change workflow

**Branch:** `fix/design-fixes`  
**Status:** Database workflow migration and governance documentation committed; migration application and runtime acceptance remain pending.

## Delivered

- Added a private role-change request queue for the currently supported `moderator` and `admin` roles.
- Added authenticated admin-only RPCs to request, list, approve and reject role changes.
- Role changes require two distinct administrators: the requester cannot approve or reject their own request.
- Approval applies the requested grant/revocation in the same database transaction as the decision and audit insertion.
- Prevents duplicate pending requests and stale role-state changes.
- Prevents removal of the final administrator.
- Added a private audit table for approved role grants and revocations. No direct browser table access is granted.
- No role assignments are seeded or changed by the migration.

## Deliberate limits

- The workflow supports only the existing `moderator` and `admin` roles. Super Admin, Senior Moderator, Data Reviewer and Read-only Auditor are not introduced because the current app still uses a shared moderator gate across workspaces; adding these role names without migrating every route, RPC and RLS policy would create misleading privilege separation.
- Requests identify a target by Auth UUID. No staff directory, email exposure, invitations, suspension or account recovery is provided.
- At least two active administrators are needed for a role change. If only one admin exists, requests remain pending until a second admin is established through a separately controlled trusted process.
- Role changes are intentionally unavailable until Phase 7's `20261220133000_admin_access_boundary.sql` and this migration are both applied.
- The Team workspace UI remains a governance/status view; a request/approval interface can be safely connected after database migrations are applied and the first two administrators are verified.

## Deployment order

1. Apply `supabase/migrations/20261220133000_admin_access_boundary.sql`.
2. Apply `supabase/migrations/20261220140000_admin_role_change_workflow.sql`.

No migration was executed against Supabase from this task.

## Validation

No tests, lint, build, CI or browser checks were run, per the user's standing instruction. Source changes remain on `fix/design-fixes`; no merge or deployment was performed.
