# Spec 12 — Accessibility and Tests (Cross-Cutting)

Merge gates that apply to every feature branch. Not a feature screen.

---

## Accessibility bar

Required for every UI feature before merge (D30):

| Area | Requirement |
| --- | --- |
| Labels and roles | Every interactive control has an accessible role (`button`, `tab`, `switch`, `header`, etc.) and a translated `accessibilityLabel` when its visible text is not self-describing (especially icon-only buttons: back, add, archive, mark paid). Fields have visible labels linked to inputs and error messages referenced. |
| State | Toggles/switches expose `accessibilityState` (`checked`, `disabled`, `selected`); selected tab/segment exposes selected state; errors announced via `accessibilityLiveRegion` / `role="alert"`. |
| Touch targets | ≥ 44 × 44 pt interactive area, including icon buttons and tab bar items. |
| Text scaling | Layout survives OS font scale 200% plus app `fontScale: large` without clipped labels, overlapping controls, or hidden actions; no fixed heights on text containers; scroll where content grows. |
| Contrast | Text and essential UI pass WCAG AA: 4.5:1 normal text, 3:1 large text and UI components, in light and dark themes using semantic tokens — no hardcoded colors in components. Functional borders (inputs, `border-strong`, focus ring) are ≥ 3:1; decorative hairlines (`border`, separators) are exempt. Enforced by Jest against `src/global.css` / `src/theme/native-colors.ts`. |
| Not colour-only | Status (income/expense, negative balance, budget status, overdue, archived, strength, validation) always carries text/sign/icon/shape in addition to colour. |
| Direction | Full RTL (`fa`) and LTR (`en`) layouts; focus/reading order follows visual order; icons/arrows mirrored where directional. |
| Charts | Each chart has an `accessibilityLabel` summary; a textual alternative (list/summary numbers) is visible or reachable. |
| Motion | Respect OS reduce-motion; no essential information conveyed only via animation; no auto-playing looping animation on financial data. |
| Screen reader pass | One manual VoiceOver (iOS) or TalkBack (Android) pass per feature: traverse all controls, confirm labels/roles/order and error announcements; record the pass in the PR verification checklist. |

Formal WCAG audit is deferred. Per-feature acceptance criteria include an
accessibility AC and the PR checklist includes the screen-reader pass.

Helpers: use the shared primitives in `src/components/ui/` and RNTL queries by
role/label in tests; centralized formatters prevent digit/direction mistakes.
See [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md) §8,
[`clean-code/07-ACCESSIBILITY.md`](../clean-code/07-ACCESSIBILITY.md),
[`RTL.md`](../RTL.md) and
[`06-STYLING-RTL-I18N.md`](../clean-code/06-STYLING-RTL-I18N.md).

---

## Testing bar

Stack: Jest 30 + `jest-expo` + `@testing-library/react-native` v14 (unit and
component), Maestro (native E2E). Details in [`TESTING.md`](../TESTING.md).

### Per-branch gates

- Every acceptance criterion in the branch's spec has a named test (unit,
  component, manual, or Maestro) citing its AC id, e.g.
  `it('AC-4: transfer does not change expense total', …)`.
- `pnpm test` green; `pnpm typecheck` and `pnpm lint` clean; no `.only`; no
  unexplained `.skip`.
- Logic coverage ≥ 80% for `src/lib/**` and feature `hooks/` + `api/` (see
  `TESTING.md`); components covered by behaviour, not line count.
- Fixtures typed against `types.ts`; repository mocked instead of network;
  fake timers restored in `afterEach`.
- No snapshots of whole screens; no assertions on raw styles/classes; no tests
  that cannot fail.
- Chart tests assert our series/data model and passed props, not SVG internals.
- Repository contract tests exercise each mutation and error path with
  fixtures.

### Test layers

| Layer | Tool | Test |
| --- | --- | --- |
| Pure logic (validators, money parser, calendar, selectors, serializers, materialization) | Jest | mandatory, AC-named |
| Hooks with branching (load/error/mutations, app-lock timer) | Jest + RNTL `renderHook`/fake timers | mandatory for branches |
| Components with conditional states (forms, lists, sheets, gates) | RNTL | key behaviours + a11y roles |
| Mock/local repository contract | Jest | every method, error modes, atomicity |
| Native journeys | Maestro on a development build | 3 flows |

### Mock/fixture rules

- Fixtures live in `src/lib/finance/mock/fixtures.ts` (plus per-feature
  fixtures where needed), typed, deterministic, realistic Persian data.
- Cover populated, empty, large values, long Persian text, negative balance,
  RTL strings, archived entities.
- Dev-only error injection via `EXPO_PUBLIC_MOCK_ERROR=1` (never secrets, never
  in production behavior).
- No random data unless seeded.

### Maestro flows (authored after `feature/transactions` lands)

| Flow | Proves | Notes |
| --- | --- | --- |
| `.maestro/add-expense.yaml` | Add an expense and verify dashboard totals update | clearState or seeded onboarding via known flow steps |
| `.maestro/switch-language.yaml` | Language switch updates labels/digits and mirrors layout direction live | covers both fa/en directions without a restart prompt |
| `.maestro/post-salary.yaml` | Create monthly job (or use fixture state), post materialized salary, see income update | depends on job feature merged |

- Run on a **development build** (not Expo Go), `appId: app.hesabak`.
- Flows use visible translated text / accessibility labels, not internal ids.
- Screenshots on failure to `.maestro/screenshots/` (never committed).
- Onboarding flow may be added once onboarding is merged; the three above are
  the v1 minimum.

### Manual device matrix (Phase 4)

- Android device (primary hardware), iOS simulator/device, web build compiles.
  **Phase 0 exception:** verification hardware is an Android phone (TalkBack);
  iOS is verified by construction until an iOS device/simulator is available.
- Light/dark, RTL/LTR, 320 pt width, 200% font scale.
- Screen-reader pass per feature (one platform minimum, note which — TalkBack on
  Android for Phase 0).
- App lock: enable, background <60 s, background >60 s, kill and relaunch,
  cancelled prompt.
- Export: share sheet opens, temp file cleanup checked.

---

## Acceptance criteria

- **AC-1** *(manual/checklist)* — Each feature PR records an accessibility
  pass: labels/roles, touch targets, 200% scale, contrast, non-colour statuses,
  RTL/LTR, and one screen-reader traversal.
- **AC-2** *(unit/process)* — Every AC in the feature's spec maps to a named
  test or manual step in the PR description; no unmapped AC.
- **AC-3** *(CI/command)* — `pnpm typecheck`, `pnpm lint`, `pnpm test`,
  `pnpm exec expo-doctor`, and `pnpm audit --prod` are clean before merge.
- **AC-4** *(unit)* — Coverage on logic modules ≥ 80%; no `.only`; skipped
  tests only with a linked issue.
- **AC-5** *(e2e)* — The three Maestro flows exist under `.maestro/` and pass
  on a development build.
- **AC-6** *(manual)* — Device matrix pass completed and recorded in the PR.

---

## Tasks per branch

- [ ] Add/extend fixtures for new entities and edge states.
- [ ] Unit tests for new pure logic (AC-named).
- [ ] Component tests for conditional states and a11y roles.
- [ ] Translate all new strings in both `en.ts` and `fa.ts`.
- [ ] Screen-reader pass and 200% / 320 pt / RTL / dark check.
- [ ] Update feature `README.md` with final field list.
- [ ] Run full verification sequence; record results in PR.

## References

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md), [`TESTING.md`](../TESTING.md),
  [`DEVELOPMENT_PIPELINE.md`](../DEVELOPMENT_PIPELINE.md),
  [`clean-code/07-ACCESSIBILITY.md`](../clean-code/07-ACCESSIBILITY.md),
  [`clean-code/08-REVIEW-CHECKLIST.md`](../clean-code/08-REVIEW-CHECKLIST.md),
  [`security/`](../security/).
