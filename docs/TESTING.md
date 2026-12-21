# Testing

Two layers, no more: **unit/component** tests with Jest, **E2E** journeys with Maestro.

The stack is fixed by the platform, not by preference:

- Expo SDK 58 requires **Jest 30** with the `jest-expo` preset.
- `react-test-renderer` does not support React 19 and is **forbidden**. Use `@testing-library/react-native` **v14+**.
- Maestro is Expo's supported E2E tool for native builds. Playwright only reaches the web build, so it is optional and secondary.

---

## Setup (applied in step 0)

Installed and configured: `jest-expo@58.0.17`, `jest@30.5.2`, `@types/jest@30.0.0`,
`@testing-library/react-native@14.1.1`, `babel-preset-expo@58.0.31` (direct devDependency
— required under pnpm's strict layout), `expo-doctor`.

Also applied: `types: ["jest"]` in `tsconfig.json`, `@parcel/watcher` approved via
`allowBuilds` in `pnpm-workspace.yaml`, coverage/test paths in `.gitignore`.

Commands are `pnpm add -D` (pnpm 11 rejects `--dev`) and `pnpm expo install <pkg>` for
SDK-managed modules.

Reference configuration (also in `package.json`):

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:ci": "jest --ci --coverage",
    "typecheck": "tsc --noEmit"
  },
  "jest": {
    "preset": "jest-expo",
    "transformIgnorePatterns": [
      "node_modules/(?!(.pnpm|(jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|standard-navigation))"
    ],
    "collectCoverageFrom": [
      "src/features/**/*.{ts,tsx}",
      "src/lib/**/*.{ts,tsx}",
      "!**/__tests__/**",
      "!**/mock/**",
      "!**/*.d.ts"
    ]
  }
}
```

`tsconfig.json` must include the Jest types:

```json
{ "compilerOptions": { "types": ["jest"] } }
```

`.gitignore` additions: `coverage/`, `test-results/`, `.maestro/screenshots/`.

---

## What to test

| Layer | Test? | Why |
| --- | --- | --- |
| Pure functions (`src/lib/auth/validation.ts`) | ✅ always | cheap, catches real bugs |
| Formatters (currency, dates, numbers) | ✅ always | locale and RTL breakage lives here |
| Hooks with branching (`status`, retries, cache) | ✅ yes | state machines hide bugs |
| Mock repository contract | ✅ yes | it is the reference implementation |
| Components with conditional render / a11y roles | ✅ yes | regression surface |
| Components that only apply styles | ❌ no | asserts the framework |
| Snapshots of whole screens | ❌ no | brittle, no signal; use E2E |
| Third-party internals | ❌ no | not our code |

Coverage target: **80% of `src/lib` and feature `hooks/` + `api/`**. Do not chase a
number in `components/` — cover behaviour, not lines.

---

## File layout and naming

```
src/features/wallet/
  hooks/use-wallet-summary.ts
  __tests__/
    use-wallet-summary-test.tsx
src/lib/auth/
  validation.ts
  __tests__/validation-test.ts
```

- Colocate `__tests__/` next to the code it tests.
- File name: `<subject>-test.ts(x)`. `jest-expo` matches `-test.ts(x)` and `*.test.ts(x)`.
- Test name carries the acceptance criterion:

```ts
it('AC-2: rejects a password shorter than 8 characters', () => {
  expect(validatePassword('short')).toBe('Use at least 8 characters.');
});
```

If a test cannot cite an AC or a named bug, question whether it should exist.

---

## Component test example

```tsx
import { render, screen } from '@testing-library/react-native';

import { BalanceCard } from '../components/balance-card';

describe('<BalanceCard />', () => {
  it('AC-1: renders the formatted balance', () => {
    render(<BalanceCard balance={41915000} currency="IRR" />);
    expect(screen.getByText(/۴۱٫۹۱۵٫۰۰۰/)).toBeOnTheScreen();
  });

  it('AC-4: shows the empty state instead of a zero balance', () => {
    render(<BalanceCard balance={0} currency="IRR" isEmpty />);
    expect(screen.getByText('هنوز تراکنشی ثبت نشده')).toBeOnTheScreen();
  });
});
```

Rules:

- Query by role, label, or text — never by test id unless nothing else is stable.
- Never assert arbitrary style objects or class names. The documented exception
  is the RTL direction contract: assert `writingDirection`, logical `textAlign`
  (`start`/`center`/`end`), and `transform: [{ scaleX: -1 }]` for mirrored icons
  as behavioral regression checks. Never assert physical `textAlign`
  `left`/`right` for `AppText`. See [`RTL.md`](./RTL.md) for patterns.
- Wrap state changes in `act` only via the library's async helpers (`findBy*`, `waitFor`).
- A test that passes when the component is broken is deleted.

---

## Mocking

- **Mock the repository, not the network.** Tests import `mockWalletRepository` or a local fake that satisfies `WalletRepository`.
- For v1 finance, the AsyncStorage-backed `FinanceRepository` is the real data
  source and typed fixtures in `src/lib/finance/mock/` are used by tests and
  dev previews (see [`DATA_MODEL.md`](./DATA_MODEL.md)).
- Never mock `fetch` to test a screen. That couples the test to transport.
- Never mock the module under test.
- Timers: use `jest.useFakeTimers()` for latency and debounce tests, and restore in `afterEach`.

```ts
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});
```

---

## E2E with Maestro

Flows live in `.maestro/`:

```
.maestro/
  auth-sign-in.yaml
  auth-sign-up-validation.yaml
  wallet-add-transaction.yaml
```

```yaml
appId: app.hesabak
---
- launchApp:
    clearState: true
- tapOn: "demo@hesabak.app"
- inputText: "password123"
- tapOn: "ورود"
- assertVisible: "موجودی"
```

Rules:

- One flow per user journey, named after the journey.
- `clearState: true` for auth flows so tests do not depend on order.
- Assert on visible text the user sees, not on internal ids.
- Run against a development build, not Expo Go, when native modules are involved.
- Tag the flow with the AC it proves in a leading comment.

Run:

```bash
maestro test .maestro/
maestro test .maestro/auth-sign-in.yaml   # single flow
```

CI runs `test:ci` and the critical Maestro flows. Screenshots on failure go to
`.maestro/screenshots/` and are never committed.

---

## Finance v1 testing notes

- Domain types, calendar/period math, validators, selectors, salary
  materialization, and export serializers live in `src/lib/finance/` and carry
  the bulk of the unit tests (≥ 80% logic coverage). Call selectors with explicit
  `today` dates — no wall-clock dependency in tests.
- Fixtures are typed against `src/lib/finance/types.ts` and cover populated,
  empty, negative balance, large amounts, long Persian text, RTL strings, and
  archived entities.
- Charts: after installing `react-native-chart-kit@7`, add
  `react-native-chart-kit` (and `paths-js` if needed) to Jest
  `transformIgnorePatterns`. Test the series builders and the props our chart
  wrapper passes; never assert SVG output or third-party internals.
- Maestro v1 flows (authored after `feature/transactions` lands):
  `.maestro/add-expense.yaml`, `.maestro/switch-language.yaml`,
  `.maestro/post-salary.yaml`. Run on a development build with `appId:
  app.hesabak`; see [`specs/12-ACCESSIBILITY-AND-TESTS.md`](./specs/12-ACCESSIBILITY-AND-TESTS.md).

---

## Web (optional)

The app builds for web (`app.json` → `web.output: "server"`). If a web-specific bug
appears, add a Playwright smoke test under `e2e/web/`. Do not use Playwright to prove
native behaviour — it cannot.

---

## Gate for Phase 3

- [ ] Every unit/e2e AC has a named test
- [ ] `pnpm test` green, no `.only`, no unexplained `.skip`
- [ ] Logic coverage ≥ 80%
- [ ] Critical Maestro flow green
- [ ] No snapshot-only UI tests added
- [ ] Tests committed separately as `🤖 TEST: …`
