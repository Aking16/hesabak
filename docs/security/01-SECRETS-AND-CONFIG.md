# 01 — Secrets and Configuration

**Rule:** no secret ever enters the JavaScript bundle, the repo, or `app.json`.

A React Native app is a distributed binary. Anything shipped to the device can be
extracted by its owner. There is no "server-side" in the app.

---

## `EXPO_PUBLIC_*` is public

Expo inlines every `EXPO_PUBLIC_*` variable into the bundle at build time. It is a
configuration channel, not a secret channel.

```ts
// ❌ the key is now in the shipped bundle, in plain text
const res = await fetch(`${BASE}/v1/ai`, {
  headers: { Authorization: `Bearer ${process.env.EXPO_PUBLIC_AI_KEY}` },
});
```

```ts
// ✅ the app calls your backend; the backend holds the key
const res = await fetch(`${BASE}/v1/ai`, {
  headers: { Authorization: `Bearer ${session.accessToken}` },
});
```

Acceptable `EXPO_PUBLIC_*` values: API base URL, mock/live mode, feature flags,
analytics write-only project key that is designed to be public.

Never: API secrets, service-role keys, signing keys, database URLs, SMTP creds,
private tokens of any provider.

---

## Where configuration lives

| Value | Location |
| --- | --- |
| Local development config | `.env` (git-ignored), documented in `.env.example` |
| Build-time config for EAS | EAS environment variables per build profile |
| Runtime config the user changes | app settings, stored locally |
| Secrets | the backend. Only. |

`.env` is already git-ignored. Keep it that way and add `.env.example` with **names
only, no values**:

```bash
EXPO_PUBLIC_API_BASE_URL=
EXPO_PUBLIC_API_MODE=mock
```

EAS builds read environment variables from the project's EAS environment, not from a
committed file. Mark secret variables as *secret* in EAS so they are not echoed in
build logs.

---

## Never in `app.json`

`app.json` is committed. It must not contain keys, tokens, or environment-specific
hostnames that should not ship.

```json
// ❌
"extra": { "apiKey": "sk_live_..." }
```

```json
// ✅
"extra": { "apiMode": "mock" }
```

If a config plugin needs a secret, pass it through an environment variable at build
time and read it in the plugin, not in `extra`.

---

## Client-side "security" is not security

| Pattern | Verdict |
| --- | --- |
| Hiding a key in a native module constant | still extractable from the binary |
| Obfuscation / minification | raises effort, changes nothing |
| Checking a password against a hardcoded hash | the hash is in the bundle |
| `if (__DEV__) return true` for a paywall | trivially patched |
| Feature gate enforced only in the app | bypassable |

Every authorization decision is enforced by the backend. The app enforces **UX**, not
permissions.

---

## Rotation and leakage response

If a secret is committed or shipped:

1. **Rotate it first.** Do not spend time on history rewriting while it is live.
2. Revoke the old value.
3. Remove it from the working tree and from history if the repo is shared.
4. Add a detection step so it cannot recur.

History rewriting does not un-leak a pushed secret. Rotation is the fix; cleanup is
hygiene.

---

## Verify

```bash
# committed env files?
git ls-files | Select-String -Pattern "^\.env"

# suspicious literals in source
git grep -nE "(sk_|pk_live_|ghp_|AKIA|xox[baprs]-|-----BEGIN)"

# what actually ships
git grep -n "EXPO_PUBLIC_"
```

Every `EXPO_PUBLIC_` hit must be safe to publish. If it is not, the value belongs on
the backend.

---

## Checklist

- [ ] No secret in source, `app.json`, fixtures, or tests
- [ ] Every `EXPO_PUBLIC_*` value is safe to publish
- [ ] `.env` ignored, `.env.example` has names only
- [ ] Build-time secrets configured in EAS, marked secret
- [ ] Third-party keys proxied through the backend
- [ ] No authorization decision made only on the client
