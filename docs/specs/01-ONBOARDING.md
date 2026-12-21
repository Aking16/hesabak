# Spec 01 — Onboarding

First-run flow that creates the local ledger. Branch:
`feature/onboarding`. Depends on `feature/finance-core` (schema, calendar,
selectors) and `feature/appearance` (theme/font/language switching).

---

## Scope

### In scope

- **Two screens** in order (D43, `DESIGN_SYSTEM.md` §3):
  1. **Preferences** — one screen covering:
     - **Language** — `fa` (فارسی, listed first) or `en`, default from device
       detection (`fa` device → `fa`, else `en`, D39i).
     - **Calendar** — confirm canonical calendar: Jalali (default for `fa`) or
       Gregorian (default for `en`). Meaning is explained in one line
       ("Determines what 'this month' and 'this week' mean").
     - **Currency** — a Toman note (`تومان`), the only currency in v1, with the
       line that Rial display can be enabled later in Settings. No alternative
       currency is offered.
  2. **First account** — display name (optional, trimmed, max 40), account name
     (required), type `cash | bank | card`, opening balance (required integer
     Toman, may be 0 or negative). Primary action starts the ledger.
- Completion writes the ledger with seeded categories and `onboardingComplete:
  true`, then enters the app.
- Resume at the first incomplete screen after an app kill (draft persistence).
- Direction change during onboarding: if the language choice flips RTL-ness,
  show the restart prompt from `specs/02-APPEARANCE.md` (D50,
  `Expo.reloadAppAsync()`); the draft survives the restart.

### Out of scope

- Login / account creation / passwords (D08).
- Demo or sample transactions (ledger starts with zero transactions).
- Multiple accounts during onboarding (second account via Settings → Accounts).
- Choosing Rial, another currency, or encryption.
- A separate welcome/carousel screen (branding lives in the splash/icon, D41).
- Skipping the account screen: the ledger needs one account; every field on
  the Preferences screen has a sensible default (D18).

---

## User stories

- As a first-time user, I want to choose Persian or English, confirm my
  calendar, and see that amounts are in Toman on one short screen.
- As a user, I want to create my main account with its real starting balance so
  the first total is trustworthy.
- As a user interrupted mid-setup, I want to resume where I left off.

---

## Data touched

Writes `LedgerData` via repository `completeOnboarding(input)` plus partial
settings updates per screen where needed for language/theme:

```ts
type OnboardingInput = {
  language: Language;              // 'fa' | 'en'
  calendar: Calendar;              // 'jalali' | 'gregorian'
  profileName: string;             // '' allowed → stored as ''  (trimmed, ≤ 40)
  account: {
    name: string;                  // trimmed, 1–60
    type: AccountType;             // 'cash' | 'bank' | 'card'
    openingBalance: number;        // integer Toman, may be ≤ 0
  };
};
```

Created on completion:

- `ledger`: `schemaVersion: 1`, `profileName`, `calendar`, `currency: 'toman'`,
  `onboardingComplete: true`, timestamps.
- `settings`: `language`, `theme: 'system'`, `fontScale: 'medium'`,
  `currencyDisplay: 'toman'`, `appLockEnabled: false`.
- `accounts`: one account with `archived: false`, `sortOrder: 0`.
- `categories`: all seeded expense and income categories (D39b) with `sortOrder`.
- empty collections for transactions, rules, jobs, hour logs, budgets.
- `transactions: []` — no demo data.

Mock fields consumed: none beyond the above; fixtures cover completed ledger and
each intermediate screen preview.

---

## Screens and flow

- `(onboarding)/preferences` — one scrollable screen with three groups:
  - **Language:** two large options (فارسی first / English) with a check on the
    selected option (not colour-only). Selecting a language applies labels and
    digits live; if it flips direction, show the restart prompt (onboarding may
    continue in the current direction until restart; content is web-safe).
  - **Calendar:** two options Jalali / Gregorian with a sample formatted date in
    the current language (e.g. `۱۴۰۵/۰۸/۲۹` / `2026-11-20`); preselected from
    language at first visit, user may change.
  - **Currency:** Toman note with the Rial-later helper line; no alternative.
  - Primary action **Continue** goes to the account screen.
- `(onboarding)/account` — optional display name, account name, account type
  segmented control (cash/bank/card), opening balance numeric input with Toman
  affordance. Inline validation; primary action ("Start using Hesabak") is
  disabled while saving and shows errors on invalid submit. Back returns to
  Preferences without losing entered values.
- Progress indicator (`1/2`, `2/2`); native stack header with back.
- Draft persistence: each screen stores its partial draft under
  `hesabak:v1:onboarding-draft` (in-memory at minimum, AsyncStorage preferred)
  so an app kill resumes at the first incomplete screen with values prefilled.
  Draft is deleted on completion and contains no sensitive data.

---

## Rules and validations

- All numeric input accepts Persian, Arabic-Indic, or Latin digits, strips
  separators, and must produce a safe integer; decimals/letters rejected with a
  translated error.
- Account name required, trimmed 1–60; type one of the three; opening balance
  required (empty string is invalid), integer, can be negative or zero, within
  safe integer.
- Calendar options supported by the calendar module; no free-form input.
- Categories seeded exactly once; completing onboarding twice is idempotent
  (if ledger already complete, route directly to app).
- `onboardingComplete` is only set after a valid account is created; if the
  write fails, show error and remain on the account screen (no partial
  completion).
- Back navigation never leaves onboarding into the app.
- Currency has no Rial/other option; default Toman, display toggle only later
  (D11, D23).

---

## Acceptance criteria

- **AC-1** *(component)* — Fresh install with no ledger key lands on
  `(onboarding)/preferences`; root never flashes the tab app.
- **AC-2** *(component)* — Language options list فارسی first; default follows
  device detection (`fa` device → `fa`, else `en`); selection applies labels and
  digits immediately and triggers the restart prompt only when direction flips.
- **AC-3** *(unit/component)* — Calendar defaults to Jalali for `fa` and
  Gregorian for `en`, lets the user override before continuing, and the choice
  is written to `ledger.calendar`.
- **AC-4** *(component)* — Preferences shows the Toman note with the Rial-later
  helper and offers no alternative currency; Rial is never an input currency.
- **AC-5** *(unit/component)* — Account screen validates account name, type, and
  opening balance with localized inline errors; invalid submit keeps input and
  does not create a ledger.
- **AC-6** *(unit)* — Completing onboarding writes a ledger with
  `onboardingComplete: true`, one account, all seeded categories, and zero
  transactions.
- **AC-7** *(component)* — Killing the app mid-flow resumes at the first
  incomplete screen with prior selections prefilled; completed onboarding never
  routes back to onboarding.
- **AC-8** *(unit/component)* — 320 pt width, 200% font scale, RTL and LTR, light
  and dark: all labels/buttons visible without clipping; touch targets ≥ 44 pt.
- **AC-9** *(e2e — after flows land)* — Maestro "fresh install → onboarding →
  dashboard" path can be added later; first run is exercised manually until
  then.

---

## Mock fields consumed

Onboarding draft fields: `screen`, `language`, `calendar`, `profileName`,
`accountName`, `accountType`, `openingBalance` (as typed strings for inputs).
Fixtures: `emptyLedgerState`, `seededCategories`, `completedLedgerFixture`.

---

## Edge cases

- Existing corrupt ledger vs missing ledger: corrupt → error screen; missing →
  onboarding.
- Double-tap Continue / Start: disabled while saving, one write.
- Negative zero, leading zeros, spaces, huge values beyond safe integer.
- Persian digit input (`۱۲۳`) and Arabic-Indic digits normalized.
- Empty display name allowed (screen shows neutral greeting «حسابک»); account
  name is not.
- Changing language back on Preferences after a restart prompt was dismissed:
  draft retains all values; restart prompt shown again only if direction flips
  again.
- App killed on the account screen: resume there; app killed after submit
  succeeded: resume in app, not onboarding.
- Locale switch while onboarding: strings update; canonical calendar already
  chosen stays unchanged unless the user changes it in Preferences.
- Zero opening balance is valid (new/empty account).

---

## Test mapping

- calendar/onboarding draft logic: AC-3, AC-5, AC-6 (unit).
- onboarding hooks/screens: AC-1, AC-2, AC-4, AC-7, AC-8 (component).
- repository `completeOnboarding`: AC-6 (unit contract, error path).

---

## Security notes

- Applicable: `docs/security/03-DATA-AT-REST.md` (only profile name + account
  data stored locally; no secrets), `05-INPUT-AND-VALIDATION.md` (numeric
  parsing, length caps), `06-PLATFORM-HARDENING.md` (no permissions added),
  `08-PRIVACY-AND-LOGGING.md` (do not log profile name/balances).
- No network calls, no telemetry.

---

## Tasks

- [x] Onboarding draft state + persistence hook.
- [x] 2 screens (Preferences, First account) + step indicator + validation messages.
- [x] `completeOnboarding` repository mutation + seed categories.
- [x] Root gate wiring (`onboardingComplete`) and resume behavior.
- [x] Tests per mapping.

## References

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md), [`DATA_MODEL.md`](../DATA_MODEL.md),
  [`LOCALIZATION.md`](../LOCALIZATION.md),
  [`DECISIONS.md`](../DECISIONS.md) (D08, D10, D11, D18, D39b, D39i, D43, D50),
  `specs/02-APPEARANCE.md`.
