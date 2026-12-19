# 06 — Platform Hardening

**Rule:** request the minimum permissions, ship no debug surface, and assume the
device is hostile.

The app runs on a device the user controls. Rooted Android and jailbroken iOS devices
can read memory, hook functions, and rewrite storage. Design for "the client is
compromised", not "the client is trusted".

---

## Permissions

`app.json` currently declares no extra permissions. Keep it that way.

When a feature needs one:

- Add the smallest scope (`NSPhotoLibraryAddUsageDescription`, not full library access).
- Write a real usage description in the user's language, explaining the benefit.
- Add the Android permission only when the feature is present, not "for later".
- Request at the moment of use, never at launch.
- Handle denial gracefully: the feature degrades, the app does not crash.

```json
// app.json — only when the feature exists
"ios": {
  "infoPlist": {
    "NSCameraUsageDescription": "برای اسکن رسید استفاده می‌شود."
  }
}
```

Removing a dependency must remove its permission. Audit `app.json` after every
feature removal.

---

## Debug surface

| Item | Requirement |
| --- | --- |
| `console.log` | removed from production builds |
| Dev menu / inspector | not reachable in production |
| Mock error flags | gated by `__DEV__` |
| Test accounts | not seeded in production |
| Verbose API logging | disabled when not `__DEV__` |

Remove `console.*` at build time rather than relying on discipline:

```js
// babel.config.js — production only
plugins: [
  ['transform-remove-console', { exclude: ['error'] }],
],
```

`console.error` may stay; it must never receive a token, password, or full payload.

---

## Screen capture

Balances, statements, and card data should not be screenshottable or visible in the
app switcher.

```ts
import * as ScreenCapture from 'expo-screen-capture';

useEffect(() => {
  ScreenCapture.preventScreenCaptureAsync();
  return () => {
    ScreenCapture.allowScreenCaptureAsync();
  };
}, []);
```

Apply it to sensitive screens only. Blocking the whole app breaks support flows and
screenshot-based bug reports.

---

## Clipboard

- Never auto-copy a token, OTP, or full card number.
- Copying an IBAN or account number is fine — clear it after a timeout if the product
  allows it.
- Read the clipboard only after an explicit user action.

---

## Root / jailbreak

`expo-device` gives `isRootedExperimentalAsync()` / `isDevice`. Treat the result as a
**signal**:

- Do not hard-block the app; you will lock out legitimate users and create support load.
- Do log it for fraud analysis.
- Do not gate a payment flow on it alone.

Anything security-critical is enforced server-side.

---

## OTA updates

The app does not use `expo-updates` today. If it is added:

- Updates are signed and verified by Expo; do not disable signature checks.
- `runtimeVersion` must change when native code changes, or you ship a JS bundle
  against the wrong native layer.
- Never fetch a bundle from a URL outside the update service. Remote code loading
  from an arbitrary endpoint is remote code execution.
- Rollouts go to a channel, not to production instantly.

---

## Native folders

`/ios` and `/android` are generated (Continuous Native Generation) and git-ignored.
Never hand-edit them — the change disappears on the next prebuild.

All native configuration goes through `app.json` and config plugins. If a plugin needs
a secret, read it from an environment variable at build time.

---

## Build and signing

- Signing material (`*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`) never enters the repo.
  It lives in EAS credentials.
- EAS handles keystore and provisioning profiles. Do not export them to a developer
  machine for convenience.
- Build profiles: `development` (dev client), `preview` (internal distribution),
  `production` (store). A production build never points at a dev API.
- `EXPO_PUBLIC_*` values differ per profile; verify them before a release build.

---

## Verify

```bash
# debug output in shipped code
git grep -nE "console\.(log|debug|info)" -- "src/**"
# dev-only bypasses
git grep -n "__DEV__"
# permissions declared
git grep -nE "(NSCameraUsageDescription|android.permission|infoPlist)"
# signing material tracked
git ls-files | Select-String -Pattern "\.(jks|p8|p12|mobileprovision|key)$"
# cleartext / backup overrides
git grep -nE "(usesCleartextTraffic|allowBackup)"
```

---

## Checklist

- [ ] Only permissions the current features need
- [ ] Usage descriptions in the user's language
- [ ] No `console.log` in production builds
- [ ] Mock/error/dev flags gated by `__DEV__`
- [ ] Sensitive screens block capture
- [ ] No secrets or OTPs on the clipboard
- [ ] Root/jailbreak treated as a signal only
- [ ] Native folders untouched by hand
- [ ] Signing material only in EAS
- [ ] Production build points at the production API
