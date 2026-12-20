# Architecture

Feature-based, with Expo Router as the only exception.

Expo Router derives routes from the file tree, so `src/app/` cannot be organised by
feature without breaking navigation. The rule that resolves this:

> **Thin routes, fat features.** `src/app/` contains routing only. Every screen,
> component, hook, type, and fixture lives in `src/features/<feature>/`.

---

## Directory contract

```
src/
  app/                        # ROUTING ONLY — file = route
    _layout.tsx
    (auth)/login.tsx          → re-exports features/auth/screens/login-screen
    (tabs)/index.tsx          → re-exports features/<x>/screens/<x>-screen
  features/
    auth/                     # existing auth screens — unmounted in v1 (D08)
      README.md               # spec: scope, AC, field list
      types.ts                # domain model, single source of truth
      schemas/                # runtime validation at the boundary
      api/                    # repository interface + live implementation
      mock/                   # fixtures + mock repository
      hooks/                  # feature logic, no JSX
      components/             # feature-private UI
      screens/                # composition, one per route
      __tests__/              # unit + component tests
    onboarding/               # first-run flow (docs/specs/01)
    appearance/               # theme/font/language/currency display (02)
    accounts/                 # account screens (03) — data in src/lib/finance
    categories/               # category screens (03)
    transactions/             # tx screens/forms/date picker (04)
    jobs/                     # jobs, hour logs, projects (05)
    recurring/                # bills, subscriptions, debts (06)
    budgets/                  # budgets (07)
    dashboard/                # home screen (08)
    analysis/                 # charts (09)
    settings/                 # settings, app lock, export entry (10, 11)
    export/                   # export UI wrappers (11)
  components/                 # cross-feature UI (ui/, auth/, app-lock-gate)
  hooks/                      # cross-feature hooks
  lib/
    auth/                     # existing mock auth (dev stub, unmounted)
    i18n/                     # dictionaries, provider, formatters
    finance/                  # v1 domain shared by all finance features:
      types.ts                #   LedgerData & entities (docs/DATA_MODEL.md)
      schemas/                #   boundary validators (pure functions)
      calendar/               #   Jalali/Gregorian conversion + period math
      selectors/              #   balances, totals, budgets, due, series
      export/                 #   JSON + CSV serializers
      api/                    #   FinanceRepository interface
      data/                   #   AsyncStorage implementation + migrations
      mock/                   #   typed fixtures for tests/dev previews
      __tests__/
    id/                       # id generation helper (planned)
  constants/                  # theme, config, static values
```

Cross-feature domain types live in `src/lib/finance/` because feature folders
must not import each other (architecture rule below). Feature folders hold
screens, components, hooks, and their specs (`README.md` links
`docs/specs/NN-*.md` and records the final mock field list).

A route file looks like this and nothing more:

```tsx
// src/app/(tabs)/wallet.tsx
export { default } from '@/features/wallet/screens/wallet-screen';
```

If a route file grows past a re-export plus an optional `options` export, the logic
belongs in the feature.

---

## Import rules

| From | May import |
| --- | --- |
| `src/app/**` | `@/features/*/screens/*`, `@/lib/*`, `@/constants/*` |
| `src/features/<f>/**` | own feature, `@/lib/*`, `@/components/*`, `@/hooks/*`, `@/constants/*` |
| `src/components/**` | `@/lib/*`, `@/hooks/*`, `@/constants/*`, other `src/components/**` |
| `src/lib/**` | other `@/lib/*`, `@/constants/*` — **never** React Native UI |
| `src/features/<f>/types.ts` | nothing (pure types) |

**Forbidden:** `features/a` → `features/b`. If two features need the same thing, it
is not feature code — move it to `src/lib` or `src/components`.

Enforcement: review plus optional ESLint `no-restricted-imports`. Enable it when a
second feature exists.

---

## Layers inside a feature

```
types.ts        ← domain model. No imports. No React.
schemas/        ← parse unknown → domain, or reject
api/            ← interface. No implementation.
mock/           ← implements api/ with fixtures
hooks/          ← calls api/, owns async state
components/     ← props in, JSX out. No data fetching.
screens/        ← composes hooks + components, handles route params
```

Dependency direction is one-way: `screens → components → hooks → api → types`.
A component that fetches data is a bug; move the fetch into a hook.

---

## Naming

| Thing | Pattern | Example |
| --- | --- | --- |
| Feature folder | `kebab-case`, singular or domain noun | `features/wallet` |
| Screen file | `<name>-screen.tsx` | `wallet-screen.tsx` |
| Component file | `<name>.tsx` | `balance-card.tsx` |
| Hook file | `use-<name>.ts` | `use-wallet-balance.ts` |
| Repository | `<feature>-repository.ts` | `wallet-repository.ts` |
| Mock impl | `<feature>-repository.mock.ts` | `wallet-repository.mock.ts` |
| Test | `<subject>-test.ts(x)` | `use-wallet-balance-test.ts` |
| Type | `PascalCase`, no `I` prefix | `WalletTransaction` |

Existing files use lowercase kebab-case (`themed-text.tsx`, `auth-context.tsx`).
Keep that. Do not introduce `PascalCase.tsx`.

---

## Feature template

Copy this when starting a feature:

```
src/features/<feature>/
├── README.md
├── types.ts
├── schemas/
│   └── <entity>-schema.ts
├── api/
│   └── <feature>-repository.ts
├── mock/
│   ├── fixtures.ts
│   └── <feature>-repository.mock.ts
├── hooks/
│   └── use-<thing>.ts
├── components/
│   └── <thing>.tsx
├── screens/
│   └── <feature>-screen.tsx
└── __tests__/
    └── <subject>-test.tsx
```

Empty folders are not committed. Add each folder with its first real file.

---

## State

| Kind | Where |
| --- | --- |
| Server/mock data | feature hook, via repository |
| Screen-local UI state | the screen (`useState`) |
| Cross-screen session | `src/lib/auth/auth-context.tsx` pattern |
| Theme | `src/hooks/use-theme.ts` |
| Derived values | compute during render; memoise only if identity matters |

No global store until two features demonstrably need the same data. `React Compiler`
is enabled (`app.json` → `experiments.reactCompiler`), so avoid hand-written
memoisation unless a child's identity is load-bearing.

---

## Error and loading model

Every data read returns a discriminated result, not a thrown string:

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
```

The existing `AuthResult` in `src/lib/auth/auth-context.tsx` is the reference. Hooks
expose `{ status: 'idle' | 'loading' | 'ready' | 'error', data, error }` so the screen
can render all four states without guessing.

---

## Platform-specific files

Metro resolves `.ios.tsx`, `.android.tsx`, `.web.tsx`, `.native.tsx` automatically.
The repo already uses this (`animated-icon.web.tsx`, `card/index.web.tsx`).

Rules:

- Shared behaviour lives in the base file. Platform files override the minimum.
- Never duplicate a component into a `.web.tsx` just to change one style.
- Every platform variant must satisfy the same props type.

---

## Adding a dependency

1. For Expo SDK modules: `pnpm expo install <pkg>` — resolves the
   SDK-compatible version. Never `pnpm add` for an Expo-managed module.
   For a pure-JS npm package with no SDK entry (e.g.
   `react-native-chart-kit@7`): pin an exact version with
   `pnpm add <pkg>@<version>` after checking peers and vulnerabilities. See
   [`security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md`](./security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md).
2. If it has native code, Expo Go will not run it. A development build is required.
3. Read the SDK 58 docs for the package before use.
4. Add it in its own `📦 NEW:` commit.
5. Check it against [`security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md`](./security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md).
