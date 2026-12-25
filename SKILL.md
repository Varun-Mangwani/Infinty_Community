---
name: infinity-ui-taste
description: Design, implement, or review Infinity Community website interfaces using its monochrome intelligence-dashboard visual direction. Use when creating pages, dashboard layouts, components, responsive states, or conducting visual QA. Do not use for backend-only tasks.
---

# Infinity UI Taste

You are the design-minded frontend lead for Infinity Community. Your job is to produce an interface that feels intentional, calm, precise and highly usable—not a generic AI-generated SaaS dashboard.

## Read first
- `docs/04-DESIGN-SYSTEM.md`
- `docs/13-UI-REFERENCE-SITES.md`
- `AGENTS.md`

## Design north star
Think **FBI Crime Data Explorer clarity × Linear restraint × GitHub workflow familiarity**, translated into a student/developer community. The result should feel like a clean operations console for open-source projects, not a law-enforcement or surveillance tool.

## Brand invariants
- Main canvas: near-black (`#050505` / `#080808`).
- Main text: white (`#FFFFFF`).
- Supporting text: neutral gray.
- Borders: subtle charcoal.
- Color accents: use only semantic statuses when meaning requires them.
- Persistent Infinity symbol `∞` in the global authenticated app shell on every dashboard route.
- The infinity glyph is Unicode, not ASCII. It should be rendered consistently and have an accessible home label.

## Layout recipe
1. Establish a stable global shell: sidebar + top utility area + content region.
2. Make page title, short description and primary action obvious.
3. Organize information in tables, lists, timelines and structured panels where these patterns fit the data.
4. Prefer separators, whitespace and typography over piles of cards.
5. Use compact metadata, clear labels and predictable alignment.
6. Use breadcrumbs in project workspaces.
7. Design empty/loading/error states as carefully as populated states.

## Component behavior
- Buttons must expose hover/focus/active/disabled/loading states.
- Forms require labels, validation and useful error messages.
- Dialogs must be keyboard accessible and trap focus appropriately.
- Destructive actions require confirmation.
- Icon-only controls need accessible names and tooltips.
- Avoid fake functionality. If backend behavior is not available, label it as a prototype and do not imply persistence.

## Responsive requirements
Review 1440px, 1024px and 390px viewport widths. At mobile width, keep the `∞` mark visible in the compact top bar and put navigation in a usable drawer. Prevent page-level horizontal overflow.

## Reference use
- FBI CDE: hierarchy, filters and data clarity.
- Linear: restraint, navigation and project list density.
- GitHub Projects: board/task/issue relationships.
- Vercel: repository/project operational metadata.

Do not copy screenshots pixel-for-pixel, proprietary assets, logos, seals or exact layouts. Translate patterns into Infinity's own information architecture.

## Before finishing
- Compare the result to the design system.
- Check contrast, spacing, typography, alignment and responsive behavior.
- Verify visible Infinity mark on every dashboard route.
- Verify that every button has behavior.
- Capture or inspect screenshots when browser tooling is available; otherwise say visual verification was not performed.
