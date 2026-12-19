# 04 — State and Data Flow

**Rule:** state lives as close to its use as possible, has exactly one owner, and is
never copied.

---

## Where state goes

| State | Owner | Example |
| --- | --- | --- |
| Form field value | the form screen | amount input |
| Screen UI state | the screen | selected tab, expanded row |
| Feature data | a feature hook | `useWalletSummary` |
| Session | `SessionProvider` | current user |
| Theme | `useTheme` | colour scheme |
| App-wide preference | a small context, only when 2+ features need it | locale |

Escalation ladder: local state → feature hook → context → (never) a global store.

Do not add a store library until two features need the same data and a context is
demonstrably painful. That is not the case yet.

---

## Single owner

Every piece of state has one owner. Everything else receives it as a prop or reads it
through a hook.

```tsx
// ❌ two owners, guaranteed to drift
const [balance, setBalance] = useState(0);
useEffect(() => { setBalance(summary.balance); }, [summary.balance]);
```

```tsx
// ✅ derived during render
const balance = summary.balance;
```

If state can be computed from existing state or props, it is not state.

---

## No effect-driven syncing

`useEffect` is for synchronising with the outside world (subscriptions, timers,
native modules), not for reacting to prop changes.

```tsx
// ❌
useEffect(() => { setFiltered(items.filter(matchesQuery)); }, [items, query]);

// ✅
const filtered = items.filter(matchesQuery);
```

The effect version renders twice, can flicker, and can loop. The derived version
cannot.

---

## Data flow direction

```
route param → screen → hook → repository → (mock | live) → domain type
                 ↑                                              │
                 └────────────── props ←─────────────────────────┘
```

- Data flows down through props.
- Events flow up through callbacks.
- No child mutates a parent's object.
- No sibling talks to sibling. Lift the state to the parent, or move it into a hook
  both can read.

---

## Async state machine

Every async read has four states, and the UI must handle all four:

```ts
type State<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: string };
```

Rules:

- No `data: T | null` plus `isLoading` plus `isError`. That is 8 impossible states.
- `idle` is real: it is the state before the first fetch, and it should render a
  skeleton or nothing, not an empty list.
- Refresh keeps the previous data visible and shows a subtle indicator. Do not drop to
  `loading` and blank the screen.
- Guard against set-state-after-unmount with a `cancelled` flag or an abort signal.

---

## Mutations

```ts
async function addTransaction(input: NewTransaction) {
  const result = await walletRepository.addTransaction(input);
  if (!result.ok) return result;
  await refetch();               // or apply the returned entity locally
  return result;
}
```

Rules:

- Mutations return a `Result`. The screen shows the error; the hook does not.
- Disable the submit control while pending — `isSubmitting` from the session context is
  the existing pattern.
- Optimistic updates must roll back on failure. If rollback is hard, do not be optimistic.
- Never mutate a fixture or a repository object in place. Treat data as immutable.

---

## Context rules

- One concern per context: session, theme. Not `AppContext`.
- Value is memoised only if a consumer's identity depends on it. Under React Compiler,
  write it plainly first.
- Throw on a missing provider (`useSession` already does) so misconfiguration fails loudly.
- Context is not a state manager. If the value changes on every keystroke, every
  consumer re-renders.

---

## Prop drilling

Two levels: fine. Three levels: pass a component instead.

```tsx
// ❌ threading a callback through three layers
<A onSelect={onSelect} />
// ✅
<A><SelectButton onSelect={onSelect} /></A>
```

---

## Persistence

- Persist only what must survive a reload.
- Persist through one module per concern, not ad hoc `setItem` calls in components.
- Re-validate anything read from storage — it may be from an older schema version.
- Version the stored shape: `{ version: 2, data: … }`. Migrate or discard.
- Sign-out wipes it (see [`security/03-DATA-AT-REST.md`](../security/03-DATA-AT-REST.md)).

---

## Verify

```bash
# state synced from props
git grep -nE "useEffect\(\(\) => \{[^}]*set[A-Z]" -- "src/**"
# setState after await without a guard
git grep -n "await" -- "src/features/**"
# ad hoc persistence
git grep -nE "AsyncStorage\.setItem|SecureStore\.setItemAsync" -- "src/features/**"
```

---

## Checklist

- [ ] State colocated with its only consumer
- [ ] No state derived from props or other state
- [ ] No `useEffect` used to sync props
- [ ] Async reads use the four-state union
- [ ] Refresh keeps stale data visible
- [ ] Mutations return `Result`, disable controls while pending
- [ ] No in-place mutation of data or fixtures
- [ ] Persistence is versioned, validated, and wiped on sign-out
