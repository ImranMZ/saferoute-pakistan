# SafePath Voyager-inspired redesign

**Status:** Approved design direction; shared system implemented across the application source  
**Target:** Desktop-first, with existing mobile behavior preserved until its dedicated pass  
**Canonical branch:** `master`

## Product direction

Use the Voyager-inspired direction as the product's visual identity, not as a collection of decorative CSS overrides. The experience should feel calm, grounded, premium and legible while remaining recognisably a practical Pakistan journey and community-information product.

### Visual language

- Warm ivory / limestone page backgrounds, deep forest-green anchors, muted sage surfaces, restrained olive accents and warm neutral borders.
- Editorial display typography for page headlines, highly legible UI typography for controls and data.
- Landscape photography and map-inspired visual motifs used selectively; avoid generic stock-photo wallpaper on every page.
- Spacious desktop compositions, clear alignment, consistent radii, restrained shadows and deliberate information density.
- Motion should communicate state or orientation: slow ambient hero movement, route traces, selection confirmation and short page transitions. Respect `prefers-reduced-motion`.

## Experience architecture

### 1. Shared application frame
- Establish one coherent desktop navigation model, page header, content grid, panels, buttons, forms, status treatments and responsive rules.
- Map-oriented pages should feel like one workspace, with the map as the spatial canvas and controls as purposeful supporting panels.
- Non-map pages should use the same shell and navigation rather than unrelated page-specific layouts.
- Preserve clear active, hover, focus, disabled, loading, empty and error states.

### 2. Authentication
- Rebuild sign-in and sign-up as a deliberate split-screen experience.
- The hero is a real visual composition: atmospheric landscape, layered map/route illustration, subtle moving light and route/location animation, plus concise product storytelling.
- The hero must be present in both sign-in and create-account modes on desktop, with the form remaining readable and usable.
- Keep existing Supabase email/password behavior and guest access. Do not introduce SMS or OTP.

### 3. Onboarding
- Full-page, focused wizard with large visual choice cards, clear step progress, strong selected state and smooth transitions.
- Role and city selections auto-advance after a brief confirmation (about 280 ms); destination selection saves preferences and navigates.
- Back navigation, keyboard focus, reduced-motion behavior and official-role permission boundary must remain intact.

### 4. Product surfaces
Apply the shared system to dashboard, Explore, route planning, saved places, trips, reports, SOS, notifications, account, settings, methodology and admin/moderation surfaces. Each page should have a clear job and hierarchy; do not force identical layouts onto different workflows.

## Functional and safety constraints

- Preserve existing Supabase, Mapbox, routing-provider, authentication, RLS, moderation, report ownership, trusted-contact and synthetic-data behavior.
- Never imply that synthetic fixtures are real incidents or live safety intelligence.
- Do not add safety scores, risk predictions, emergency dispatch claims or automatic SMS/calls.
- Selecting an official role must never grant moderator/admin permissions.
- Do not remove routes, components, data contracts or accessibility behavior as part of visual cleanup without checking their references and purpose.

## Implementation status

The shared Voyager foundation, authentication hero, onboarding wizard, map and journey workspaces, supporting workflows and admin/moderation visual alignment have been implemented in the consolidated application. The later Emerald Command refinement is the current global theme: deep navy navigation, emerald actions, cool mist workspace surfaces and white content panels. The shared stylesheet is imported by the root layout.

The canonical implementation is on `master`. This records source-code status only; it does not claim local checkout synchronization, successful browser visual acceptance or production deployment.

## Acceptance boundary

The user has asked to skip testing. Do not run tests, CI or browser QA unless explicitly requested. Source changes must not be described as visually verified or working in a browser without evidence. Do not merge or deploy without explicit approval.
