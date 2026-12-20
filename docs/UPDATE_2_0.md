# SafePath Pakistan: Update 2.0 Plan

> **Status: planned, not started.** Work on these items begins after the current app build and its launch gates are finished (see `CURRENT_STATUS.md` and `FINAL_CLOSEOUT_REPORT.md`). This file is a backlog, not a record of completed work.

## Guiding rules (carried over from v1)

- Missing data means **unknown, not safe**.
- No locality safety scores unless backed by independently verified data.
- Never fabricate incidents, locations, sources or corroboration.
- SOS and location sharing always require a deliberate user action and consent.
- Synthetic, research, media and community evidence stay separate.

Every Update 2.0 feature must follow these rules.

## Planned features

Priority order, highest first.

### 1. Nearby safe places
Show hospitals, police stations and pharmacies near the user, with a map layer and list view.

- Source: OpenStreetMap data (no crime data needed).
- Show key emergency numbers next to the list (for example Rescue 1122 and Police 15). **Verify all numbers before release.**
- Clearly label the data as map data that may be incomplete or outdated.

### 2. Limited AI assistant
A help assistant that answers only from SafePath's own data and features.

- Allowed: explaining how the app works, route options, nearby places, what "no data" means.
- Not allowed: claiming a route or area is "safe" or "safest", producing scores, inventing incidents.
- When there is no data, it says so.
- Needs a clear disclaimer and guardrails in the system prompt, plus tests for refusal behaviour.

### 3. Friendlier SOS sharing
Make the existing SOS flow faster to reach and easier to use.

- A prominent button that opens a WhatsApp or SMS share of the user's own location, to contacts the user chose.
- Stays user-initiated: no automatic sending, no dispatching, no automatic calls.
- Keep the existing consent-confirmed trusted-contact rules.

### 4. FAQ and Q&A section
Static, reviewed content to build trust and reduce confusion.

- Topics: what "no data" means, how reports are moderated, how privacy works, what SafePath is not (not an emergency service).
- Content is written and reviewed by the team, not generated on the fly.

### 5. Urdu support and offline mode
- Urdu translation with right-to-left layout.
- Offline basics via the PWA: saved places and routes, emergency contact numbers, static help pages.
- Offline screens must warn that information may be out of date.

### 6. Design guide
Add `DESIGN_GUIDE.md` covering colours, typography, spacing, component patterns, accessibility targets and dark/light theme rules, so the UI stays consistent as features are added.

## Out of scope for 2.0

- Automatic safety scores for localities or routes.
- Automatic SMS or emergency dispatch.
- Importing crime data without an independent source audit.

## Definition of done (per feature)

- [ ] Follows the guiding rules above
- [ ] Passing lint, build and CI
- [ ] Accessibility check (keyboard, screen reader, contrast)
- [ ] Docs updated (`CURRENT_STATUS.md`, methodology page if data is involved)
- [ ] Tested on mobile

## Ideas inspiration

Some ideas were inspired by studying the open-source project SafePathAI by SrinjoyeeDey. Only the ideas are borrowed, not code.
