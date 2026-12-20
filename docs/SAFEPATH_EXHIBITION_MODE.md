# SafePath Exhibition Mode

## Purpose
Exhibition Mode provides clearly labelled, interconnected fictional records for a product walkthrough. It is separate from live user records, real community reports, patrol operations, assistance requests, trusted contacts, and the append-only admin audit trail.

## How to open
1. Open **Settings → Data management**.
2. Turn **Illustrative dataset mode** ON.
3. Open **Exhibition Mode** from the workspace navigation or the Settings link.
4. Select a connected scenario or filter the sample records by feature.
5. Turn the mode OFF to hide the illustrative experience in this browser.

The preference is stored locally in the current browser. It does not change database permissions or create a server-side demo account.

## Dataset
The isolated `public.exhibition_synthetic_records` table contains 26 fictional records across 9 connected scenarios and 10 feature areas:
- Journey planning and Ride Safety
- SOS message preparation (preview only)
- Nearby facility directory examples
- Assistance requests
- Fictional patrol units
- Community reports and moderation outcomes
- Notifications
- Admin team and audit walkthrough examples

Every row has `synthetic = true`, `publication_status = 'exhibition_only'`, a fixed disclaimer, and a dataset version. `related_ids` connect records into a shared scenario. The application validates these labels and references before rendering the dataset.

## Safety and operational boundaries
- No real person, driver, officer, hospital, police station, patrol vehicle, report, incident, or location is represented.
- All location labels are fictional zones; no synthetic map coordinates are provided by this dataset.
- Synthetic SOS records are message-preparation previews only. They do not raise a real SOS, contact anyone, share a user's location, or dispatch help.
- Synthetic patrol and assistance records do not appear in operational patrol/dispatch tables and cannot trigger dispatch.
- Synthetic community and moderation records do not appear in real user submissions, moderation queues, or immutable audit logs.
- External facility lookups and route services remain real external data/services and are not replaced by fictional records.
- Turning Exhibition Mode off hides synthetic examples; it does not delete any real data.

## Database safeguards
The exhibition table has Row Level Security enabled. Anonymous and authenticated clients have read-only access to rows that are explicitly synthetic and marked `exhibition_only`. Client insert, update, and delete privileges are revoked. Real operational tables are not seeded with fictional records.
