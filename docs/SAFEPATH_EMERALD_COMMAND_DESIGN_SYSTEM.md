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


## Readability and consistency refinement
The application-wide refinement is implemented in `src/app/safepath-readability.css`, imported after the existing feature styles from the root layout.

### Refined tokens
- App background: `#F4F7FA`
- Raised surfaces: `#FFFFFF`
- Secondary surfaces: `#EAF0F4`
- Primary text: `#17283B`
- Secondary text: `#526579`
- Borders: `#D8E1E8`
- Primary action: `#087A61`
- Primary action hover: `#06634F`
- Emergency red: `#B42332`
- Warning text: `#8A5700`

### Typography and layout
- Base text is 16px with a comfortable 1.58 line-height.
- Main page headings scale from 30px to 38px; section headings from 20px to 24px.
- Labels and supporting information use a readable 14px baseline.
- Main content has a consistent maximum width and responsive horizontal padding.
- Cards use consistent borders, radii, surfaces and restrained shadows.
- Form controls use a 46px minimum height; primary touch actions use a 44px minimum height.
- Navigation labels, section labels and mobile navigation labels have larger, higher-contrast type.
- Tables use consistent padding, alignment, readable text and horizontal overflow on narrow screens.

### Accessibility and interaction
- Focus indicators are visible and consistent.
- Placeholder text is darkened for legibility.
- Status surfaces use both text and colour, rather than colour alone.
- SOS remains visually distinct and red is not used as a general accent.
- Reduced-motion preferences are respected.
- Responsive page padding and touch targets are reinforced on mobile.

### Coverage
The global layer applies to public workspaces, admin workspaces, dashboards, forms, cards, tables, notifications, help, patrol, reporting, authentication, maps and emergency surfaces. Existing feature-specific layouts and behaviour remain in place; this layer standardises their visual presentation without replacing functional components.
