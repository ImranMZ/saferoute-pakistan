# Update 2.0 — Nearby Emergency Facilities & SOS

**Status:** Implemented in source on `fix/design-fixes`; not runtime-verified.  
**Scope:** Nearby emergency facilities and consent-based SOS improvements. Urdu and offline support are not part of this change.

## Nearby emergency facilities

- New route: `/nearby`, linked from the main workspace navigation.
- Loads OpenStreetMap facility records around Faisalabad city centre by default.
- User can explicitly request browser location and refresh the nearby search around their current coordinates.
- Categories: hospitals/clinics, police stations, pharmacies, and rescue/fire/ambulance stations.
- Sorts by straight-line distance and shows the nearest three by default, with View All and category filters.
- Provides distance, map markers, source attribution, retrieval time, and external Google Maps directions.
- Uses a Mapbox map when the public Mapbox token is configured; the facility list and directions remain available without the basemap.

### Data and safety limits

- Directory data comes from OpenStreetMap via public Overpass instances; coverage and tags may be incomplete.
- A listing is not confirmation that the facility is open, staffed, operating, accepting patients, or currently reachable.
- No facility is labelled as verified or guaranteed safe.
- Distance is straight-line distance, not road distance or travel time.
- If the data provider is unavailable, the page reports the failure instead of inventing facilities.

## SOS improvements

- Existing dedicated `/sos` page receives a full-page emergency-tool layout.
- Added a persistent floating SOS shortcut across the app (hidden on the SOS and admin/auth routes); the existing navigation SOS link remains.
- User explicitly requests browser location.
- Generated message is shown in an editable review field before sharing.
- User can select a saved trusted contact and open a prefilled WhatsApp or SMS draft, or use the device share sheet.
- SafePath does not dispatch responders or send a message automatically. The user must confirm and send within the chosen app.
- Existing trusted-contact add/edit/remove and call controls are retained.

## Dependencies and configuration

- Nearby facility search uses public OpenStreetMap Overpass endpoints; no API key or database migration added.
- Map display uses the existing `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`.
- Directions open Google Maps externally.
- WhatsApp and SMS handoff rely on the recipient device/browser supporting those links.

## Release review

- Verify OpenStreetMap coverage and facility classification in the intended launch cities.
- Review emergency copy and local emergency-service guidance before release.
- Test browser geolocation permissions, WhatsApp/SMS handoff on supported devices, Mapbox token behavior, and Overpass provider failure.
- Confirm the privacy notice covers browser location access and SOS sharing behavior.

## Validation

No tests, lint, build, CI or browser QA were run, in accordance with the project instruction. No migrations were applied, and nothing was merged or deployed.
