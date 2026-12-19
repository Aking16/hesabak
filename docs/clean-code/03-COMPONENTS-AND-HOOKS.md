# 03 — Components and Hooks

**Rule:** components render, hooks think. A component that fetches data is a bug.

---

## Two kinds of component

| Kind | Location | Responsibility |
| --- | --- | --- |
| Presentational | `features/*/components/` | props in, JSX out, no async, no repository |
| Screen | `features/*/screens/` | reads params, calls hooks, composes |

```tsx
// ❌ the card knows about the repository
export function BalanceCard() {
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  useEffect(() => { walletRepository.getSummary().then(setSummary); }, []);
  return <Text>{summary?.balance}</Text>;
}
```

```tsx
// ✅ data arrives as props
type BalanceCardProps = {
  balance: number;
  currency: CurrencyCode;
  isLoading?: boolean;
};

export function BalanceCard({ balance, currency, isLoading = false }: BalanceCardProps) {
  if (isLoading) return <Skeleton />;
  return <Text className="text-2xl font-bold">{formatCurrency(balance, currency)}</Text>;
}
```

```tsx
// ✅ the screen owns the wiring
export default function WalletScreen() {
  const { status, data, error } = useWalletSummary();
  if (status === 'loading') return <ScreenSkeleton />;
  if (status === 'error') return <ErrorView message={error} />;
  return <BalanceCard balance={data.balance} currency={data.currency} />;
}
```

A presentational component is testable without a provider, a network, or a router.
That is the point.

---

## Component rules

- One component per file, file name matches the export.
- Props type above the component, named `<Component>Props`.
- Early returns for loading / error / empty, before the main JSX.
- No `React.FC`, no `default export` except route screens.
- No business logic in JSX: compute above the `return`.
- Nested ternaries in JSX are banned. Extract a variable or a subcomponent.
- No `style={{ … }}` object literals for anything a class can express; NativeWind is
  the styling system here.
- Use `Pressable` (not `TouchableOpacity`) for new interactive surfaces.
- Use `expo-image` (not RN `Image`) for remote images.
- Long lists use `FlatList`/`FlashList`, never `.map()` inside a `ScrollView`.
- `key` is a stable id, never the array index for mutable lists.

---

## Hooks

```ts
export function useWalletSummary() {
  const [state, setState] = useState<State<WalletSummary>>({ status: 'idle' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    walletRepository.getSummary().then(
      (data) => { if (!cancelled) setState({ status: 'ready', data }); },
      (error: unknown) => { if (!cancelled) setState({ status: 'error', error: toMessage(error) }); }
    );
    return () => { cancelled = true; };
  }, []);

  return state;
}
```

Rules:

- Top level only. No hooks in conditions, loops, or callbacks.
- Every effect has a cleanup if it subscribes, times out, or sets state.
- Dependency array is complete. Do not silence the lint rule — restructure instead.
- A hook does one thing. `useWallet` that fetches, formats, filters, and navigates is
  four hooks.
- Return a discriminated state object, not a tuple of five values.
- Async work goes through the repository, never directly to `fetch`.

---

## React Compiler is enabled

`app.json` sets `experiments.reactCompiler: true`. The compiler memoises for you.

Therefore:

- Do not add `useMemo`/`useCallback` "for performance" on new code. Write the plain
  version and measure if there is a real problem.
- Do not mutate props, state, or values captured in render. The compiler assumes purity.
- Do not read or write refs during render.
- Keep components pure: same props in, same tree out.
- Existing `useCallback`/`useMemo` in `src/lib/auth/auth-context.tsx` stays — it is not
  wrong, just unnecessary. Do not add more of it as a pattern.

If a component misbehaves under the compiler, fix the impurity. Do not disable the
compiler for the file.

---

## Lists and performance

- Virtualise anything that can exceed ~20 rows.
- `renderItem` is a stable component or a `useCallback` only if the compiler cannot
  help — otherwise plain is fine.
- Avoid computing derived arrays inside `renderItem`. Compute once above the list.
- `keyExtractor` returns `item.id`.
- Images: request the size you render, not the original.

---

## Composition

Prefer composition over configuration:

```tsx
// ❌ a prop for every variant
<Card variant="warning" hasIcon showFooter footerText="…" />

// ✅ children and slots
<Card>
  <Card.Header icon={<WarningIcon />}>…</Card.Header>
  <Card.Footer>…</Card.Footer>
</Card>
```

If a component takes more than ~7 props, it is probably two components.

---

## Verify

```bash
# data access inside a presentational component
git grep -n "repository" -- "src/features/*/components/**"
# effect without cleanup in a fetching hook
git grep -n "useEffect" -- "src/features/**"
# banned patterns
git grep -nE "React\.FC|TouchableOpacity|style=\{\{" -- "src/features/**"
# index keys
git grep -nE "key=\{(i|index)\}"
```

---

## Checklist

- [ ] Presentational components take props only
- [ ] Screens own hooks, params, and composition
- [ ] Loading / error / empty handled before the happy path
- [ ] Hooks are top-level, single-purpose, with cleanups
- [ ] No manual memoisation added under the React Compiler
- [ ] Long lists virtualised, keys stable
- [ ] No `React.FC`, no nested ternaries in JSX
- [ ] `Pressable` and `expo-image` used for new code
