# Testing and debugging guide

Read when you add or change logic (services, stores, hooks, query functions), write or change tests, set up a new project, or debug a bug in a web app.
In an existing codebase keep its test runner and test locations (Jest, Karma, …); do not add a second runner.

Tools: **Vitest** for unit tests, **Playwright** for e2e tests, **chrome-devtools MCP** for debugging.

## Unit tests — Vitest

- Unit tests cover logic: services, stores, query/mutation functions, Angular services, pure helpers. Markup and user flows are covered by Playwright, not by unit tests.
- The test file sits next to the code: `contactService.ts` + `contactService.test.ts`. Angular: the `*.spec.ts` the CLI generates.
- When you add or change logic, add or update its test. A bug fix in testable logic starts with a failing test that reproduces the bug.
- Mock only the boundary (HTTP call, Astro Action, database), not the module's own helpers.
- Run with `vitest run`, never in watch mode (it does not exit).

## E2E tests — Playwright

- Tests in `e2e/` at the project root (monorepo: in each app), one file per user flow: `e2e/contacts.spec.ts`.
- Cover the main flows of a feature: the happy path and the most important error. Edge cases belong in unit tests.
- Locate elements like a user does: `getByRole('button', { name: 'Speichern' })`, `getByLabel('E-Mail')`, `getByText`. This also checks the accessible names. `getByTestId` only where an element has no accessible name; never CSS or XPath selectors.
- Web-first assertions (`await expect(locator).toBeVisible()`), never `waitForTimeout`.
- Every test creates its own data and does not depend on the order of other tests.

## Debugging — chrome-devtools MCP

- For bugs that show in the browser (wrong UI, wrong data, failing requests, console errors, layout, slow pages): reproduce the bug in the running app with the chrome-devtools MCP before changing code — console messages, network requests (status, payload, response), snapshot/screenshot, performance trace or Lighthouse. Load the `chrome-devtools` skill if it is available.
- Find the cause from that evidence instead of guessing; then verify the fix the same way in the browser.
- No leftover `console.log` / debug code.

## New projects

- Add Vitest and Playwright (`npm init playwright@latest`), also in Angular and NestJS projects (Vitest instead of a Jest/Karma default).
- Scripts in `package.json`: `test` → `vitest run`, `test:e2e` → `playwright test`.

## Before you finish

- [ ] New or changed logic has a Vitest test next to it; bug fixes have a test that reproduced the bug.
- [ ] Playwright tests use role/label locators and web-first assertions, no timeouts, no CSS selectors.
- [ ] Browser bugs were reproduced and the fix verified with the chrome-devtools MCP; no debug code left.
- [ ] Tests were run (`vitest run`, `playwright test`) and pass.
