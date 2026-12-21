# Development Pipeline

The single source of truth for how work moves through this repo. Every agent and
human follows the same four phases and stops at the same gates.

**Project:** `hesabak` — Expo SDK 58 / React Native 0.88 / React 19.3 / NativeWind 5 / `@expo/ui` / own primitives.
**Package manager:** `pnpm`. Never `npm install`, never `yarn`.
**Architecture:** feature-based (see [`ARCHITECTURE.md`](./ARCHITECTURE.md)).
**Mock data:** typed fixtures behind a repository interface (see [`MOCK_DATA.md`](./MOCK_DATA.md)).

---

## Pipeline at a glance

```
        ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
        │ 1 PLANNING   │──▶│ 2 CODING     │──▶│ 3 TESTING    │──▶│ 4 VALIDATION │
        │ spec + AC    │   │ feature/…    │   │ unit + E2E   │   │ gates + PR   │
        └──────────────┘   └──────────────┘   └──────────────┘   └──────┬───────┘
               ▲                                                         │
               └──────────────── feedback / reopen ◀────────────────────┘
                                                                         │
                                                                   merge → dev
```

No phase may be skipped. A phase is "done" only when its **exit gate** passes.
Gates are pass/fail, not "mostly".

---

## Phase 1 — Planning

**Goal:** turn a request into a testable spec before any code exists.

**Owner:** planning agent (not yet created) with `design-ux-researcher` for flows
and `engineering-rapid-prototyper` for feasibility spikes.

**Inputs:** user request, existing feature docs, Expo/Context7 docs for any new library.

**Outputs** — product specs live in [`specs/`](./specs/) (one file per feature,
see [`ROADMAP.md`](./ROADMAP.md)); each `src/features/<feature>/README.md` links
its spec and records the final mock field list:

| Section | Required content |
| --- | --- |
| Scope | What is in, what is explicitly out |
| User stories | `As a <role> I want <action> so that <value>` |
| Acceptance criteria | Numbered `AC-1`, `AC-2`… each independently testable |
| Data model | Field list that the mock fixtures will expose |
| Mock fields | Every field the UI consumes, marked `required` / `nice-to-have` |
| Edge cases | Empty, loading, error, offline, long text, RTL, small screen |
| Security notes | Which `docs/security/*` files apply and why |
| Tasks | Ordered checklist, one commit per item |
| Branch | `feature/<slug>` |

**Rules**

1. Read the current Expo docs for the SDK in `package.json` before proposing any API. Training data is stale by default.
2. Never invent a backend contract. The mock defines the contract; the backend adapts to it.
3. Every acceptance criterion must name how it will be verified: `unit`, `e2e`, or `manual`.
4. If a requirement is ambiguous, ask. Do not encode a guess into the spec.

**Exit gate**

- [ ] Every AC is testable and numbered
- [ ] Mock field list complete, no "TBD" fields
- [ ] Edge cases listed
- [ ] Security docs selected
- [ ] Branch name chosen
- [ ] No open questions

---

## Phase 2 — Coding

**Goal:** a working feature in mock mode, on its own branch.

**Owner:** `design-ui-designer` for visual spec, `engineering-mobile-app-builder`
for implementation.

**Branch:** created from `dev`, never from `main`.

```bash
git switch dev && git pull
git switch -c feature/<slug>
```

**Order of work** (do not reorder — each step depends on the previous):

1. `src/features/<feature>/types.ts` — domain model, no imports from UI.
2. `src/features/<feature>/schemas/` — runtime validation at the boundary.
3. `src/features/<feature>/mock/fixtures.ts` — typed against `types.ts`.
4. `src/features/<feature>/api/<feature>-repository.ts` — interface only.
5. `src/features/<feature>/mock/<feature>-repository.mock.ts` — implements the interface with latency and error modes.
6. `src/features/<feature>/hooks/` — logic, no JSX.
7. `src/features/<feature>/components/` — presentational, receives data via props.
8. `src/features/<feature>/screens/` — composition.
9. `src/app/**` — thin route files that re-export the screen.

**Rules**

- One concern per commit, per [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md). Types, mock, UI, and tests are separate commits.
- No `any`. No non-null `!` on values that cross a boundary. See [`clean-code/02-TYPES-AND-CONTRACTS.md`](./clean-code/02-TYPES-AND-CONTRACTS.md).
- No cross-feature imports. Shared code moves to `src/lib` or `src/components`.
- No secrets, keys, or `.env` values in the diff. See [`security/01-SECRETS-AND-CONFIG.md`](./security/01-SECRETS-AND-CONFIG.md).
- Feature must run in mock mode on iOS, Android, and web before moving on.
- Never push to `main`. Never push a feature branch to `main`. Never commit or
  push directly to `dev`; every change goes through its own branch and a PR into
  `dev`. See [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md).

**Exit gate**

- [ ] Feature renders on iOS, Android, web
- [ ] Loading, empty, error states implemented (not just the happy path)
- [ ] RTL checked live via locale (`fa` ↔ `en`) and `DirectionRoot` — read
  [`RTL.md`](./RTL.md) and [`clean-code/06-STYLING-RTL-I18N.md`](./clean-code/06-STYLING-RTL-I18N.md);
  verify text, directional icons, native controls, sheets, and charts
- [ ] No `any`, no unused exports, no `console.log` left behind
- [ ] `pnpm lint` passes
- [ ] Commits follow the convention and are scoped

---

## Phase 3 — Testing (E2E and Unit)

**Goal:** prove the acceptance criteria, not "add some tests".

**Owner:** `engineering-mobile-app-builder` (unit) + QA/E2E agent (not yet created).

**Unit / component tests** — Jest 30 + `jest-expo` + `@testing-library/react-native` v14+.

Test these:

- pure logic: validation, formatters, reducers, mappers
- hooks with branching behaviour
- repository/mock contracts
- components with conditional rendering or a11y roles

Do **not** test: styling values, third-party internals, snapshot-only trees.

**E2E tests** — Maestro flows in `.maestro/`, one flow per user journey.

Cover at minimum: sign in, sign up validation, primary feature path, error path.

**Rules**

- Test file colocated: `src/features/<feature>/__tests__/<unit>-test.tsx`.
- Test name references its AC: `it('AC-3: shows error when balance is empty', …)`.
- Mock the repository, not the network. Fixtures come from `mock/fixtures.ts`.
- Tests commit separately: `🤖 TEST: …`.
- A test that cannot fail is deleted.

**Exit gate**

- [ ] Every `e2e`/`unit` AC has a named test
- [ ] `pnpm test` green
- [ ] Maestro critical flow green
- [ ] No `.only`, no skipped tests without a linked issue
- [ ] Coverage of logic modules ≥ 80%

Details: [`TESTING.md`](./TESTING.md).

---

## Phase 4 — Validation and Verification

**Goal:** independent proof the feature is correct, safe, and clean.

**Owner:** validation agent (not yet created). The author of the code must not be
the only reviewer.

**Verification sequence** — run in order, stop at first failure:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm exec expo-doctor   # dependency + config health
pnpm audit --prod       # supply chain
git diff dev...HEAD     # self-review the whole diff
```

**Then, by hand:**

1. **AC trace** — walk the spec. Each AC maps to a test name or a manual step. Any AC without evidence reopens Phase 2.
2. **Mock → live audit** — list every mock field the UI reads. Anything not required by the UI is a candidate for deletion before the backend contract is fixed. See [`MOCK_DATA.md`](./MOCK_DATA.md).
3. **Security checklist** — tick each applicable `docs/security/*` file.
4. **Clean-code checklist** — [`clean-code/08-REVIEW-CHECKLIST.md`](./clean-code/08-REVIEW-CHECKLIST.md).
5. **Device pass** — iOS simulator, Android emulator, web. Check safe areas, keyboard overlap, long text, RTL, dark mode, and a 320 pt wide screen.
6. **Diff hygiene** — no debug code, no commented-out blocks, no stray files, no `.env`, no build artifacts.

**Exit gate**

- [ ] `typecheck`, `lint`, `test`, `expo-doctor`, `audit` all clean
- [ ] Every AC has evidence
- [ ] Security checklist complete
- [ ] Clean-code checklist complete
- [ ] Device pass complete
- [ ] PR targets `dev`, description links the spec and the AC list

Merge into `dev` only after the gate. `dev` → `main` requires explicit programmer
approval and a `🚀 RELEASE:` tag.

---

## Definition of Done (all phases)

- [ ] Spec exists with numbered AC
- [ ] Feature lives in `src/features/<feature>/`, routes are thin
- [ ] Mock data is typed and isolated behind a repository
- [ ] Loading / empty / error / offline handled
- [ ] Unit tests for logic, E2E for the journey
- [ ] Typecheck, lint, tests, doctor, audit clean
- [ ] Security and clean-code checklists ticked
- [ ] Commits follow the convention, one concern each
- [ ] Merged to `dev`, never directly to `main`
- [ ] Feature `README.md` updated with the final field list

---

## Agent handoff map

| Phase | Agent | May edit code? | Output |
| --- | --- | --- | --- |
| 1 Planning | planning agent *(missing)*, `design-ux-researcher`, `engineering-rapid-prototyper` | No (spike branch only) | spec, AC, mock field list |
| 2 Coding | `design-ui-designer`, `engineering-mobile-app-builder` | Yes, on feature branch | types, mock, repository, UI |
| 3 Testing | `engineering-mobile-app-builder`, QA agent *(missing)* | Yes, tests only | Jest tests, Maestro flows |
| 4 Validation | validation agent *(missing)* | No | gate report, PR |
| — | `marketing-app-store-optimizer` | No | store listing, screenshots |

Two roles have no agent file yet. Until they exist, the human acts as planner and
validator — the gates still apply.

---

## Tooling status (honest snapshot)

| Item | Status |
| --- | --- |
| Product docs (`PROJECT_OVERVIEW`, `DECISIONS`, `DATA_MODEL`, `LOCALIZATION`, `specs/*`, `ROADMAP`) | ✅ written; finance features not started |
| `pnpm lint` | ✅ works (`expo lint`) |
| `pnpm typecheck` | ✅ works (`tsc --noEmit`) |
| `pnpm test` | ✅ works (Jest 30 + `jest-expo` + RNTL 14, 26 passing) |
| `pnpm exec expo-doctor` | ✅ works (20/20) |
| `pnpm test:e2e` | ⚠ no Maestro config |
| `.maestro/` flows | ⚠ none |
| `dev` branch | ✅ created (unborn — initial commit still pending) |
| `main` branch | ⚠ zero commits |
| CI | ⚠ none |
| Chart skill / `react-native-chart-kit` | ⚠ not installed yet (step 9; see `ROADMAP.md`) |

Notes from step 0:

- pnpm 11 rejects `--dev`; install dev deps with `pnpm add -D`.
- `babel-preset-expo` must be a direct devDependency or Jest cannot resolve it under pnpm's strict layout.
- `@parcel/watcher` build script approved via `allowBuilds` in `pnpm-workspace.yaml`.

The tooling task that closes these gaps is tracked separately. Until then, any doc
command marked ⚠ must be replaced by its manual equivalent.

---

## Doc index

| Doc | Read it when |
| --- | --- |
| [`README.md`](./README.md) | you need the index of all docs |
| [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) | you need goals, scope, and principles |
| [`DECISIONS.md`](./DECISIONS.md) | you need to know why something is the way it is |
| [`DATA_MODEL.md`](./DATA_MODEL.md) | defining types, aggregates, storage |
| [`LOCALIZATION.md`](./LOCALIZATION.md) | touching language, calendar, currency, digits, RTL |
| [`RTL.md`](./RTL.md) | building or reviewing any UI feature; RTL contract, tests, manual checklist |
| [`GLOSSARY.md`](./GLOSSARY.md) | a domain term is unclear |
| [`ROADMAP.md`](./ROADMAP.md) | picking the next branch or prerequisites |
| [`specs/`](./specs/) | building or reviewing a feature (AC lists live here) |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | starting any feature |
| [`MOCK_DATA.md`](./MOCK_DATA.md) | defining or swapping mock data |
| [`TESTING.md`](./TESTING.md) | writing tests |
| [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) | branching, committing, merging |
| [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md) | writing a commit message |
| [`security/`](./security/) | handling auth, tokens, input, network, deps |
| [`clean-code/`](./clean-code/) | writing or reviewing code |
