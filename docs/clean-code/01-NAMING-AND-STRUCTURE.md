# 01 — Naming and Structure

**Rule:** a name should tell the next reader what the thing is, not how it was made.
Structure should make the right place obvious.

---

## Names

| Kind | Convention | Example |
| --- | --- | --- |
| Files (repo-wide) | `kebab-case` | `balance-card.tsx`, `use-wallet-summary.ts` |
| Components | `PascalCase` | `BalanceCard` |
| Hooks | `use` + `camelCase` | `useWalletSummary` |
| Types / interfaces | `PascalCase`, no `I` prefix | `WalletTransaction` |
| Functions | `camelCase`, verb first | `formatCurrency`, `parseAmount` |
| Booleans | `is` / `has` / `can` / `should` | `isLoading`, `hasError` |
| Constants | `SCREAMING_SNAKE_CASE` | `PASSWORD_MIN_LENGTH` |
| Event props | `on` + event | `onPress`, `onAmountChange` |
| Handler functions | `handle` + event | `handleSubmit` |

Banned names: `data`, `item`, `temp`, `obj`, `val`, `info`, `stuff`, `manager`,
`helper`, `utils` as a file name for unrelated functions, `common/`, `misc/`.

`data` is acceptable only as a local variable immediately destructured or returned.

---

## Files

- One primary export per file. A file that exports five components is five files.
- File name matches the primary export: `balance-card.tsx` → `BalanceCard`.
- Tests are `<subject>-test.tsx`, colocated in `__tests__/`.
- No `index.tsx` barrels, except the existing `components/ui/<component>/index.tsx`
  pattern used by the UI kit. Feature code imports the concrete file.
- No file over ~200 lines. Over that, split by responsibility, not by line count.

---

## Functions

- One job. If the name needs "and", split it.
- Under ~30 lines. Under 4 parameters — beyond that, take an object.
- No boolean flags that change behaviour:

```ts
// ❌ two functions wearing one name
render(item, true);

// ✅
renderCompact(item);
renderDetailed(item);
```

- Early returns over nesting. Maximum two levels of `if` inside a function.
- No side effects in a function whose name is a noun or a query.

---

## Comments

- Comment **why**, never **what**. The code says what.
- A comment that repeats the code is deleted.
- Every non-obvious decision gets one line: the constraint, the bug it avoids, the
  platform quirk.
- No commented-out code. Git remembers it.
- No `TODO` without a reason and an owner: `// TODO(ali): remove after backend v2`.

```ts
// ❌
// increment counter
counter += 1;

// ✅
// Android fires onLayout twice on first mount; guard keeps the animation from restarting.
if (hasMeasured.current) return;
```

---

## Structure

Follow [`ARCHITECTURE.md`](../ARCHITECTURE.md). Within a feature:

- `types.ts` has no imports.
- `api/` has interfaces only.
- `mock/` implements `api/`.
- `hooks/` owns async state.
- `components/` is presentational.
- `screens/` composes.

If you cannot decide where a file goes, it is usually shared logic that belongs in
`src/lib` — or the feature is doing too much.

---

## Imports

```ts
// ✅ groups: external, internal alias, relative, types
import { useCallback } from 'react';
import { View } from 'react-native';

import { useSession } from '@/lib/auth/auth-context';

import { BalanceCard } from '../components/balance-card';
import type { WalletSummary } from '../types';
```

- Always `@/` for anything outside the current folder.
- `import type` for type-only imports.
- No wildcard imports (`import * as`) unless the namespace is the API (e.g. `Expo` modules).
- No circular imports. If A needs B and B needs A, one of them is in the wrong layer.

---

## Consistency

Match the surrounding code. `src/components/themed-text.tsx` and
`src/lib/auth/auth-context.tsx` already establish: lowercase file names, `type`
imports, early returns, discriminated results, and `useCallback`/`useMemo` where
identity matters. New code follows that, not a personal style.

Formatting is not argued about. ESLint decides.

---

## Checklist

- [ ] Names describe intent, not type or origin
- [ ] One primary export per file
- [ ] Functions do one thing, under 30 lines, ≤3 parameters
- [ ] No boolean-flag parameters
- [ ] Comments explain why, never what
- [ ] No commented-out code, no orphan TODOs
- [ ] Imports grouped, `@/` for cross-folder, `import type` used
- [ ] File matches its export name
