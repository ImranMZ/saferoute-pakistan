# SafePath Emerald Command design system

## Direction
The product uses a cool, high-clarity palette built around Deep Navy and Emerald. Warm ivory, beige and sage are no longer the primary interface surfaces.

## Core tokens
- App background: `#EEF3F7` (cool mist)
- Raised surface: `#FFFFFF`
- Secondary surface: `#E7EEF3`
- Primary text: `#17283B`
- Muted text: `#607286`
- Sidebar / command shell: `#0B1930`
- Primary action: `#087A61`
- Primary action hover: `#06634F`
- Active navigation accent: `#25C394`
- Emergency action: `#B42332`

## Public navigation
- Persistent vertical sidebar on desktop, 252px wide.
- Three grouped sections: Workspace, Your SafePath, Preferences.
- Consistent inline SVG line icons, readable labels, clear active state and keyboard focus.
- Sidebar can collapse to an icon rail.
- Mobile switches to a compact bottom navigation with More and a separate SOS action; all destinations remain reachable.

## Admin navigation
- Uses the same sidebar geometry, typography, active state and colour tokens.
- Separate command hierarchy: Command, Management, Governance.
- Restricted-workspace status is visible without exposing privileged data.
- Mobile admin navigation is horizontally scrollable and retains every admin destination.

## Shared surface language
- Cool grey-blue application canvas and white content surfaces.
- Emerald reserved for primary actions, active states and positive operational emphasis.
- Red remains reserved for SOS and urgent warning semantics.
- Consistent rounded cards, subtle borders, restrained shadows and visible focus rings.
- Map layers retain their own semantic severity colours and synthetic-data disclaimers.

## Accessibility and responsive behaviour
- Navigation uses semantic landmarks and `aria-current` for the active destination.
- Controls have visible focus states.
- Reduced-motion preferences are respected.
- Desktop sidebar collapses; mobile uses a fixed compact app bar.
- Normal text should meet WCAG AA contrast requirements (4.5:1); larger text should meet 3:1.

## Scope
This is a visual-system and navigation change only. It does not alter authentication, permissions, synthetic-data semantics, patrol dispatch rules, report moderation, or emergency behaviour.
