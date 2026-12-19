# 02 — Types and Contracts

**Rule:** `strict` is on. Types describe the domain, and every untrusted value is
proven before it is typed.

`tsconfig.json` extends `expo/tsconfig.base` with `"strict": true`. That is the floor,
not the ceiling.

---

## No escape hatches

```ts
// ❌
const user = response as any;
const name = user!.profile!.name;
// @ts-ignore
doThing(broken);
```

```ts
// ✅
const parsed = userSchema.safeParse(response);
if (!parsed.success) return { ok: false, error: 'invalid_payload' };
const name = parsed.data.profile?.name ?? '';
```

Rules:

- No `any`. If a type is genuinely unknown, use `unknown` and narrow it.
- No `as` casts across a boundary. A cast is a claim you cannot prove.
- No non-null `!` on values from storage, network, params, or refs.
- No `@ts-ignore`. `@ts-expect-error` only with a comment explaining the upstream bug.
- No `Function` type. Use a signature.
- No `object` as a parameter type. Use a named type.

`as const` and `satisfies` are fine — they narrow, they do not lie.

---

## Model the domain, not the transport

```ts
// ❌ leaks the API shape into the UI
type WalletResponse = {
  data: { balance_cents: string; txn_list: Array<{ t_id: number }> };
};

// ✅
export type WalletSummary = {
  balance: number;
  currency: CurrencyCode;
  transactions: WalletTransaction[];
};
```

The mapping from `WalletResponse` to `WalletSummary` happens once, in `live/`.

---

## Discriminated unions for state

No boolean soup. No impossible states.

```ts
// ❌ four booleans, 16 states, most of them nonsense
type State = { loading: boolean; error: boolean; empty: boolean; data: T[] };

// ✅ four states, each renderable
type State<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: string };
```

Exhaustive handling is enforced by the compiler:

```ts
switch (state.status) {
  case 'idle': return null;
  case 'loading': return <Spinner />;
  case 'ready': return <List data={state.data} />;
  case 'error': return <ErrorView message={state.error} />;
}
```

Add a `default` branch with `const _exhaustive: never = state;` if a future case must
not be forgotten.

---

## Results instead of exceptions

Expected failures are values, not throws.

```ts
export type Result<T, E = string> = { ok: true; data: T } | { ok: false; error: E };
```

`src/lib/auth/auth-context.tsx` already does this with `AuthResult`. Reuse the pattern;
do not invent a second one per feature.

Throw only for programmer errors (a missing provider, an impossible branch), and let
an error boundary catch those.

---

## Optional vs nullable

| Meaning | Type |
| --- | --- |
| Backend sends `null` | `field: T \| null` |
| Field may be absent | `field?: T` |
| May be absent **and** null | `field?: T \| null` — usually a sign to normalise at the boundary |

Pick one per field and document it in `types.ts`. Mixing them produces
`undefined` vs `null` bugs that only appear in production.

---

## Prefer unions over enums

```ts
// ✅ tree-shakeable, serialisable, no runtime object
export type CurrencyCode = 'IRR' | 'USD' | 'EUR';

// ❌ runtime object, awkward with `Object.values`, numeric enums are worse
enum Currency { IRR, USD, EUR }
```

Arrays of allowed values are `as const` and derive their type:

```ts
export const CURRENCIES = ['IRR', 'USD', 'EUR'] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];
```

---

## Props and components

```tsx
type BalanceCardProps = {
  balance: number;
  currency: CurrencyCode;
  isLoading?: boolean;
  onPress?: () => void;
};

export function BalanceCard({ balance, currency, isLoading = false, onPress }: BalanceCardProps) {
  // ...
}
```

- Props type is named `<Component>Props` and lives above the component.
- Required props first, optional after, callbacks last.
- No `React.FC`. No `children` unless the component actually renders it.
- Props are `readonly` in spirit: never mutate them.

---

## Generics

Use them when the relationship is real, not to look clever.

```ts
// ✅ the return type depends on the input
function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> { … }

// ❌ a generic that is used once
function wrap<T>(value: T): T { return value; }
```

If a type parameter appears once, it is a `unknown`, not a generic.

---

## Type-only files

`types.ts`:

- no imports
- no runtime code
- no React types

If a type needs a runtime validator, the validator lives in `schemas/` and imports the
type. Not the other way around.

---

## Verify

```bash
pnpm exec tsc --noEmit            # must be silent
git grep -nE ": any\b|<any>|as any"
git grep -nE "@ts-ignore|@ts-expect-error"
git grep -nE "[a-zA-Z0-9_\)\]]!\." -- "src/**"
git grep -n "React.FC"
```

---

## Checklist

- [ ] `tsc --noEmit` clean
- [ ] No `any`, no unchecked `as`, no `!` on external values
- [ ] Domain types separate from transport types
- [ ] Async state is a discriminated union
- [ ] Expected failures returned as `Result`
- [ ] Optional vs nullable decided per field
- [ ] Unions preferred over enums
- [ ] `types.ts` free of imports and runtime code
