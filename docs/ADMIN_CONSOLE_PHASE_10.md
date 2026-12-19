# Admin Console Phase 10 — Hierarchical roles and capability permissions

## Role model

| Role | Capabilities |
|---|---|
| Super Admin | Full platform governance and all defined capabilities |
| Admin | Team role requests, moderation, escalation, verification, data review, health, audit and governance visibility |
| Senior Moderator | Human report moderation, escalation and verification review |
| Moderator | Human report moderation and permitted private evidence access, subject to recusal |
| Data Reviewer | Governed data read/review; no moderation or private evidence access |
| Read-only Auditor | Redacted audit timeline, system health and governance visibility; no mutation |

## Database foundation

- Added `private.role_permissions`, a private role-to-capability matrix with direct browser access revoked.
- Added `private.has_permission(text)` and authenticated `public.has_permission(text)` capability checks.
- Added `private.is_super_admin()` and authenticated `public.has_super_admin_access()`.
- Preserved the legacy `private.is_moderator()` and `private.is_admin()` entry points, now derived from the six-role model where appropriate.
- Extended the role registry and Phase 8 request/audit constraints to the six supported roles.
- Extended the two-person approval RPCs. Super Admin requests and decisions require an existing Super Admin; the final Super Admin cannot be removed.
- No role is assigned by this migration. The first Super Admin must be bootstrapped by a trusted database operator after confirming the account identity.

## Workspace authorization alignment

- Verification uses `verification.review`.
- Data Centre uses `data.read`.
- System Health uses `system_health.read`.
- Audit uses `audit.read`; the read-only auditor receives a redacted event view without moderation notes/checklists.
- Settings uses `settings.read`.
- Team management remains behind the administrator gate; Super Admin-specific actions are additionally gated in the UI and enforced by the database RPC.
- Moderation continues to use the backward-compatible moderator capability gate and report-level recusal checks.

## Activation order

Apply all pending migrations in chronological order, including earlier project migrations:

1. Existing base moderation and private-role migrations.
2. Phase 6 unified audit migration `20261220120000_unified_admin_audit_events.sql`.
3. Phase 7 administrator boundary `20261220133000_admin_access_boundary.sql`.
4. Phase 8 role-change workflow `20261220140000_admin_role_change_workflow.sql`.
5. Phase 10 hierarchy and permissions `20261220150000_admin_role_hierarchy_and_permissions.sql`.

The live migration inventory inspected during this phase did not contain Phases 6–10. This phase did not apply migrations or change any database roles.

## Important limits / next work

- The migration defines the capability foundation and aligns the existing Team, Verification, Data, Health, Audit and Settings workspace gates. Other API routes, server actions, storage operations and every RLS policy still require a complete permission-by-permission audit before the role hierarchy can be treated as fully enforced platform-wide.
- Staff directory, invitations, suspension, restoration and recovery are not included.
- Data Reviewer workflows still need source-review and provenance actions.
- Auditor access is limited to the existing redacted moderation audit timeline; a complete platform-wide security audit export remains future work.
- Settings remain read-only; governed configuration mutation and retention workflows are not implemented.
- No automatic moderation decisions were added. Human review remains the final decision authority.

## Validation boundary

Source changes only. No tests, lint, build, CI or browser QA were run, in line with the user's instruction to skip testing. No Supabase migration was applied, no role was assigned, no merge or deployment was performed.
