# Testing Strategy & Development Verification

## Testing pyramid

### Unit tests
Test pure business rules:
- Enrollment state transitions.
- Project capacity and availability rules.
- Permission policy functions.
- Repository URL parsing and validation.
- Webhook signature verification and event normalization.

### Component tests
Test:
- Form validation and inline errors.
- Project card and filters.
- Enrollment action states.
- Member role labels.
- Loading, empty, error and disabled states.
- Keyboard navigation for menus/dialogs.

### Integration tests
Use a test database or isolated test schema:
- Create and publish a project.
- Submit enrollment request.
- Approve/reject as project admin.
- Deny approval as unrelated user.
- Prevent duplicate request and capacity overflow.
- Process the same webhook delivery twice without duplicate activity.

### End-to-end tests (Playwright)
1. Guest browses projects and opens a detail page.
2. User signs in and submits a join request.
3. Owner approves request.
4. Contributor sees approved membership.
5. Non-admin cannot manage project or members.
6. Private project is invisible to unauthorized user.
7. Dashboard shell and Infinity mark appear on all authenticated routes.
8. Mobile navigation can open, navigate and close.

## Required checks before each PR
- Formatter check.
- Linter.
- TypeScript typecheck.
- Unit/component tests.
- Integration tests for changed domain modules.
- Playwright tests for changed primary user flows.
- Production build.

The exact package scripts depend on the chosen repository setup. Antigravity must inspect `package.json` and use the existing package manager/commands; do not assume npm if the repository uses pnpm/yarn/bun.

## Manual visual QA
Review screenshots at:
- 1440 × 900 desktop.
- 1024 × 768 tablet/small laptop.
- 390 × 844 mobile.

Check:
- `∞` mark remains visible in the global shell.
- No horizontal page overflow.
- Sidebar/drawer behavior is clear.
- Contrast and focus states are visible.
- Text is not clipped or excessively dense.
- Empty/loading/error states are intentional.
- Buttons, menus, filters and forms actually work.

## GitHub integration test rules
- Use mocked GitHub API responses in deterministic tests.
- Use a dedicated test GitHub App/repository for manual staging tests.
- Never use personal production repositories or credentials in automated tests.
- Test invalid webhook signature, duplicate delivery, revoked installation and stale sync.
- Never claim GitHub integration is verified based only on a mocked test.

## Bug report format
- Summary
- Environment/browser/viewport
- Preconditions and account role
- Reproduction steps
- Expected result
- Actual result
- Screenshot/video/logs (remove secrets and personal data)
- Severity and regression coverage
