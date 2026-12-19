# Auth Feature — Sign In & Sign Up

Phase 1 feature spec for `feature/auth-login-signup`. It defines the scope, domain
contract, mock repository, security rules, acceptance criteria, and verification
plan for email/username sign-in and sign-up. It is the contract the implementation
and tests are checked against.

---

## Scope

### In scope

- Sign in with **email or username** + password.
- Sign up with username, email, and password; successful sign-up starts a session.
- Password visibility toggle on every password field.
- Password strength meter with four signals, four verdicts, and four rule rows, with
  subtle motion that respects reduce-motion.
- Accessible inline validation: visible labels, `accessibilityLiveRegion` errors,
  focus moved to the first invalid field on submit.
- Loading and error states: pending submit disables the button and shows a spinner;
  form errors render in one banner; input is retained on failure.
- Sign out from the home screen: clears the session and returns to login.
- English and Persian (`en` / `fa`) via `src/lib/i18n`; device-detected locale
  (`fa` ⇒ RTL, otherwise English/LTR).
- Light and dark themes through semantic tokens (`success` / `warning` added to
  `src/global.css`); no hardcoded colours.
- Mock in-memory auth repository behind a single provider switch.

### Out of scope

- Social / Apple / Google / passkey auth.
- Forgot password / password reset.
- Terms-of-service checkbox.
- Confirm-password field.
- Two-factor authentication (2FA).
- Real backend, token storage, or `expo-secure-store` integration.
- Floating labels, decorative background blooms, new dependencies or new icons.
- Moving unrelated home/explore scaffolding. Existing home/explore screens stay as
  they are; any pre-existing debt there is out of scope for this feature.

---

## User stories

- As a returning user, I want to sign in with my email or username and password so
  that I can reach my home screen.
- As a new user, I want to create an account with a username, email, and password so
  that I can start using Hesabak, with clear inline feedback while I fix mistakes.
- As a Persian-speaking user, I want the auth screens in Persian with RTL layout so
  that the flow reads naturally in my language.
- As a user relying on assistive technology or large text, I want labelled fields,
  announced errors, sufficient touch targets, and non-colour-only strength feedback.
- As a signed-in user, I want to sign out from home so that my session is cleared.

---

## Architecture

- **Session, provider, and domain logic live in `src/lib/auth`** (cross-feature,
  non-UI):
  - `auth-context.tsx` — `SessionProvider`, `useSession`, in-memory session state
    (`user`, `isSubmitting`, `signIn`, `signUp`, `signOut`).
  - `types.ts` — domain model (below); no imports.
  - `validation.ts` — pure field validators; the runtime boundary validation. No
    schema-parser dependency (no zod/valibot).
  - `password-strength.ts` — pure strength scoring and rule evaluation.
  - `auth-messages.ts` — maps `AuthErrorCode` to translation keys.
  - `auth-repository.ts` — `AuthRepository` interface.
  - `auth-repository.provider.ts` — single provider switch (`EXPO_PUBLIC_API_MODE`,
    default `mock`).
  - `mock/fixtures.ts` — deterministic demo data.
  - `mock/auth-repository.mock.ts` — in-memory mock implementation.
- **UI feature lives in `src/features/auth/`**:
  - `components/` — presentational components (props in, JSX out).
  - `hooks/` — form state and submit logic, no JSX.
  - `screens/` — composition of hooks and components.
  - `__tests__/` — unit and component tests.
- **Routes stay thin**: `src/app/(auth)/login.tsx` and
  `src/app/(auth)/signup.tsx` re-export `login-screen` and `signup-screen`.
- **Route gating**: `src/app/_layout.tsx` uses Expo Router `Stack.Protected` —
  `(tabs)` is guarded by `!!user`, `(auth)` by `!user`, so session changes swap the
  navigator without manual redirects.
- **i18n**: `src/lib/i18n` owns `en.ts`, `fa.ts`, the provider, and device locale
  detection. Components never contain user-facing strings.
- **Config**: `app.json` declares `ios.bundleIdentifier` and `android.package` as
  `app.hesabak` (matches the Maestro `appId`); no permissions are added.

Dependency direction inside the UI feature is one-way:
`screens → components → hooks → repository → types`. Screens and hooks call the
repository through the provider, never through `mock/` directly. Components never
fetch data.

---

## Domain model

```ts
export type AuthUser = {
  id: string;
  username: string;
  email: string;
};

export type SignInInput = {
  identifier: string; // email or username
  password: string;
};

export type SignUpInput = {
  username: string;
  email: string;
  password: string;
};

export type AuthErrorCode =
  | 'identifier_required'
  | 'identifier_too_long'
  | 'username_required'
  | 'username_invalid'
  | 'email_required'
  | 'email_invalid'
  | 'email_too_long'
  | 'password_required'
  | 'password_too_short'
  | 'password_too_long'
  | 'invalid_credentials'
  | 'email_taken'
  | 'username_taken'
  | 'network_error'
  | 'unexpected';

export type AuthResult =
  | { ok: true; data: AuthUser }
  | { ok: false; error: AuthErrorCode };
```

`AuthResult` is the discriminated `Result<AuthUser, AuthErrorCode>` used by the
repository and session methods; failures are returned, not thrown.

### Field limits and validation (boundary)

| Field | Rule | Error codes |
| --- | --- | --- |
| username | trimmed; required; 3–20 chars matching `/^[A-Za-z0-9_]{3,20}$/` | `username_required`, `username_invalid` |
| email | trimmed; required; valid pattern; max 254 chars | `email_required`, `email_invalid`, `email_too_long` |
| identifier (login) | trimmed; required; max 254 chars | `identifier_required`, `identifier_too_long` |
| password | required; sign-up length 8–128 chars; max 128 on sign-in | `password_required`, `password_too_short`, `password_too_long` |

Patterns live in one place (`src/lib/auth/validation.ts`) and are unit-tested.
Validators return a message/error code (`string | undefined` style), not a boolean.
Inputs also set `maxLength` so over-long values cannot be typed.

### Password strength (`src/lib/auth/password-strength.ts`)

Four rules, each worth one point (score 0–4):

1. Length ≥ 8 characters.
2. Contains both uppercase and lowercase letters.
3. Contains a number.
4. Contains a symbol.

Levels: score 0–1 = `weak`, 2 = `fair`, 3 = `good`, 4 = `strong`.

The meter renders **4 signals**, **4 verdict strings** (`weak` / `fair` / `good` /
`strong`), and **4 rule rows**. Every signal/verdict carries text and/or a
symbol/shape, never colour alone. State changes use subtle motion and respect
reduce-motion via Reanimated's `useReducedMotion()` (which reads the OS
reduce-motion setting).

The password **acceptance gate remains length-only (8–128)**. Strength is
advisory and never blocks submission.

---

## Mock repository contract

- `AuthRepository` methods return `Promise<AuthResult>`:
  sign-in and sign-up are async. Screens/hooks observe pending state via the
  session context.
- **Deterministic demo account** (dev-only in-memory stub):
  - username: `demo`
  - email: `demo@hesabak.app`
  - password: `password123`
- **In-memory only.** The mock user store (including the plaintext password) is
  never persisted to AsyncStorage/SecureStore, never logged, and is removed when a
  real backend lands. It is a documented stub, not a storage precedent.
- **Latency**: 600 ms default, so loading states are exercised.
- **Dev-only error injection**: `EXPO_PUBLIC_MOCK_ERROR=1` forces `network_error`
  (gated behind `__DEV__`; no effect in production).
- **Forced error factory support**: the mock factory accepts a `forcedErrorCode`
  including `unexpected` for contract tests of the fallback path.
- **Matching**: email and username comparisons are case-insensitive after trimming.
- **Sign-up**: creates a new user and automatically signs them in (session set).
- **Duplicates**: duplicate email ⇒ `email_taken`; duplicate username ⇒
  `username_taken` (distinct mapped messages).
- **Login failure**: unknown account and wrong password both return
  `invalid_credentials` — uniform, no account enumeration.
- **One provider switch**: `EXPO_PUBLIC_API_MODE` (`auth-repository.provider.ts`),
  default `mock`. Screens and hooks never import from `mock/` directly.

### Mock fields consumed by the UI

| Field | Type | Requirement |
| --- | --- | --- |
| `AuthUser.id` | `string` | required (stable key) |
| `AuthUser.username` | `string` | required (display, sign-in) |
| `AuthUser.email` | `string` | required (display, sign-in) |

No additional mock fields are introduced. Sign-in/sign-up inputs are transient form
state and are never part of `AuthUser`. The demo password exists only inside the
mock repository's private store.

---

## Security notes

Applicable docs: `docs/security/01-SECRETS-AND-CONFIG.md`,
`02-AUTH-AND-SESSION.md`, `05-INPUT-AND-VALIDATION.md`,
`06-PLATFORM-HARDENING.md`; accessibility/styling per
`docs/clean-code/06-STYLING-RTL-I18N.md` and `07-ACCESSIBILITY.md`.

- **No secrets** in source, `app.json`, fixtures, or the JS bundle. Only public
  config flags (`EXPO_PUBLIC_API_MODE`, dev-only `EXPO_PUBLIC_MOCK_ERROR`) are used.
  `app.json` adds identifiers only — no permissions, no keys, no API hostnames.
- **Password handling**: the password lives in a `useRef` for the duration of the
  submit and is cleared on success and unmount. The password input is uncontrolled
  (`defaultValue`, read via ref/onChangeText), uses `secureTextEntry`, and sets
  `autoComplete="current-password"` (sign-in) or `"new-password"` (sign-up) plus
  matching `textContentType`. No "remember password" control exists.
- **No credential logging or persistence**: passwords/tokens never reach
  `console.*`, AsyncStorage, SecureStore, analytics, or fixtures. The in-memory
  mock store is a development stub replaced by a live backend; error injection is
  disabled when `__DEV__` is false.
- **Generic login errors**: one banner with `invalid_credentials` for both unknown
  accounts and wrong passwords. Sign-up duplicate messages are distinct, as allowed
  by `02-AUTH-AND-SESSION.md`.
- **Boundary validation**: `src/lib/auth/validation.ts` pure functions trim, check
  required/pattern/length on every field before a value enters domain state. Upper
  bounds: username 20, email/identifier 254, password 128; inputs cap typing with
  `maxLength`. No `any`, no `eval`, no dynamic `require`, no raw HTML/WebView.
- **Input configuration**: `keyboardType="email-address"` for email/identifier,
  `autoCapitalize="none"`, `autoCorrect={false}`, `returnKeyType` and focus order
  matching visual order in both LTR and RTL, `textContentType` and `autoComplete`
  for password managers.
- **Dev surface**: error injection is guarded by `__DEV__`; no debug logging of
  credentials; mock/demo identifiers are not seeded into a production backend path.
- **Accessibility as a requirement**: visible labels, live-region errors, touch
  targets ≥ 44 pt, contrast via semantic tokens, meaning never colour-only, and
  reduce-motion support.

---

## Acceptance criteria

Each AC names its verification method: unit/component (Jest) or e2e (Maestro) plus
manual device checks where relevant.

- **AC-1** *(component, e2e)* — Login screen shows the title, subtitle, an
  "Email or username" field, a password field, a submit button, and a sign-up link.
  Every field has a visible label.
- **AC-2** *(unit/component, e2e)* — Valid sign-in with **email or username** +
  password succeeds, sets the session, and the root `Stack.Protected` swaps to
  `(tabs)`.
- **AC-3** *(unit/component)* — Invalid credentials show one generic error banner;
  unknown account and wrong password produce identical `invalid_credentials`
  feedback (no account enumeration).
- **AC-4** *(unit/component)* — Login validates required fields, trims the
  identifier, focuses the first invalid field, and announces errors.
- **AC-5** *(unit/component, e2e)* — Sign-up validates username (3–20 pattern),
  email (valid, ≤ 254), and password (8–128). An invalid submit shows inline field
  errors and retains all entered input.
- **AC-6** *(unit/component)* — Sign-up rejects duplicate email or username with
  distinct mapped messages (`email_taken`, `username_taken`).
- **AC-7** *(unit/component, e2e/manual)* — Successful sign-up creates a session and
  enters `(tabs)`.
- **AC-8** *(unit/component)* — Password strength meter shows 4 signals, 4 verdicts,
  and 4 rule rows with text + symbols (not colour-only); transitions respect
  reduce-motion; the acceptance gate stays length-only (8–128).
- **AC-9** *(component, manual)* — Inputs have autofill and keyboard props,
  `maxLength`, and visible labels; errors sit in a live region; touch targets are
  ≥ 44 pt.
- **AC-10** *(unit/component, e2e)* — All strings go through i18n; `en` and `fa`
  keys match; Persian renders RTL with logical classes only; device locale
  detection is unchanged (`fa` ⇒ RTL, otherwise English).
- **AC-11** *(unit/component)* — While pending, submit is disabled and shows a
  spinner; a forced mock error shows the mapped message; entered inputs are
  retained.
- **AC-12** *(unit — repository contract)* — Mock repository has 600 ms latency,
  dev-only error injection, deterministic fixtures, and the default mock provider;
  screens and hooks never import `mock/` directly.
- **AC-13** *(component, e2e)* — Sign-out clears the session and returns to login.
- **AC-14** *(e2e)* — Maestro flows `.maestro/auth-sign-in.yaml` and
  `.maestro/auth-sign-up-validation.yaml` exist and pass on a development build.
  Flows are authored with this spec; execution requires a native dev build with
  Maestro installed.

---

## Edge cases

- Empty and whitespace-only identifier, username, email, or password.
- Wrong password for an existing account; unknown account; both must look identical
  on login.
- Duplicate email on sign-up; duplicate username on sign-up (including case
  differences and surrounding whitespace).
- Boundary lengths: username 2 / 3 / 20 / 21 chars; email 254 / 255 chars;
  password 7 / 8 / 128 / 129 chars.
- Invalid username characters (spaces, Persian letters, symbols); invalid email
  shapes (no `@`, no dot in domain, spaces).
- Slow request (600 ms mock latency): button disabled + spinner, no double submit.
- Forced error (`EXPO_PUBLIC_MOCK_ERROR=1`, dev only): mapped error message shown,
  inputs retained; `unexpected` forced code maps to its fallback message.
- Keyboard open on a 320 pt wide screen: fields, submit, and errors remain reachable
  without clipping; `hideKeyboard` used before submit in E2E.
- Large font scale (200%): labels, errors, and buttons wrap without fixed-height
  clipping.
- Both directions: English LTR and Persian RTL, with logical spacing/alignment
  utilities only.
- Light and dark themes: text, error banner, strength signals, and links keep
  contrast; meaning is never colour-only.
- Persian strings containing ZWNJ (e.g. `ثبت‌نام`, `گذرواژه`, `حسابک`,
  `در حال ورود…`) render intact and are not stripped.
- Rapid repeated taps on submit; leaving the screen while a submit is pending.

---

## Planned files and test mapping

Target implementation layout (Phase 2/3 owners create these; do not treat the
paths below as already existing except where noted):

```
src/lib/auth/
  types.ts
  validation.ts                    # existing; pure boundary validators
  password-strength.ts
  auth-messages.ts
  auth-context.tsx
  auth-repository.ts
  auth-repository.provider.ts
  mock/fixtures.ts
  mock/auth-repository.mock.ts
  __tests__/validation-test.ts     # existing; extended by owner
  __tests__/password-strength-test.ts
  __tests__/auth-repository.mock-test.ts
  __tests__/auth-context-test.tsx

src/features/auth/
  components/auth-shell.tsx
  components/form-field.tsx
  components/auth-error-banner.tsx
  components/password-strength-meter.tsx
  hooks/use-login-form.ts
  hooks/use-signup-form.ts
  screens/login-screen.tsx
  screens/signup-screen.tsx
  __tests__/login-screen-test.tsx
  __tests__/signup-screen-test.tsx
  __tests__/use-login-form-test.ts
  __tests__/use-signup-form-test.ts
  __tests__/password-strength-meter-test.tsx
  __tests__/auth-error-banner-test.tsx

src/app/(auth)/login.tsx           # thin re-export of login-screen
src/app/(auth)/signup.tsx          # thin re-export of signup-screen

.maestro/auth-sign-in.yaml
.maestro/auth-sign-up-validation.yaml
```

Intended test names citing ACs (unit/component; mock the repository, not the
network; fake timers restored in `afterEach`):

- `src/lib/auth/__tests__/validation-test.ts`: "AC-4: trims identifier and rejects
  blank input"; "AC-5: rejects username outside 3–20 pattern"; "AC-5: rejects
  invalid email and over-length email"; "AC-5: rejects password shorter than 8 or
  longer than 128".
- `password-strength-test.ts`: "AC-8: scores four rules and maps 0–4 to
  weak/fair/good/strong"; "AC-8: password acceptance remains length-only".
- `auth-repository.mock-test.ts`: "AC-2: signs in by email or username
  case-insensitively"; "AC-3: unknown account and wrong password both return
  invalid_credentials"; "AC-6: rejects duplicate email and username"; "AC-7:
  sign-up returns a session user"; "AC-11: forced error returns network_error";
  "AC-12: uses 600 ms latency and supports forced unexpected code".
- `auth-context-test.tsx`: "AC-2: sets session after valid sign-in"; "AC-7: sets
  session after sign-up"; "AC-13: sign-out clears user".
- `use-login-form-test.ts` / `use-signup-form-test.ts`: "AC-4: focuses first
  invalid field"; "AC-5: retains input on invalid submit"; "AC-11: exposes pending
  and error states".
- `login-screen-test.tsx`: "AC-1: renders title, labelled fields, submit and
  sign-up link"; "AC-3: shows one generic error banner"; "AC-9: errors are in a
  live region"; "AC-11: disables submit and shows spinner while pending".
- `signup-screen-test.tsx`: "AC-5: shows inline errors and keeps values";
  "AC-6: shows distinct duplicate messages"; "AC-10: renders Persian strings from
  fa dictionary".
- `password-strength-meter-test.tsx`: "AC-8: renders 4 signals, 4 verdicts and 4
  rule rows with text"; "AC-8: does not animate when reduce-motion is enabled".
- `auth-error-banner-test.tsx`: "AC-3/AC-9: announces the error via live region".

Maestro flows (authored in `.maestro/`):

- `auth-sign-in.yaml` — AC-2, AC-12, AC-13. Signs in with the demo email, asserts
  the home greeting and signed-in handle, taps sign out, asserts login is visible
  again. Text regexes cover English and Persian.
- `auth-sign-up-validation.yaml` — AC-1, AC-5, AC-10. Opens sign-up from login,
  enters invalid username/email/password, submits, and asserts the three localized
  inline errors and that the sign-up screen remains.

---

## Tasks (ordered; one concern per commit)

- [ ] Domain types in `src/lib/auth/types.ts`.
- [ ] Pure validation boundary functions (extend `validation.ts` with length caps
      and identifiers).
- [ ] Password strength scoring and rule helpers.
- [ ] Error-code to message/translation mapping + `en`/`fa` strings parity.
- [ ] Deterministic mock fixtures, mock repository (latency, dev error injection,
      forced error factory), provider switch.
- [ ] Session provider/context with password-ref lifecycle and generic errors.
- [ ] `use-login-form` and `use-signup-form` hooks.
- [ ] `auth-shell`, `form-field`, `auth-error-banner`, `password-strength-meter`
      components.
- [ ] Login and sign-up screens; thin route re-exports; confirm `Stack.Protected`
      gate.
- [ ] Semantic `success`/`warning` tokens (already added to `src/global.css`) and
      `app.hesabak` identifiers in `app.json`.
- [ ] Jest unit/component tests per mapping above.
- [ ] Maestro flows per mapping above; run on a development build.

---

## Branch and docs

- Branch: `feature/auth-login-signup`, created from `dev`; PR targets `dev`.
- References: `docs/ARCHITECTURE.md`, `docs/MOCK_DATA.md`, `docs/TESTING.md`,
  `docs/security/01-SECRETS-AND-CONFIG.md`,
  `docs/security/02-AUTH-AND-SESSION.md`,
  `docs/security/05-INPUT-AND-VALIDATION.md`,
  `docs/security/06-PLATFORM-HARDENING.md`,
  `docs/clean-code/06-STYLING-RTL-I18N.md`,
  `docs/clean-code/07-ACCESSIBILITY.md`.
- Open questions: none. The mock defines the contract; the future backend adapts to
  it.
