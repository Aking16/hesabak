# 08 — Review Checklist

Use this for self-review before opening a PR, and for review before approving one.
A finding is either **blocking** (must fix) or **nit** (optional). Nothing in between.

---

## How to review

1. Read the feature `README.md` and the acceptance criteria first. Review against the
   spec, not against taste.
2. Read the diff top to bottom once without commenting.
3. Then comment, one line each: location, problem, fix.
4. Verify the claims: run the commands. Do not trust the PR description.
5. Approve only when every blocking item is resolved.

Reviewing a diff over ~400 lines is not review. Ask for a split.

---

## Blocking — correctness

- [ ] Every acceptance criterion has evidence (test name or manual step)
- [ ] Loading, empty, error, and offline states implemented
- [ ] Error paths return `Result`, not thrown strings
- [ ] No state derived from props via `useEffect`
- [ ] Async work is cancelled on unmount
- [ ] Mutations disable their control while pending
- [ ] Money is integer-based, validated, and formatted at the edge
- [ ] Dates and numbers use `Intl`, not hand-rolled formatting

---

## Blocking — types

- [ ] `pnpm typecheck` clean
- [ ] No `any`, no unchecked `as`, no `!` on external values
- [ ] No `@ts-ignore`
- [ ] Domain types separate from transport types
- [ ] Async state is a discriminated union
- [ ] `types.ts` free of imports and runtime code

---

## Blocking — security

- [ ] No secret, key, or token in the diff
- [ ] Every `EXPO_PUBLIC_*` value is safe to publish
- [ ] Tokens in SecureStore, never AsyncStorage, never a URL
- [ ] No password, OTP, or card data logged or persisted
- [ ] Inputs trimmed, length-limited, validated at the boundary
- [ ] Route params treated as `string | string[] | undefined`
- [ ] Deep-link redirects allowlisted
- [ ] Responses validated with a schema
- [ ] No `eval`, no dynamic `require`, no remote code
- [ ] Permissions in `app.json` match what the feature actually uses
- [ ] No `console.log` of user data
- [ ] `pnpm audit --prod` has no unresolved high/critical

Details: [`../security/`](../security/).

---

## Blocking — structure

- [ ] Feature code lives in `src/features/<feature>/`
- [ ] Route files are thin re-exports
- [ ] No import from another feature
- [ ] No data access inside a presentational component
- [ ] Repository interface exists; screens import the provider only
- [ ] No mock fixture imported directly by a screen
- [ ] Shared code moved to `src/lib` or `src/components`, not duplicated

---

## Blocking — RTL and i18n

- [ ] Logical utilities only (`ms`/`me`/`ps`/`pe`/`start`/`end`/`text-start`)
- [ ] No `row-reverse` or physical `left`/`right` alignment
- [ ] `AppText` keeps logical `start`/`center`/`end` and locale `writingDirection`
- [ ] No hardcoded colours; dark mode works
- [ ] Persian text has no letter-spacing
- [ ] Strings centralised, no inline Persian in components
- [ ] Layout checked live in RTL and LTR (`fa` ↔ `en`)
- [ ] Directional icons pass `mirrorInRtl`; logos and non-directional icons do not
- [ ] Native `@expo/ui` controls pass `layoutDirection` from `isRtl`
- [ ] RTL tests assert logical alignment/`mirrorInRtl`, not `I18nManager.isRTL`
- [ ] Read [`../RTL.md`](../RTL.md) for the full manual checklist

---

## Blocking — accessibility

- [ ] Every interactive element has a role and a label
- [ ] Icon-only buttons labelled
- [ ] Touch targets ≥ 44 pt
- [ ] Layout survives 200% font scale
- [ ] Meaning never conveyed by colour alone
- [ ] Screen-reader pass done on device

---

## Blocking — tests

- [ ] Unit tests for logic, hooks, and repository contracts
- [ ] Maestro flow for the user journey
- [ ] `pnpm test` green, no `.only`, no unexplained `.skip`
- [ ] Test names cite their acceptance criterion
- [ ] No snapshot-only UI test added
- [ ] No test that cannot fail

---

## Blocking — git hygiene

- [ ] Branch named `feature|fix|test|docs|chore/<slug>`, created from `dev`
- [ ] Commits are single-concern and follow [`../COMMIT_CONVENTION.md`](../COMMIT_CONVENTION.md)
- [ ] Headers under 72 characters
- [ ] No `.env`, `*.db`, `coverage/`, `test-results/`, `.maestro/screenshots/`, `/ios`, `/android`
- [ ] No commented-out code, no debug scaffolding, no stray files
- [ ] PR targets `dev`, not `main`
- [ ] `main` untouched

---

## Nits (non-blocking)

- naming could be more specific
- a comment explains what instead of why
- a component could be split
- duplicated string that should be a constant
- import order
- a `useMemo` the compiler makes unnecessary

Nits are stated once. If the author declines, the reviewer moves on. Style is settled
by ESLint, not by debate.

---

## Comment format

```
src/features/wallet/hooks/use-wallet-summary.ts:24
problem: no cancellation guard — sets state after unmount on fast navigation
fix: add a `cancelled` flag and return a cleanup, as in use-wallet-balance.ts:31
```

One line per issue. Location, problem, fix. No essays, no praise padding.

---

## Definition of Done (repeat, because it is the gate)

- [ ] Spec with numbered AC
- [ ] Feature folder, thin routes
- [ ] Typed mock behind a repository
- [ ] All four UI states
- [ ] Unit + E2E evidence
- [ ] Typecheck, lint, tests, doctor, audit clean
- [ ] Security and clean-code checklists complete
- [ ] Merged to `dev` only
