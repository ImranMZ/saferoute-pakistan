# SafePath Synthetic Safety Dataset

## What was added
- A dedicated `public.safety_synthetic_records` dataset with 240 generated records.
- Eight Punjab city contexts: Faisalabad, Lahore, Rawalpindi, Multan, Gujranwala, Sialkot, Bahawalpur and Sargodha.
- Ten categories: road hazards, street lighting, flooding, blocked routes, open drains, exposed wiring, construction, accessibility, environmental hazards and public disturbances.
- Deterministic generated map coordinates, fictional zone labels, sample dates, time windows and UI-only severity bands.
- Public read-only RLS. No client insert/update/delete policy is provided.

## Integrity boundary
Every row is constrained to `synthetic=true`, `record_origin=synthetic_generator`, `publication_status=synthetic_only`, and `verification_status=not_applicable_synthetic`. Map coordinates are generated city-context points, not actual hazard locations. Severity is a UI example, not a real-world risk rating. This dataset is separate from `community_reports` and never counts as a user submission or moderator decision.

## User experience
`/safety-map` unifies four workspaces:
- Safety map: city, category, sample severity and time filters.
- Journey: links to the existing route planner.
- Assistance: links to nearby facilities and the consent-based help request flow.
- Community: links to real user reporting and private report history.

The map uses Mapbox when `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` is configured. The list and filters remain usable without a map token.

## Operational limitations
This is synthetic product-development content only. It must not be used for emergency decisions, live route avoidance, public safety claims, crime statistics, police deployment, or area risk scoring. Real reports remain separately moderated. No tests/build/lint/browser QA were run as requested; no deployment or merge was performed.

## Journey planner integration
The journey planner reads only rows with the synthetic-only flags and validates the fixed disclaimer before using them. For each calculated route, it measures generated point-to-route distance against the selected route geometry and shows examples within an approximate 1.5 km corridor. The matching examples appear in a clearly labelled route-context panel and as distinct `S` map markers with explicit synthetic-only popups.

This is a demonstration overlay only:
- It does not alter route geometry, ranking, ETA, route selection or navigation instructions.
- It does not create road closures, live alerts, risk scores or claims that a route is unsafe.
- Selecting an alternative route recalculates which generated examples fall near that route.
- Changing journey inputs clears the previous route context.
