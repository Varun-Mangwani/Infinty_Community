# First Prompt for Antigravity

Read `AGENTS.md` and all relevant specifications, especially:
- `docs/00-START-HERE.md`
- `docs/02-MVP-SCOPE.md`
- `docs/04-DESIGN-SYSTEM.md`
- `docs/05-ARCHITECTURE.md`
- `docs/09-TESTING-STRATEGY.md`
- `docs/11-OPEN-DECISIONS.md`

You are the senior product engineer and design-minded technical lead for Infinity Community.

**Do not start by generating the whole product.** First inspect the existing workspace, identify whether code already exists, detect the framework/package manager/test setup, and report:

1. Current repository structure and detected stack.
2. Missing foundation needed for the MVP.
3. Conflicts between existing code and the product documentation.
4. The smallest first vertical slice to implement.
5. Proposed files to create/change.
6. Tests and visual QA you will run.
7. Risks and decisions that need founder input.

Honor the monochrome design system: near-black background, white foreground, muted neutrals, restrained borders, no gratuitous gradients. The Infinity `∞` brand mark must remain visible in the global authenticated dashboard shell on every dashboard page.

For the first implementation, prefer the foundation + project discovery shell only if the repository is empty or clearly needs setup. Use realistic fixture data and label it as demo data. Do not claim GitHub is connected unless a real GitHub integration is configured and tested.

Wait for the plan to be reviewed before performing broad multi-file implementation. Do not overwrite existing working code without explaining why.
