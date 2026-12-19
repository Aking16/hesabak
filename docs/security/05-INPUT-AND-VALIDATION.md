# 05 — Input and Validation

**Rule:** every value that enters the app is untrusted, validated once at the boundary,
and typed afterwards.

Boundaries in this app: form fields, route params, deep links, repository responses,
AsyncStorage/SecureStore reads, clipboard, and anything from a WebView.

---

## Validate at the boundary, once

```
user input → normalize → validate → domain type → UI
server      → validate → map      → domain type → UI
storage     → validate → domain type → UI
```

Inside the app, a `WalletTransaction` is already valid. Do not re-check it in every
component, and do not let an unvalidated value reach `types.ts`.

---

## Pure validators, not inline checks

`src/lib/auth/validation.ts` is the reference pattern: pure functions returning
`string | undefined`.

```ts
export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return 'Enter your email address.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
  return undefined;
}
```

Rules:

- Return the **message**, not a boolean. The UI needs text.
- Trim before validating.
- Keep the pattern in one place and test it.
- Length limits on every field, always:

| Field | Max |
| --- | --- |
| username | 20 |
| email | 254 |
| password | 128 |
| title / note | 200 |
| amount | 15 digits |

An unbounded input is a rendering bug and a memory bug.

---

## Persian and Arabic input

This product is Persian-first. Users type Persian and Arabic-Indic digits, and use
the zero-width non-joiner.

```ts
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (d) => {
    const index = PERSIAN_DIGITS.indexOf(d);
    return String(index >= 0 ? index : ARABIC_DIGITS.indexOf(d));
  });
}
```

Rules:

- Normalize digits **before** parsing a number. `"۱۲۳"` is a valid amount to a user and `NaN` to `Number()`.
- Strip `٬` and `,` thousand separators before parsing.
- Preserve ZWNJ (`\u200C`) in text; do not strip it with a "cleanup" regex.
- Normalize Arabic `ي`/`ك` to Persian `ی`/`ک` only where the product requires it — and say so in the spec.
- Never compare Persian text with `===` without normalizing both sides first.

---

## Amounts

Money bugs are the most expensive bugs in this app.

```ts
// ❌ floating point money
const total = 0.1 + 0.2;

// ✅ integer minor units, validated range
const amount = Number(normalizeDigits(input).replace(/[,٬\s]/g, ''));
if (!Number.isSafeInteger(amount) || amount === 0) return 'Enter a valid amount.';
```

- Integers only. No `parseFloat` for currency.
- Reject `0`, `NaN`, `Infinity`, negatives where the domain forbids them.
- Validate against a maximum, not just a minimum.
- Format for display with `Intl.NumberFormat('fa-IR')`; never store the formatted string.

---

## Route and deep-link params

`useLocalSearchParams()` returns **strings** and the values are user-controlled.

```tsx
// ❌
const { id } = useLocalSearchParams<{ id: string }>();
const tx = transactions.find((t) => t.id === id);   // id may be an array, may be junk

// ✅
const params = useLocalSearchParams<{ id?: string | string[] }>();
const id = Array.isArray(params.id) ? params.id[0] : params.id;
if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) return <NotFound />;
```

Rules:

- Treat params as `string | string[] | undefined`.
- Validate shape and length before use.
- Never interpolate a param into a URL, a file path, or a query without validation.
- Never pass a param to `router.replace` without an allowlist (open-redirect risk).

---

## Rendering untrusted text

React Native has no HTML injection by default, but:

- `<Text>` is safe. `<WebView>` is not — do not add one to render user content.
- Never use `eval`, `new Function`, or dynamic `require` with input.
- Long text must be constrained: `numberOfLines`, `ellipsizeMode`, or `maxWidth`.
- Control characters and RTL override marks (`\u202A`–`\u202E`) can visually reorder text. Strip them from user-supplied titles if the product does not need them.

---

## Keyboard and autofill

- `keyboardType="email-address"`, `"numeric"`, `"decimal-pad"` — match the data.
- `autoCapitalize="none"` on email and username.
- `autoComplete` set correctly so password managers work.
- `textContentType` on iOS for the same reason.
- `returnKeyType` and focus order match the visual order, including RTL.

---

## Verify

```bash
# validation bypassed at a call site
git grep -nE "Number\(|parseFloat\(|parseInt\(" -- "src/features/**"
# params used raw
git grep -n "useLocalSearchParams" -- "src/app/**"
# dangerous sinks
git grep -nE "eval\(|new Function|dangerouslySetInnerHTML"
# unbounded inputs
git grep -n "maxLength"
```

---

## Checklist

- [ ] Every field trimmed, length-limited, and validated
- [ ] Validators are pure and unit-tested
- [ ] Persian/Arabic digits normalized before numeric parsing
- [ ] Amounts are integers with a max bound
- [ ] Route params treated as `string | string[] | undefined`
- [ ] Deep-link redirects allowlisted
- [ ] No `eval`, no dynamic `require`, no WebView for user content
- [ ] Long text constrained in the layout
