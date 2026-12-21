# Spec 10 — Settings

Settings tab and cross-cutting app configuration. Branch:
`feature/settings-export` (step 10), with appearance controls landing earlier in
`feature/appearance` (spec 02). App lock enforcement lives in a root-level lock
gate component.

---

## Scope

### In scope

- **Profile section:** display name (1–40 trimmed, edit inline or via sheet;
  saved via `updateProfileName`). No auth/login/account credentials in v1
  (D08) — auth screens kept unmounted.
- **Appearance section** (details in `specs/02-APPEARANCE.md`): theme
  (System/Light/Dark), font size (Small/Medium/Large), language (فارسی /
  English), currency display (Toman / Rial).
- **Security section:**
  - **App lock** toggle (`appLockEnabled`, default off).
  - Enabling requires `expo-local-authentication` availability and enrolled
    biometrics or device passcode; if unavailable show a translated
    explanation and keep the toggle off.
  - When enabled: gate on **cold start** and when returning from background
    after **≥ 60 seconds** (D37). Biometric prompt with device-passcode fallback
    (`disableDeviceFallback: false`); failure/cancel stays locked with retry;
    never reveals content behind the lock.
  - Lock screen: app name, short explanation, Unlock button (and Cancel keeps
    locked); localized; accessible.
  - Disabling requires a successful authentication first (if the app is
    currently unlocked, still confirm).
  - Background grace timer resets on foreground; `AppState` transitions
    handled; no data logged.
- **Data section:**
  - **Accounts** → `/accounts` (spec 03).
  - **Categories** → `/categories` (spec 03).
  - **Budgets** → `/budgets` (spec 07).
  - **Recurring rules** → `/recurring` (spec 06).
  - **Export backup** → export actions (spec 11: JSON backup, CSV transactions).
- **About section:** app name, version (from Expo config/constants), a short
  privacy line ("Your data stays on this device. No account, no network.") —
  no external links required.
- Settings persists through the repository `updateSettings` /
  `updateProfileName`; optimistic UI with rollback and translated error.
- Loading/error state if ledger fails to load.

### Out of scope

- Login, sign-up, account deletion on a server, password change (deferred with
  backend).
- Cloud sync/backup toggle, import/restore.
- Notification settings, reminder configuration.
- Multi-profile switching.
- Screenshot blocking / screen-capture protection (not installed; residual risk
  in `03-DATA-AT-REST.md`; not required for v1).
- Account deletion UI (local data reset "erase all data" is **not** in v1 —
  uninstalling or clearing app data is the only reset path; documented risk).

---

## User stories

- As a user, I want to change my display name and how the app looks without
  hunting through menus.
- As a user, I want the app locked with my fingerprint/face or passcode when
  someone picks up my phone.
- As a user, I want one place to reach accounts, categories, budgets, recurring
  rules, and backup export.
- As a user, I want the app to stay unlocked after a quick switch to another
  app, but lock after a minute away.

---

## Data touched

- `Settings.appLockEnabled` (plus existing appearance fields).
- `Ledger.profileName`.
- Reads: no new persisted fields beyond `DATA_MODEL.md`.
- Local-only app state: `isLocked` (in-memory, not persisted), background
  timestamp reference (in-memory).

---

## Screens / components

- **Settings screen** (`/settings` route → tab root): grouped sections with
  navigable rows for Accounts, Categories, Budgets, Recurring, Export; inline
  controls for appearance; toggle for app lock; profile name row.
- **Profile name edit** (inline modal or row edit): numeric? no, text input,
  trimmed 1–40; cancel/save; error messages.
- **App lock toggle** row with subtitle explaining when it locks.
- **Lock gate** (`src/components/app-lock-gate.tsx` or in `src/lib/security`):
  - Wraps root content after onboarding; when locked renders opaque lock screen;
  - listens to `AppState` change to background/inactive and records timestamp;
    on return to active, if elapsed ≥ 60 s and app lock enabled → lock;
  - cold start with lock enabled starts locked;
  - triggers `LocalAuthentication.authenticateAsync({ promptMessage: t(...),
    disableDeviceFallback: false })`; on success unlock; on failure show retry
    message;
  - if no hardware/enrollment when lock is on (e.g., user removed biometrics):
    device passcode fallback via same API; if no credential available at all,
    show translated configuration error with retry; never silently unlock.
  - Lock screen overlay covers tabs/detail content; no snapshot of balances
    visible in locked state (covers view).
  - Not shown during onboarding (no ledger yet).
- **Export section within Settings or dedicated entry** → actions per spec 11.

---

## Rules and edge cases

- Toggling app lock on: verify `hasHardwareAsync()` and `isEnrolledAsync()`
  (biometric or device passcode support) first; if unavailable show message,
  leave off. On success persist `true`; optionally authenticate immediately to
  confirm? Not required; do not lock immediately after toggle (stay unlocked
  until next cold start/background return).
- Toggling off: authenticate successfully first (biometric or passcode
  fallback); cancel leaves enabled.
- Background:
  - app goes background/inactive → record timestamp;
  - returns after < 60 s → stay unlocked;
  - returns after ≥ 60 s → set locked and prompt;
  - OS kills app while backgrounded → next cold start locks (enabled).
- Failed or cancelled authentication → remain locked (show localized hint).
- Device without any credential fallback when enabled → lock screen explains and
  keeps content hidden.
- No logging of authentication results or personal data; no storing of
  biometric data (handled by OS).
- Settings writes failing → revert toggle and show translated error.
- Profile name validation: trimmed 1–40, empty rejected with localized error;
  Persian/emoji allowed within length.
- Rows navigate using Expo Router links; back returns to Settings.
- App version from `expo-constants` `expoConfig?.version` (fallback `1.0.0`).
- Language change here follows spec 02's live locale-driven direction (D53).
- Export rows open sheet/actions; if sharing unavailable show translated error.

---

## Acceptance criteria

- **AC-1** *(component)* — Settings tab shows sections: Profile, Appearance,
  Security, Data (Accounts, Categories, Budgets, Recurring rules, Export),
  About with localized labels in fa/en.
- **AC-2** *(unit/component)* — Editing display name trims, validates 1–40,
  saves via repository, updates the Home greeting; empty or over-long rejected
  with translated error retained input.
- **AC-3** *(unit/component)* — Appearance controls persist their settings and
  behave per spec 02 (theme, font scale, language, Rial toggle).
- **AC-4** *(unit/component)* — Enabling app lock checks hardware/enrollment;
  unavailable → translated message and toggle stays off; available → persisted
  `appLockEnabled: true`; disabling requires successful authentication.
- **AC-5** *(unit, fake timers/AppState)* — With lock enabled, cold start is
  locked; returning from background after < 60 s stays unlocked; after ≥ 60 s
  locks and prompts; failure/cancel keeps content hidden and allows retry.
- **AC-6** *(unit)* — With lock disabled, no lock gate is shown and background
  transitions do not prompt.
- **AC-7** *(component)* — Every Data row navigates to the correct feature route
  (accounts, categories, budgets, recurring, export) and back returns to
  Settings.
- **AC-8** *(component)* — Lock screen and Settings render correctly RTL/LTR,
  light/dark, 200% font scale, 320 pt width with ≥ 44 pt touch targets; lock
  screen never shows balances/transactions behind it.
- **AC-9** *(component)* — About shows app name and version from config; no
  external link or analytics.
- **AC-10** *(unit)* — Failed setting write rolls back UI state and surfaces a
  translated error; no auth secrets are stored or logged.

---

## Mock fields consumed

`Settings.*`, `Ledger.profileName`, `expoConfig.version`, auth availability
state (mocked in tests via `expo-local-authentication` jest mock — platform
module, allowed to mock). Fixtures: settings defaults/custom, profile with
Persian name, long names.

---

## Edge cases

- Enabling lock on a device with no passcode/biometrics → message, off.
- Biometric enrollment removed after enabling → lock screen falls back to
  passcode; if none, retry/configuration message, never unlock.
- App backgrounded while on lock screen → timer recomputed; still locked.
- Background < 60 s while lock screen already showing → stays locked.
- Rapid toggle double-tap; toggle while authentication prompt already open.
- Profile name with ZWNJ/emoji; 40 vs 41 chars.
- Version undefined in dev → fallback string displayed.
- RTL label truncation at 320 pt/200% in settings rows.
- Share sheet dismissed (export spec handles).

---

## Security notes

- `03-DATA-AT-REST.md` (accepted plaintext AsyncStorage risk, app lock as
  deterrence, Android `allowBackup: false` in app.json), `06-PLATFORM-HARDENING.md`
  (expo-local-authentication adds iOS Face ID usage string; no other
  permissions), `08-PRIVACY-AND-LOGGING.md` (never log profile name, balances,
  auth results). No secrets in code; `EXPO_PUBLIC_*` only for dev flags.
- Lock gate must be rendered above route content (not as a route that can be
  dismissed with back swipe).

## Test mapping

- repository settings/profile updates: AC-2, AC-3, AC-4 (unit).
- lock gate logic with fake timers + AppState mock: AC-5, AC-6 (unit).
- settings screen rows/forms + lock screen: AC-1, AC-2, AC-7, AC-8, AC-9
  (component).
- rollback test: AC-10.

---

## Tasks

- [ ] Install `expo-local-authentication`; add iOS Face ID usage text in
      `app.json`; set `android.allowBackup: false` (documented).
- [ ] Settings screen sections and rows; profile edit modal.
- [ ] App-lock gate component at root + AppState timer logic + auth wrapper.
- [ ] Wire Data rows to routes and Export actions (spec 11).
- [ ] About version + privacy line.
- [ ] Translation keys; tests per mapping; manual device pass (Face ID /
      passcode / fingerprint emulator if available).

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
  (D08, D12, D23, D25, D37), [`security/03-DATA-AT-REST.md`](../security/03-DATA-AT-REST.md),
  `specs/02-APPEARANCE.md`, `specs/11-EXPORT.md`.
