# 05 — Error Handling

**Rule:** expected failures are values, unexpected failures are caught once, and the
user always gets a sentence they can act on.

---

## Two categories

| Category | Example | Handling |
| --- | --- | --- |
| Expected | invalid input, 404, offline, wrong password | returned as `Result`, rendered inline |
| Unexpected | bug, missing provider, bad assumption | thrown, caught by an error boundary |

Do not throw for expected failures. Do not swallow unexpected ones.

---

## Results

```ts
export type Result<T, E = string> = { ok: true; data: T } | { ok: false; error: E };
```

```ts
const result = await walletRepository.addTransaction(input);
if (!result.ok) {
  setFormError(result.error);
  return;
}
router.back();
```

Rules:

- The layer that knows what to say returns the message. The screen renders it.
- The repository returns a stable code (`'unauthenticated'`, `'http_500'`); the
  presenter maps it to Persian text. Do not leak codes into the UI, do not hardcode
  Persian strings deep in `api/`.
- Never return `{ ok: false, error: String(e) }`. That leaks internals to the screen.

---

## Mapping

```ts
export function toMessage(error: unknown): string {
  if (error instanceof OfflineError) return 'اتصال اینترنت را بررسی کنید.';
  if (error instanceof TimeoutError) return 'سرور پاسخ نداد. دوباره تلاش کنید.';
  return 'خطایی رخ داد. دوباره تلاش کنید.';
}
```

Rules:

- One mapping function per feature or a shared one in `src/lib`.
- Unknown errors get a generic message. Never `error.message` from a library.
- No stack traces, status codes, URLs, or payload fragments in the UI.

---

## Boundaries

Expo Router lets a route export an error boundary. Add one where a crash would
otherwise white-screen the app:

```tsx
// src/app/_layout.tsx
export { ErrorBoundary } from 'expo-router';
```

Rules:

- The boundary shows a friendly message plus a retry, and reports the error once.
- It must not render the raw error.
- A boundary is a last resort, not a substitute for handling a known failure.

---

## Logging

- Log once, at the boundary where the error is handled.
- Log a code and a context tag: `console.warn('[wallet] load failed', { code })`.
- Never log the payload, the token, or the user's data.
- Remove `console.*` from production builds (see
  [`../security/06-PLATFORM-HARDENING.md`](../security/06-PLATFORM-HARDENING.md)).

---

## Forms

- Validate on submit; re-validate on change only after the first submit attempt.
- Show the error next to the field, and one summary at the top for screen readers.
- Disable the submit button only while submitting, not while invalid — an always-dead
  button gives no feedback.
- Keep the user's input on failure. Never clear the form because the server rejected it.
- Focus the first invalid field after a failed submit.

```tsx
const error = errors.amount;
<Input
  value={amount}
  onChangeText={setAmount}
  accessibilityInvalid={Boolean(error)}
  accessibilityHint={error}
/>
{error ? <Text className="text-danger-600">{error}</Text> : null}
```

---

## Offline and retry

- Detect offline (`expo-network`) and say so, instead of showing a generic failure.
- Retry only idempotent operations, with a visible "try again" control.
- Never auto-retry in a loop. Two attempts, then surface the error.
- Keep the previous data visible when a refresh fails.

---

## Partial failure

When one section fails and the rest works, degrade that section only:

```tsx
<Screen>
  <BalanceCard … />
  {transactions.status === 'error'
    ? <InlineError message={transactions.error} onRetry={refetch} />
    : <TransactionList … />}
</Screen>
```

A failed chart must not blank the balance.

---

## Anti-patterns

```ts
// ❌ swallowed
try { await save(); } catch {}

// ❌ thrown string
throw 'failed';

// ❌ catches everything and continues as if it worked
try { await save(); } catch { return { ok: true, data: null as never }; }

// ❌ error state cleared before the user sees it
setError(null); await save(); setError(null);
```

---

## Verify

```bash
git grep -nE "catch *\{ *\}"
git grep -nE "catch *\([a-z]*\) *\{ *\}"
git grep -n "throw ['\"]"
git grep -nE "String\((e|err|error)\)"
git grep -nE "error\.message" -- "src/features/**"
```

---

## Checklist

- [ ] Expected failures returned as `Result`
- [ ] Codes mapped to user-facing text in one place
- [ ] No raw error, status, or stack trace in the UI
- [ ] Route-level error boundary present
- [ ] Errors logged once, without PII
- [ ] Forms keep input on failure and focus the first invalid field
- [ ] Offline is distinguished from server failure
- [ ] Partial failures degrade only their own section
- [ ] No empty `catch`, no thrown strings
