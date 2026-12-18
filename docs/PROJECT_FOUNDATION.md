# SafePath — Project Foundation

## Purpose

Build a trustworthy safety-information and route-awareness platform for Pakistan. The platform should communicate limitations clearly and must not imply that any route or location is guaranteed safe.

## Initial architecture

- **Client:** Next.js + TypeScript; responsive and accessible.
- **Identity and data:** Supabase Auth and PostgreSQL.
- **Geospatial data:** PostGIS for geographic queries where required.
- **Maps and directions:** Mapbox, with restricted public tokens.
- **Operations:** moderation workflows, monitoring, and auditable administrative actions.

## Core domains

1. Profiles and roles
2. Cities and geographic areas
3. Safety observations, scores, and score versions
4. Community reports and evidence
5. Report review and moderation
6. Routes and route comparisons
7. SOS alerts and private location updates
8. Notifications and audit logs

## Security requirements

- Enable Row Level Security on user-facing tables.
- Deny access by default and grant only required operations.
- Keep privileged keys on trusted servers only.
- Restrict SOS location access to explicitly authorized recipients and responders.
- Avoid publishing reporter identity or raw evidence by default.
- Validate and rate-limit report and emergency endpoints.
- Record administrative and moderation actions in an audit trail.

## Safety and data quality

- Label synthetic, estimated, stale, and verified data distinctly.
- Document score inputs, weighting, limitations, and version history.
- Never present a score as a guarantee of personal safety.
- Provide report correction, review, and appeal mechanisms.
- Do not use unverified reports as authoritative facts.

## Delivery sequence

1. Repository, development conventions, and CI
2. Supabase schema, authentication, profiles, and RLS
3. Geographic areas and verified data ingestion
4. Reporting, evidence handling, and moderation
5. Explainable safety scoring and versioning
6. Map display and route comparison
7. Private SOS workflows and notifications
8. Admin tools, security review, and deployment

## Open implementation decisions

Confirm target launch cities, authoritative data sources, emergency-response partners, retention periods, and moderation policy before production rollout.
