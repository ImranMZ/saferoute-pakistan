# SafePath Admin Console — implementation specification

**Status:** Approved architecture / implementation specification  
**Target branch:** `fix/design-fixes`  
**Product direction:** Full platform administration · hierarchical roles · human-led moderation  
**Design target:** Desktop-first Voyager visual system  
**Implementation status:** Specification only; no application or database behavior is changed by this document.

## 1. Purpose and product boundaries

The Admin Console is the restricted operational workspace for SafePath. It supports community-report moderation, evidence review, moderator governance, data-source administration, platform health, audit and policy configuration.

It is not an emergency dispatch console, a crime-intelligence authority, or a mechanism for guaranteeing safe routes. Community report approval is a moderation/publication decision, not proof that an incident independently occurred. Synthetic/demo records must remain visibly separate from genuine community reports and approved external intelligence.

### Product decisions

- Full platform management scope.
- Hierarchical roles with action-level permissions and record-level restrictions.
- Human moderators make all report approval, rejection and escalation decisions.
- Automated assistance may sort, flag or identify possible duplicates, but must not make final moderation decisions or silently mutate report status.
- Desktop-first layouts, with responsive fallback rather than a mobile-first redesign.
- Preserve existing Supabase Auth, RLS, report lifecycle, recusal, evidence privacy and audit protections.

## 2. Navigation and route map

Create a dedicated Admin Console shell with horizontal expandable navigation, visually consistent with SafePath's Voyager foundation but distinct from visitor navigation.

| Primary item | Proposed route | Child views |
|---|---|---|
| Overview | `/admin` | Command centre |
| Moderation | `/admin/reports` | Queue, assigned to me, escalated, completed, report detail |
| Verification | `/admin/verification` | Evidence review, evidence history |
| Team | `/admin/team` | Directory, roles, permissions, workload |
| Data Centre | `/admin/data` | Sources, imports, quality, methodology |
| System Health | `/admin/health` | Services, operational events, security warnings |
| Audit Logs | `/admin/audit` | Moderation activity, administrative activity |
| Settings | `/admin/settings` | Policies, categories, retention, platform settings |

The Scoring Lab route may remain available as a methodology/data-readiness tool, but must not imply that public safety scoring is active. Integrate it under Data Centre or link it from there after checking existing route dependencies.

### Shared shell requirements

- SafePath Admin identity and link back to the main map workspace.
- Expand/collapse navigation with text labels and accessible names.
- Active route and section indication.
- Current user's role and account menu.
- Page title, concise description and contextual actions.
- Consistent loading, empty, permission-denied, unavailable and error states.
- No private report/evidence details in global navigation or notification previews.
- Navigation visibility is a convenience only; every route and operation must independently enforce authorization.

## 3. Screen specifications

### 3.1 Overview / command centre

**Purpose:** Show what requires attention and the operational state of the platform.

**Sections**
1. Report workload: pending, under review, needs information, approved, rejected, review due and serious unresolved cases.
2. Action queues: unassigned, assigned to current moderator, escalated and overdue.
3. Team workload: counts by moderator, with access limited by role.
4. Recent activity: latest permitted moderation and administrative events.
5. Data readiness: source status, last successful update and outstanding quality warnings.
6. Service health: Supabase/auth, map provider, routing provider and relevant backend operations.
7. Data-integrity notice: clearly distinguish live operational records, synthetic fixtures and unavailable data.

**Interactions**
- Metric cards open the corresponding filtered workspace.
- Refresh reloads authoritative data and shows the last successful refresh time.
- Failed queries show unavailable/error state, never a fabricated zero.
- Counts must respect the viewer's permitted scope.

**Acceptance criteria**
- No synthetic records appear as live community reports.
- Each metric can be traced to its source query and definition.
- A service failure is distinguishable from a genuinely empty queue.
- Role-limited users do not see team-wide or sensitive totals they are not permitted to access.

### 3.2 Moderation workspace

**Queue views**
- All actionable reports.
- Unassigned.
- Assigned to me.
- Assigned to team (roles with permission).
- Escalated / serious cases.
- Needs information.
- Completed / historical.
- Due for re-review.

**Filters and search**
- Status, category, city/region, serious/escalated flag, assignment, date range and review due.
- Text search should use only fields authorised for the current role.
- Sorting by priority, age, submission time and review due.
- Clear active-filter display and reset action.

**Report detail layout**
- Main column: report narrative, category, submitted/occurred timestamps and status.
- Location column/panel: coordinates and map context; clearly label user-provided or uncertain location.
- Review panel: checklist, notes, decision controls, escalation and recusal state.
- Evidence/history panels: only render after server/database permission succeeds.

**Human decision actions**
- Mark under review.
- Request more information.
- Approve for publication.
- Reject with a required reason.
- Escalate serious cases.
- Declare conflict and recuse.
- Assign/reassign when permitted.

Every decision must validate the current status and permitted transition, require a meaningful reason where policy says so, and persist an audit event. Prevent double-submit and stale-state decisions. Do not treat an approval as independent verification.

### 3.3 Verification and evidence

**Views**
- Evidence awaiting review.
- Evidence attached to a report.
- Evidence review history.
- Conflicting/duplicate evidence flags.

**Evidence record fields**
- Evidence ID and parent report.
- Content type, size and submission timestamp.
- Storage reference, where applicable, never a public URL.
- Submitter/provenance metadata, subject to privacy restrictions.
- Review state, reviewer, review time and rationale.
- Access events where supported.

**Review states**
- Unreviewed.
- Under review.
- Corroborated.
- Insufficient.
- Disputed.

Evidence state and report moderation status must be separate. Corroboration must record its basis and must not be inferred from the moderator simply approving a report.

**Security**
- Private evidence must not be exposed through public storage buckets or unrestricted browser queries.
- Evidence bytes should be delivered only through an authorised server endpoint or short-lived signed access after a fresh permission check, if/when actual file storage is implemented.
- Log restricted evidence access without copying sensitive evidence content into logs.
- Retention and deletion must follow approved policy and legal/privacy requirements.

### 3.4 Team, roles and workload

**Directory**
- Existing authorised user identity and display name.
- Role(s), account/assignment state and permitted team scope.
- Current assigned workload and recent activity, where permitted.
- No invented moderator accounts or placeholder identities presented as real users.

**Role hierarchy**
1. Super Admin — platform-wide governance and critical permission administration.
2. Admin — operational administration and explicitly granted team/settings capabilities.
3. Senior Moderator — complex review, escalations and permitted oversight.
4. Moderator — assigned report review and decisions.
5. Data Reviewer — source provenance and data-quality review.
6. Read-only Auditor — permitted read-only operational and audit inspection.

**Permission model**
- Use explicit permission identifiers, not scattered role-name checks.
- Support scope (own cases, team cases, global records) and sensitive-resource checks.
- Server/database is authoritative; UI gating is secondary.
- No self-elevation.
- Role changes require an authorised actor, reason, effective timestamp and audit event.
- Protect the last active Super Admin from accidental removal/demotion.
- Sensitive permission grants may require second-person approval.
- Suspended users immediately lose administrative access while historical attribution remains intact.

**Conflict and recusal**
- A reviewer can declare a conflict with a required reason.
- Recused reviewer loses access to that report's private evidence and decision actions.
- Assignment must be removed or reassigned by an authorised person.
- Conflict record and reassignment are auditable.

### 3.5 Data Centre

**Source registry**
- Source name, publisher/owner, source type and contact/terms reference.
- Geographic and temporal coverage.
- Collection method and update cadence.
- Provenance and reliability assessment.
- Approval state, reviewer and review date.
- Last successful and failed update.

**Import management**
- Import job ID, source, start/end, status and record counts.
- Validation errors, duplicates and rejected rows.
- Preview and validation before publication.
- Explicit human approval gate before any import can affect a public/live dataset.
- Idempotency and repeat-import protection.

**Data quality**
- Missing fields, malformed coordinates, duplicate candidates, conflicting dates and stale records.
- Coverage and freshness summaries.
- Traceability from each published record to its source/import.
- Ability to suspend a source and prevent further publication.

**Synthetic-data boundary**
- Existing demo tables and fixtures remain isolated.
- Every synthetic record retains machine-readable synthetic markers and visible disclaimers.
- Synthetic data must never enter community moderation queues or real incident feeds.
- The UI must label synthetic datasets in every relevant view and export.

### 3.6 System Health

**Signals**
- Supabase database/auth reachability and relevant application query failures.
- Mapbox map service configuration/availability.
- Routing provider availability and recent request failures.
- API and rate-limit error summaries.
- Background job/import failures, if jobs are introduced.
- Authentication/authorization anomalies and configuration warnings.

**Requirements**
- Use server-side health probes and safe, bounded summaries.
- Do not expose secrets, service-role credentials, stack traces or private payloads.
- Show last checked time and stale/unknown state.
- Do not label a service healthy merely because a health endpoint returned a response; define each check.
- Provider status should be marked unknown when no reliable probe exists.

### 3.7 Audit Logs

**Events to record**
- Report status changes and decision rationale.
- Assignment/reassignment.
- Escalation/acknowledgement/resolution.
- Conflict declaration and recusal.
- Restricted evidence access.
- Role and permission changes.
- Source approval/suspension and import publication.
- Platform setting changes.
- Administrative authentication/security events when available.

**Event schema (logical)**
- Event ID.
- Actor user ID and role snapshot.
- Action and target type/ID.
- Timestamp.
- Previous/new state or safe change summary.
- Reason/decision note where required.
- Request/correlation ID where available.
- Metadata allowlist; never raw evidence, credentials or unnecessary personal data.

Audit events are append-only. Ordinary admin roles cannot edit/delete audit records. Audit viewing is itself permission-controlled and may be audited. Retention and export require a separate policy decision.

### 3.8 Settings and governance

**Configuration areas**
- Report categories and labels.
- Moderation workflow and allowed transitions.
- Review/expiry policy.
- Escalation thresholds and recipients.
- Evidence retention and privacy policy references.
- Internal notification preferences/templates.
- Feature flags and maintenance notices.
- Source approval policy and methodology links.

**Controls**
- Typed validation and explicit descriptions of impact.
- Confirmation for high-impact changes.
- Permission checks at the server/database layer.
- Versioned setting changes with actor, reason and timestamp.
- Rollback or previous-value visibility where safe.
- Avoid exposing raw secrets or environment variables in the UI.

## 4. Role/permission matrix (initial proposal)

The following is the approved six-role product baseline. Phase 10 now defines these roles and a private capability matrix in Supabase. The permission foundation is implemented, but a complete route/API/storage/RLS enforcement audit remains required before claiming platform-wide enforcement.

| Capability | Super Admin | Admin | Senior Moderator | Moderator | Data Reviewer | Auditor |
|---|---:|---:|---:|---:|---:|---:|
| View global overview | Yes | Yes | Scoped | Scoped | Data scope | Permitted read |
| Review reports | Yes | Yes | Yes | Assigned/scope | No | No |
| Make report decisions | Yes | Yes | Yes | Assigned/scope | No | No |
| Manage escalations | Yes | Yes | Yes | Limited | No | Read |
| Assign reports | Yes | Yes | Yes | No by default | No | No |
| Review evidence | Yes | Yes | Yes | Assigned/scope | No by default | No |
| Manage moderator roles | Yes | Explicit grant | No | No | No | No |
| Manage data sources | Yes | Explicit grant | No | No | Yes | Read |
| Publish data imports | Yes | Explicit grant | No | No | Review/approve per policy | Read |
| View audit records | Yes | Yes | Scoped | Own/permitted | Data events | Redacted read-only |
| Change platform settings | Yes | Explicit grant | No | No | No | No |

"Explicit grant" means a separate permission, not automatic access inherited from the role title. Implement permission scopes and separation-of-duties constraints rather than relying on this table alone.

## 5. Data and service architecture

### Existing foundations to reuse

- Supabase Auth and current moderator-access checks.
- `community_reports` and existing moderation status fields.
- `community_report_reviews` and review checklist snapshots.
- `community_report_evidence` and current restricted evidence access path.
- Existing escalation and conflict/recusal database functions.
- Existing audit tables and deny-by-default RLS.
- Existing `/admin`, `/admin/reports`, `/admin/audit` and `/admin/scoring` routes.

### Proposed logical data entities

These are conceptual additions, not instructions to create duplicate tables. Inspect current schema/migrations first and reuse equivalent structures.

- Identity/access: role assignments, permission definitions and scoped grants.
- Assignments: report assignment history and current assignment.
- Verification: evidence review decisions and evidence classification history.
- Governance: conflicts/recusals and role-change approvals.
- Data: source registry, import jobs, import records and quality issues.
- Operations: health snapshots/events and internal notifications.
- Configuration: versioned platform settings and moderation policies.

### Service boundaries

Create server-side services or narrowly scoped database functions for:
- Authorisation and permission resolution.
- Report assignment and reassignment.
- Human moderation decisions and valid state transitions.
- Evidence metadata and file access.
- Evidence review state changes.
- Role and permission administration.
- Data source/import approval.
- Audit event writing and authorised audit reads.
- Settings changes and configuration history.
- Health probes and safe operational summaries.

Do not expose service-role credentials to the browser. Do not introduce broad client table grants to make admin pages easier to build. Audit writes must be transactionally coupled to sensitive state changes where feasible; if not, design a reliable failure strategy that prevents an unlogged sensitive mutation.

## 6. UI and design system

Use the existing Voyager foundation:
- Warm ivory/limestone page backgrounds.
- Deep forest-green anchors and primary actions.
- Muted sage and olive for secondary surfaces and selected states.
- Restrained warning/error colours for genuine operational statuses.
- Editorial page headings with compact, legible operational typography.
- Spacious desktop layout with disciplined information density.
- Consistent card radius, subtle borders, restrained shadows and clear focus rings.

**Desktop layout**
- Expandable horizontal navigation at top.
- Main content width suited to data tables and detail panels.
- Queue/detail views use a stable split or three-column layout.
- Tables have sticky headers where useful, clear empty states and keyboard-accessible actions.
- Drawers/modals are reserved for focused secondary tasks, not the entire report review workflow.

**Responsive fallback**
- Navigation collapses cleanly.
- Multi-column detail panels stack in a meaningful order.
- Tables offer horizontal scroll or a readable card fallback.
- All actions remain keyboard accessible.

## 7. Notifications

Internal notifications should support:
- Assignment and reassignment.
- Escalation and escalation acknowledgement.
- Approaching/overdue review deadlines.
- Requests for additional information.
- Conflict/recusal and reassignment.
- Data import/source failures.
- Significant service or security warnings.

Each notification has recipient/scope, type, priority, created time, read state and a safe target reference. Avoid private evidence content and sensitive personal details in notification previews. Delivery channels beyond in-app notifications require a separate privacy and provider decision; no SMS/OTP is part of this scope.

## 8. Implementation phases and deliverables

### Phase 1 — Shared Admin foundation
- Inspect and document existing admin routes, components, RPCs, schema and RLS.
- Build shared admin shell, horizontal navigation and route-aware section layout.
- Add central permission helpers and consistent access-denied/error/loading states.
- Preserve current working moderation and audit entry points.

### Phase 2 — Moderation workspace
- Improve queue filters, assignment views and report detail.
- Implement server-authorised assignment and human decision operations.
- Preserve evidence permission checks, recusal, escalation and audit history.
- Add explicit state-transition and duplicate-submit protections.

### Phase 3 — Verification and Team
- Add evidence-review workspace and history.
- Implement role directory and permission administration only after existing schema reconciliation.
- Add workload, assignment and conflict-management views.
- Add strong safeguards for privilege changes and last Super Admin.

### Phase 4 — Data Centre
- Add source registry and provenance workflow.
- Add import preview, validation and approval gates.
- Add data-quality issue management.
- Enforce isolation from synthetic fixtures and live community reports.

### Phase 5 — System Health and Audit
- Add safe service-health summaries and operational events.
- Expand audit filters, event detail and role-scoped reads.
- Ensure audit immutability and safe metadata handling.

### Phase 6 — Settings and notifications
- Add versioned settings and moderation policy screens.
- Add in-app notifications and notification preferences.
- Add confirmations and audit coverage for sensitive changes.

Each phase should be implemented in a coherent batch and update `docs/CURRENT_STATUS.md`. Do not merge or deploy without explicit user approval.

## 9. Security and privacy requirements

- Deny by default.
- Enforce permissions on the server/database, not only in React.
- Keep RLS enabled and narrowly scoped.
- No service-role key or secret in client bundles, logs or admin UI.
- No unrestricted direct browser access to private audit/evidence tables.
- Re-check permission immediately before sensitive actions and restricted evidence reads.
- Preserve recusal across all report-related endpoints.
- Prevent self-elevation and unauthorised privilege escalation.
- Protect the last active Super Admin.
- Record sensitive administrative actions in append-only audit history.
- Minimise personal data in logs and notifications.
- Make retention and deletion behavior explicit and policy-governed.
- Keep synthetic and real data paths separate.

## 10. Acceptance criteria

The implementation is complete only when:
1. All Admin routes use the shared shell and independently enforce access.
2. Role/permission checks are authoritative server/database checks.
3. Moderators can complete the permitted human review workflow with reasons and audit history.
4. Recused users cannot access private evidence or decide the conflicted report.
5. Evidence classification is separate from report publication status.
6. Role changes and settings changes are protected and audited.
7. Source imports cannot publish without validation and an authorised human approval gate.
8. Synthetic records cannot enter live report queues or be presented as genuine incidents.
9. Health states distinguish healthy, degraded, unavailable and unknown.
10. Audit records cannot be silently edited/deleted by ordinary admins.
11. Empty, error, permission-denied and stale-data states are clear.
12. Desktop-first layouts remain usable at narrower viewport sizes and with keyboard navigation.

## 11. Explicit non-goals and deferred decisions

- No automated report approval/rejection.
- No AI-generated final incident verification.
- No safety score or predictive claim without separately approved methodology and evidence.
- No emergency dispatch, automatic SMS or OTP.
- No invented external incident feeds or fake operational metrics.
- No automatic moderator identities or privilege grants.
- No broad weakening of RLS or direct client access to private tables.
- No destructive retention/deletion behavior until policy and legal requirements are approved.
- No new external data provider until source licensing, provenance, coverage and review process are approved.

## 12. First implementation task

Before changing schema or permissions, inspect the current branch's:
- Admin route tree and shared navigation components.
- Supabase migrations and generated database types.
- Existing role tables/functions and their exact return semantics.
- RLS policies for reports, evidence, reviews and audit records.
- Existing audit write path and escalation/recusal functions.

Then implement Phase 1 only. Do not assume the proposed logical entities need new tables until the schema review proves a gap. Preserve the user's standing instruction to skip tests/CI/browser QA unless explicitly changed; do not claim runtime verification. No merge or deployment without explicit approval.
