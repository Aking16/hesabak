# Mock Data

Mock data is the contract. The backend adapts to it, not the reverse.

Every feature ships with typed fixtures and a repository implementation that behaves
like a real API — latency, failures, empty states. Swapping to the real backend is
then a single file plus an env flag, with no screen changes.

For v1 finance, the local AsyncStorage-backed `FinanceRepository` is the real data
source; typed fixtures in `src/lib/finance/mock/` feed tests and dev previews. See
[`DATA_MODEL.md`](./DATA_MODEL.md).

---

## Structure

```
src/features/<feature>/
├── types.ts                          # domain model — the contract
├── schemas/
│   └── <entity>-schema.ts            # validates untrusted input
├── api/
│   └── <feature>-repository.ts       # interface, no implementation
├── mock/
│   ├── fixtures.ts                   # typed sample data
│   └── <feature>-repository.mock.ts  # implements the interface
└── live/
    └── <feature>-repository.live.ts  # added when the backend exists
```

---

## Step 1 — Domain model first

`types.ts` defines exactly what the UI needs. Nothing more.

```ts
// src/features/wallet/types.ts
export type CurrencyCode = 'IRR' | 'USD' | 'EUR';

export type WalletTransaction = {
  id: string;
  title: string;
  amount: number;          // signed; negative = expense
  currency: CurrencyCode;
  createdAt: string;       // ISO 8601
  categoryId: string | null;
};

export type WalletSummary = {
  balance: number;
  currency: CurrencyCode;
  transactions: WalletTransaction[];
};
```

Rules:

- No imports. No React. No repository types.
- Dates are ISO strings at the boundary, `Date` only inside formatting helpers.
- Money is an integer in the smallest unit **or** a documented decimal — pick one and write it in the feature README. Never mix.
- `id` is always a string. Backend numeric ids get stringified at the boundary.
- Optional fields are `| null` when the backend sends null, `?` when the field may be absent. Do not use both for the same field.

---

## Step 2 — Fixtures

```ts
// src/features/wallet/mock/fixtures.ts
import type { WalletSummary, WalletTransaction } from '../types';

export const walletTransactions: WalletTransaction[] = [
  {
    id: 'txn-1',
    title: 'قهوه',
    amount: -85000,
    currency: 'IRR',
    createdAt: '2026-11-02T08:15:00.000Z',
    categoryId: 'cat-food',
  },
  {
    id: 'txn-2',
    title: 'حقوق آبان',
    amount: 42000000,
    currency: 'IRR',
    createdAt: '2026-11-01T06:00:00.000Z',
    categoryId: null,
  },
];

export const walletSummary: WalletSummary = {
  balance: 41915000,
  currency: 'IRR',
  transactions: walletTransactions,
};

export const emptyWallet: WalletSummary = {
  balance: 0,
  currency: 'IRR',
  transactions: [],
};
```

Rules:

- Typed against `types.ts`. A fixture that does not compile is a contract bug.
- Cover the states the UI must render: **populated, empty, large, long text, RTL text, error**.
- Use realistic Persian data where the product is Persian. `'Item 1'` hides layout bugs.
- Include at least one deliberately awkward value: a 40-character title, a negative balance, a zero amount.
- No secrets, real phone numbers, real emails, or real card numbers. Use `demo@hesabak.app`.

---

## Step 3 — Repository interface

```ts
// src/features/wallet/api/wallet-repository.ts
import type { WalletSummary } from '../types';

export type WalletRepository = {
  getSummary(): Promise<WalletSummary>;
};
```

Rules:

- Methods return `Promise`. No `void`, no sync reads — the live version is async.
- The interface describes intent (`getSummary`), not transport (`get /api/v1/wallet`).
- No pagination or filtering until a screen needs it. Add parameters when the UI needs them.
- No leaking of HTTP concepts: no `status`, no `headers`, no `response`.

---

## Step 4 — Mock implementation

```ts
// src/features/wallet/mock/wallet-repository.mock.ts
import type { WalletRepository } from '../api/wallet-repository';
import { walletSummary } from './fixtures';

const LATENCY_MS = 400;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockWalletRepository: WalletRepository = {
  async getSummary() {
    await wait(LATENCY_MS);
    return walletSummary;
  },
};
```

Required behaviour:

| Mode | How | Why |
| --- | --- | --- |
| Latency | 300–600 ms | catches missing loading states |
| Empty | separate fixture + switch | catches missing empty states |
| Error | throw a typed error on demand | catches missing error states |
| Slow | optional 3 s mode | catches spinner-less screens |

Error injection must be explicit and dev-only:

```ts
const FORCE_ERROR = process.env.EXPO_PUBLIC_MOCK_ERROR === '1';
```

`process.env.EXPO_PUBLIC_*` is inlined into the bundle at build time. That is fine for
a mock flag; it is **never** acceptable for a secret. See
[`security/01-SECRETS-AND-CONFIG.md`](./security/01-SECRETS-AND-CONFIG.md).

---

## Step 5 — One switch, one place

```ts
// src/features/wallet/api/wallet-repository.provider.ts
import { mockWalletRepository } from '../mock/wallet-repository.mock';
import type { WalletRepository } from './wallet-repository';

const mode = process.env.EXPO_PUBLIC_API_MODE ?? 'mock';

export const walletRepository: WalletRepository =
  mode === 'live'
    ? (require('../live/wallet-repository.live').liveWalletRepository as WalletRepository)
    : mockWalletRepository;
```

Rules:

- Screens and hooks import `walletRepository` only. They never import `mock/` or `live/` directly.
- `EXPO_PUBLIC_API_MODE=mock` is the default in development.
- A feature is "live-capable" only when `live/` exists and passes the same contract tests.

---

## Step 6 — Swapping to the real backend

When the backend arrives:

1. Create `live/<feature>-repository.live.ts` implementing the same interface.
2. Map the response into `types.ts` inside the live file. The UI never sees a raw payload.
3. Validate the payload with `schemas/` before mapping. Reject, do not coerce.
4. Run the contract tests against both implementations.
5. **Field audit** — for every field in `types.ts`, answer:
   - Is the UI reading it? If no → delete it.
   - Is the backend sending it? If no → either drop it from the type or raise it as a backend requirement.
   - Is the shape identical (null vs missing, number vs string)? Fix at the boundary.
6. Delete fixtures that are no longer referenced. Unused mock data is dead code.
7. Keep the mock implementation. It powers tests and offline development.

The audit is a Phase 4 gate item, not a suggestion. Mock fields that nobody reads
become permanent backend debt.

---

## Anti-patterns

| Don't | Do |
| --- | --- |
| `import { walletSummary } from '../mock/fixtures'` inside a screen | go through the repository |
| Mock inside the component file | `mock/` folder |
| `as any` to satisfy the fixture | fix `types.ts` |
| One giant `mock-data.ts` at the repo root | per-feature fixtures |
| Random data (`Math.random()`) | deterministic fixtures, or a seeded generator |
| `await new Promise(r => setTimeout(r, 0))` | real latency, so loading states get tested |
| Mock returns success only | error mode available |
| Fake Persian text like `test test` | realistic strings, correct RTL |

---

## Checklist for a new feature

- [ ] `types.ts` has no imports
- [ ] Fixtures cover populated, empty, long-text, and RTL cases
- [ ] Interface returns promises and describes intent
- [ ] Mock has latency and an error mode
- [ ] Exactly one provider switch, defaulting to mock
- [ ] Screens import the provider, never `mock/`
- [ ] No real personal data in fixtures
