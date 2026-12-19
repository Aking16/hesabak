# 02 — Authentication and Session

**Rule:** tokens live in the platform keystore, sessions expire, and the client never
decides who the user is.

---

## Storage tiers

| Data | Storage | Notes |
| --- | --- | --- |
| Access token (short-lived) | memory only | lost on reload is acceptable |
| Refresh token | `expo-secure-store` | Keychain / Android Keystore-backed |
| User profile cache | `expo-secure-store` or AsyncStorage | no secrets |
| Password | **never stored** | not even hashed on device |
| PIN / biometric gate | `expo-secure-store` with access control | optional |

`expo-secure-store` is not available on web. A web build must fall back to an
HttpOnly cookie issued by the backend — never `localStorage`.

AsyncStorage is **unencrypted** on both platforms. It is not a vault.

---

## Current state of this repo

`src/lib/auth/auth-context.tsx` is an in-memory mock:

```ts
const users = new Map<string, StoredUser>();   // includes `password`
```

That is acceptable **only** as a development stub. It must not:

- be persisted to AsyncStorage or SecureStore,
- survive into a build that talks to a real backend,
- be copied as the pattern for any other feature.

`StoredUser` holding a plaintext password is a documented stub, not a precedent. When
the real backend lands, the context keeps `AuthUser` and the password field disappears.

---

## Session model

```ts
type Session = {
  accessToken: string;      // 5–15 min
  refreshToken: string;     // 30–90 days, rotated on use
  expiresAt: number;        // epoch ms
};
```

Rules:

1. Access token in memory; refresh token in SecureStore.
2. Refresh before expiry, not after a 401 storm. A single in-flight refresh, queued requests wait on it.
3. Refresh rotation: the backend issues a new refresh token and invalidates the old one.
4. On refresh failure: clear SecureStore, clear memory, route to sign-in. No silent retry loop.
5. Sign-out clears SecureStore, memory, query caches, and any in-memory fixture store.
6. A 401 never triggers an infinite retry. One refresh attempt, then sign out.

```ts
// ✅ single-flight refresh
let refreshing: Promise<string> | null = null;

export function getAccessToken(): Promise<string> {
  refreshing ??= refreshSession().finally(() => {
    refreshing = null;
  });
  return refreshing;
}
```

---

## Credentials in the UI

```tsx
// ❌ password kept around for a retry
const [password, setPassword] = useState('');
// ❌ password in a log
console.log('login', email, password);
```

```tsx
// ✅ password lives only for the duration of the submit
const passwordRef = useRef('');
// ✅ never logged, never persisted, cleared on success and on unmount
```

Also:

- `secureTextEntry` on every password field, with `autoComplete="current-password"` / `"new-password"`.
- No "remember my password" checkbox. Ever.
- Login errors are generic: "Incorrect email/username or password." Never "user not found" — that enumerates accounts. The existing mock already does this correctly.
- Sign-up may reveal that an email exists (the mock does). Accept it, or move the check behind an email verification flow.

---

## Biometrics

`expo-local-authentication` gates **UI access**. It does not protect data by itself.

```ts
const ok = await LocalAuthentication.authenticateAsync({
  promptMessage: 'Unlock Hesabak',
  disableDeviceFallback: false,
});
```

To protect a secret, combine biometrics with a keychain item created with access
control (`requireAuthentication: true` in `expo-secure-store`), so the OS enforces it.
A boolean in React state is not a lock.

Biometric failure falls back to the password. It never silently succeeds.

---

## Deep links and auth

Scheme is `hesabak` (`app.json`). Deep links are **untrusted input**:

- Never accept `token`, `session`, or `code` from a link and use it directly.
- Never trust a `redirect`/`next` parameter. Allowlist internal routes only.
- Verify OAuth/PKCE `state` before exchanging a code.
- Treat a link that lands on a protected screen as unauthenticated until the session is validated.

```ts
// ❌ open redirect
router.replace(params.redirect as string);

// ✅ allowlist
const ALLOWED = ['/(tabs)', '/(tabs)/wallet'] as const;
const target = ALLOWED.find((p) => p === params.redirect) ?? '/(tabs)';
router.replace(target);
```

---

## Verify

```bash
# password persistence?
git grep -nE "setItem\(.*password|password.*setItem"
# token in AsyncStorage?
git grep -nE "AsyncStorage.*(token|session|jwt)"
# token in a URL?
git grep -nE "\?(token|access_token)="
# logging credentials
git grep -nE "console\.(log|info|debug)\(.*(password|token|otp)"
```

---

## Checklist

- [ ] Access token in memory, refresh token in SecureStore
- [ ] Single-flight refresh, bounded retries, sign-out on failure
- [ ] Sign-out clears storage, memory, and caches
- [ ] Passwords never persisted or logged
- [ ] Generic auth error messages
- [ ] Deep-link params validated against an allowlist
- [ ] Biometric gate paired with keystore access control
- [ ] Mock auth store never persisted
