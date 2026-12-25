# Open Decisions

Provisional decisions recorded during **Slice 0 + Slice 1** implementation where referenced docs (`docs/00-START-HERE.md`, `docs/01-PRODUCT-BRIEF.md`, `docs/02-MVP-SCOPE.md`, `docs/05-ARCHITECTURE.md`, `docs/11-OPEN-DECISIONS.md`) were not present in the starter folder.

## OD-001: Package Manager Selection
- **Status:** Provisional
- **Context:** No lockfile existed in the workspace. Node `v24.12.0` and `npm 11.6.2` are installed locally (`pnpm`, `yarn`, and `bun` are not installed).
- **Decision:** Use `npm` with `package-lock.json` for Slice 0–1. Reversible if the team standardizes on `pnpm` later.

## OD-002: Dashboard Preview Sidebar — Planned Navigation Items
- **Status:** Provisional
- **Context:** `04-DESIGN-SYSTEM.md` lists Overview, Explore projects, My projects, Invitations/Enrollments, Community, Notifications, Profile, and Settings.
- **Decision:** Enable routes for Overview (`/dashboard`), Explore projects (`/dashboard/explore`), My projects (`/dashboard/projects`), and Enrollments (`/dashboard/enrollments`) in Slice 0–1. Render Community, Notifications, Profile, and Settings as visibly disabled items with `Soon` badges and explicit explanations so there are zero dead links or fake features.

## OD-003: Enrollment Capacity & Join Policy
- **Status:** Needs founder decision (before Slice 2/3)
- **Context:** Fixtures show `seatsFilled / seatsTotal` and `open / limited / full` status labels.
- **Decision:** Display seat counts purely as demo fixtures with enrollment actions disabled. Confirm whether public fork + PR contributors count against roster capacity before implementing enrollment mutations.

## OD-004: Default Explorer Layout
- **Status:** Provisional
- **Context:** Monochrome intelligence dashboard calls for high information clarity and dense but legible lists.
- **Decision:** Default to the Table view on desktop/tablet (`md+`) with an optional Grid toggle; automatically render stacked cards on mobile (`< md`) to avoid horizontal page overflow.
