# Commit Convention

**Branch rule:** commits belong on a short-lived branch created from up-to-date
`dev`, never directly on `dev` or `main`. Open a PR targeting `dev` for every
change, including docs and follow-up fixes. See
[`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md).

Use these exact Git Commit Messages. Small footprint is critical.

## Allowed Commit Formats (Strict — Do Not Invent New Prefixes)

* `📦 NEW: IMPERATIVE_MESSAGE_GOES_HERE`
  Add a new file, feature, route, component, dependency, or database migration.
  *E.g.* `📦 NEW: Add Git ignore file`

* `👌 IMPROVE: IMPERATIVE_MESSAGE_GOES_HERE`
  Refactor code, enhance UI/RTL styling, update config, or optimize performance without changing core behavior.
  *E.g.* `👌 IMPROVE: Remote IP API Function`

* `🐛 FIX: IMPERATIVE_MESSAGE_GOES_HERE`
  Fix a bug, type error, broken test, or security/IDOR vulnerability.
  *E.g.* `🐛 FIX: Case conversion`

* `📖 DOC: IMPERATIVE_MESSAGE_GOES_HERE`
  Add or update documentation (`README.md`, `GEMINI.md`, `docs/*.md`, or inline JSDoc).
  *E.g.* `📖 DOC: API Interface Tutorial`

* `🚀 RELEASE: IMPERATIVE_MESSAGE_GOES_HERE`
  Tag or bump a production release version.
  *E.g.* `🚀 RELEASE: Version 2.0.0`

* `🤖 TEST: IMPERATIVE_MESSAGE_GOES_HERE`
  Add or update Jest unit/component tests, Maestro E2E flows, or test fixtures.
  *E.g.* `🤖 TEST: Mock User Login/Logout`

* `‼️ BREAKING: IMPERATIVE_MESSAGE_GOES_HERE`
  Introduce a breaking change to database schemas, auth flows, or environment variables. Include a short second-line note explaining required migration steps.
  *E.g.* `‼️ BREAKING: Change authentication protocol`

## Formatting & Small-Footprint Rules

1. **One concern per commit:** Never bundle database schemas, UI components, and tests into a single commit. Commit each logical layer separately (e.g., `📦 NEW: Add wallet domain types` → `📦 NEW: Add wallet mock repository` → `🤖 TEST: Add wallet hook unit tests`).
2. **Header limit:** Keep the entire commit header under **72 characters**, start the message after `:` with a capitalized imperative verb, and omit trailing periods.
3. **Edge-case mapping:**
   * Installing packages or config setup → `📦 NEW:` (initial) or `👌 IMPROVE:` (updates)
   * Persian (`fa-IR`) translations & RTL logical CSS fixes → `👌 IMPROVE:` or `🐛 FIX:`
   * Security headers, rate limiting, or auth guards → `📦 NEW:` or `🐛 FIX:`
4. **Clean staging:** Never stage `.env*`, `*.db`, `*.sqlite*`, `/coverage/`, `/test-results/`, `/playwright-report/`, or `/.maestro/screenshots/`.
5. **Pre-commit check:** Ensure `pnpm typecheck` and `pnpm lint` pass before committing.