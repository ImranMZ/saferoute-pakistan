# SafePath Admin Console — Phase 7: administrator access boundary

**Branch:** `fix/design-fixes`  
**Status:** Additive database migration and governance documentation committed; migration application and runtime acceptance remain pending.

## Delivered

- Added `private.is_admin()`, a server/database-side check that recognizes only the existing `admin` role in `private.user_roles`.
- Added authenticated-only `public.has_admin_access()` as the client-callable boolean boundary for future admin-only workspaces and actions.
- Preserved `private.is_moderator()` and the existing moderator access behavior. Moderator workflows are not silently upgraded to admin.
- Added explicit documentation to the Team & Permissions workspace that the role registry remains private and that this phase does not expose staff identities or provide role mutation controls.

## Security boundaries

- The migration is additive and read-only: it creates no new roles, does not assign or revoke roles, and does not expose the private role table.
- The function returns only a boolean; it does not return staff identities, email addresses or role records.
- The public wrapper is executable only by authenticated users. Anonymous access is revoked.
- This is an authorization primitive, not a complete role hierarchy or permission matrix. Existing roles remain only `moderator` and `admin`.
- Role grants/removals, invitations, suspension, account recovery, two-person approval, read-only auditor access and administrative audit events remain unimplemented.
- Existing admin pages are not yet switched to admin-only gating in this source phase; doing so before a verified admin account and migration rollout could lock out the current operators.

## Deployment requirement

Apply `supabase/migrations/20261220133000_admin_access_boundary.sql` to Supabase before calling `public.has_admin_access()`. Until then, the RPC is not available. No migration was applied from this task.

## Validation

No tests, lint, build, CI or browser checks were run, per the user's standing instruction. Source changes remain on `fix/design-fixes`; no merge or deployment was performed.
