# Admin Console Phase 9 — Team management interface

## Delivered

- Connected the Team & Permissions workspace to the Phase 8 privileged role-change RPCs.
- Added an administrator-only request form for grants and revocations of the existing `moderator` and `admin` roles, using Supabase Auth UUIDs and a mandatory reason.
- Added a bounded request queue with pending requests first and decision history for completed requests.
- Added approve/reject controls requiring a separate decision reason. Database functions remain authoritative for administrator checks, requester/decider separation, stale-state checks and final-admin protection.
- Kept the role registry, request table and role-change audit table private. The browser reads and writes only through the authenticated RPC wrappers.
- Added explicit migration-not-applied guidance when the new RPCs are unavailable. The interface does not imply the workflow is active until the migrations have been applied.
- Updated the governance register to distinguish the implemented-but-pending two-person workflow from controls that remain unconfigured.

## Activation

Apply these migrations in order in the Supabase SQL editor:

1. `20261220133000_admin_access_boundary.sql`
2. `20261220140000_admin_role_change_workflow.sql`

Do not manually edit the private role registry or bypass the approval RPCs. The first administrator cannot approve their own request; a second administrator is required.

## Still outside this phase

- Staff directory, verified staff identity/profile display and invitation/provisioning.
- Account suspension, restoration and recovery.
- Expanded role hierarchy (Super Admin, Senior Moderator, Data Reviewer, Read-only Auditor) and per-action permission matrix. These require coordinated updates to route guards, APIs, RPCs and RLS policies.
- Complete platform-wide administrative audit export and policy/configuration controls.

## Validation boundary

Source changes only. No tests, lint, build, CI or browser QA were run, in line with the user's instruction to skip testing. No Supabase migrations were applied, no role was changed, and no merge or deployment was performed.
