# Design System — Infinity Monochrome

## Brand direction
**Monochrome developer intelligence dashboard.** The interface should feel like a calm, precise operations console: structured, editorial, information-dense where useful, but never noisy. The requested FBI-dashboard reference means strong hierarchy, clear filters, compact data panels and a serious institutional tone—not copying FBI branding, seals, visual assets or law-enforcement claims.

## Core palette
- App background: `#050505` / `#080808`
- Primary foreground: `#FFFFFF`
- Secondary foreground: `#A1A1AA`
- Muted foreground: `#71717A`
- Surface: `#0B0B0B`
- Raised surface: `#111111`
- Border: `#27272A`
- Strong border: `#3F3F46`
- Inverted action: white background with black text
- Focus ring: high-contrast white/gray outline

Use semantic status colors sparingly and only where meaning requires them (success, warning, danger). The brand itself stays monochrome.

## Typography
- Preferred: Geist or Inter.
- Use a strong compact heading scale and readable body text.
- Use tabular numerals for counts, timestamps and metrics.
- Avoid overly futuristic display fonts and excessive uppercase body copy.

## Layout system
- Desktop dashboard: fixed/collapsible left navigation + top utility bar + scrollable content area.
- Main content max width should preserve readability; allow wider data tables/boards when needed.
- Use consistent spacing (4/8px base rhythm).
- Panels are defined by spacing, thin borders and contrast—not by excessive rounded cards.
- Corners: mostly subtle (6–12px); avoid turning every element into a pill.
- Use sticky global navigation only where it improves orientation.

## Persistent Infinity mark
- Display `∞` in the global app shell on every authenticated dashboard page.
- Keep it visible in the sidebar/header on desktop and in the compact mobile header.
- It links to the dashboard/home route and has an accessible name: “Infinity Community home”.
- The mark is a Unicode infinity glyph, not ASCII; it may be rendered as text or a simple vector mark. Keep proportions consistent.
- Do not create a different logo per page.

## Dashboard information architecture
Sidebar (initial proposal):
- Overview
- Explore projects
- My projects
- Invitations / Enrollments
- Community
- Notifications
- Profile
- Settings

Project workspace navigation:
- Overview
- Discussions
- Tasks
- Members
- GitHub
- Documentation
- Activity

## Component taste
Prefer:
- Clear page title + one-line context + primary action.
- Dense but legible tables for member lists and event logs.
- Filter bars with explicit labels.
- Small status labels and restrained metadata.
- Empty states that explain what to do next.
- Skeletons that match final layout.
- Inline validation near fields.
- Visible breadcrumbs in nested project workspaces.

Avoid:
- Huge hero sections inside authenticated dashboards.
- Excessive gradients, glow, glassmorphism and blur.
- Random accent colors on every card.
- Fake charts or made-up live data.
- Generic “AI SaaS” layouts with floating colorful blobs.
- Every section enclosed in a separate rounded rectangle.
- Unlabeled icon-only actions.

## Interaction standards
- Hover, focus, active, disabled and loading states must be designed.
- Keyboard navigation and visible focus indicators are mandatory.
- Prefer confirmation dialogs for destructive actions.
- Keep destructive actions visually distinct without making the whole interface alarming.
- Provide toast feedback for successful mutations and inline/alert feedback for failures.
- Respect reduced-motion preferences.

## Responsive behavior
- Desktop: expanded or collapsible sidebar.
- Tablet: compact sidebar or drawer.
- Mobile: top bar with persistent `∞` and a navigation drawer; tables become responsive lists or horizontally scrollable with clear affordances.
- No horizontal overflow on normal pages at 360px viewport width.

## Screenshot review rubric
Score each from 1–5:
1. Hierarchy and scanability.
2. Consistency with monochrome system.
3. Appropriate information density.
4. Spacing and alignment.
5. Responsive behavior.
6. Accessibility and contrast.
7. Functional completeness (no dead controls).

A screenshot should be reviewed at 1440px, 1024px and 390px widths before calling a major page complete.
