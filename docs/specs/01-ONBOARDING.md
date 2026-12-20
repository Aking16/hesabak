# Spec 01 — Onboarding

First-run flow that creates the local ledger. Branch:
`feature/onboarding`. Depends on `feature/finance-core` (schema, calendar,
selectors) and `feature/appearance` (theme/font/language switching).

---

## Scope

### In scope

- Four short steps in order:
  1. **Language** — `fa` (default when device language is Persian) or `en`.
  2. **Calendar** — confirm canonical calendar: Jalali (default for `fa`) or
     Gregorian (default for `en`). Meaning is explained in one line
     ("Determines what 'this month' and 'this week' mean").
  3. **Currency** — confirm Toman (`تومان`), the only currency in v1. Shown so
     the user knows all amounts are in Toman; no alternative currency offered.
  4. **Profile + first account** — display name (optional, trimmed, max 40) and
     first account: name (required), type `cash | bank | card`, opening balance
     (required integer Toman, may be 0 or negative).
- Completion writes the ledger with seeded categories and `onboardingComplete:
  true`, then enters the app.
- Resume at first incomplete step after an app kill.

### Out of scope

- Login / account creation / passwords (D08).
- Demo or sample transactions (ledger starts with zero transactions).
- Multiple accounts during onboarding (second account via Settings → Accounts).
- Choosing Rial, another currency, or encryption.
- Skipping steps. Only the currency step is a confirmation with no alternative
  (D18); all steps must be visited.

---

## User stories

- As a first-time user, I want to choose Persian or English immediately so the
  rest of the setup reads in my language and direction.
- As a user, I want to confirm which calendar defines my months and weeks so
  budgets and reports match my life.
- As a user, I want to confirm my currency and create my main account with its
  real starting balance so the first total is trustworthy.
- As a user interrupted mid-setup, I want to resume where I left off.

---

## Data touched

Writes `LedgerData` via repository `completeOnboarding(input)` plus partial
settings updates per step where needed for language/theme:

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
each intermediate step preview.

---

## Screens and flow

- `(onboarding)/language` — two large language options (فارسی / English) with a
  Continue button; current selection highlighted with a check (not colour-only).
  Selecting a language applies it live for labels/digits; if it flips direction,
  show the restart prompt from `specs/02-APPEARANCE.md` (onboarding may continue
  in current direction until relaunch; content direction is web-safe).
- `(onboarding)/calendar` — two options Jalali / Gregorian with a sample
  formatted date in the current language (e.g. `۱۴۰۵/۰۸/۲۹` / `2026-11-20`);
  preselected from language at first visit, user may change; persists the choice
  in onboarding draft state.
- `(onboarding)/currency` — explains Toman as canonical currency and that Rial
  display can be enabled later in Settings; Continue only.
- `(onboarding)/account` — display name (optional), account name, account type
  segmented control (cash/bank/card), opening balance numeric input with Toman
  affordance. Inline validation; submit button "Start using Hesabak" disabled or
  errors shown on invalid submit.
- Progress indicator (step 1/4…4/4); back button returns to prior step without
  losing entered values.
- Draft persistence: each step stores its partial draft (in memory at minimum;
  AsyncStorage draft key `hesabak:v1:onboarding-draft` preferred so an app kill
  resumes). Draft is deleted on completion and contains no sensitive data.

---

## Rules and validations

- All numeric input accepts Persian or Latin digits, strips separators, and must
  produce a safe integer; decimals/letters rejected with translated error.
- Account name required, trimmed 1–60; type one of the three; opening balance
  required (empty string is invalid), integer, can be negative or zero, within
  safe integer.
- Calendar options supported by the calendar module; no free-form input.
- Categories seeded exactly once; completing onboarding twice is idempotent
  (if ledger already complete, route directly to app).
- `onboardingComplete` is only set after a valid account is created; if the
  write fails, show error and remain on step 4 (no partial completion).
- Back navigation never leaves onboarding into the app.
- Currency step has no Rial/other option; default Toman, display toggle only
  later (D11, D23).

---

## Acceptance criteria

- **AC-1** *(component)* — Fresh install with no ledger key lands on step 1;
  root never flashes the tab app.
- **AC-2** *(component)* — Language step offers fa/en, applies labels and digits
  immediately; default follows device detection (`fa` device → `fa`, else `en`).
- **AC-3** *(unit/component)* — Calendar step defaults to Jalali for `fa` and
  Gregorian for `en`, lets the user override before continuing, and the choice
  is written to `ledger.calendar`.
- **AC-4** *(component)* — Currency step confirms Toman and continues with no
  alternative currency; onboarding does not expose Rial as an input currency.
- **AC-5** *(unit/component)* — Account step validates name, type, and opening
  balance with localized inline errors; invalid submit keeps input and does not
  create a ledger.
- **AC-6** *(unit)* — Completing onboarding writes a ledger with
  `onboardingComplete: true`, one account, all seeded categories, and zero
  transactions.
- **AC-7** *(component)* — Killing the app mid-flow resumes at the first
  incomplete step with prior selections prefilled; completed onboarding never
  routes back to onboarding.
- **AC-8** *(unit/component)* — 320 pt width, 200% font scale, RTL and LTR, light
  and dark: all labels/buttons visible without clipping; touch targets ≥ 44 pt.
- **AC-9** *(e2e — after flows land)* — Maestro "fresh install → onboarding →
  dashboard" path can be added later; first run is exercised manually until
  then.

---

## Mock fields consumed

Onboarding draft fields: `step`, `language`, `calendar`, `profileName`,
`accountName`, `accountType`, `openingBalance` (as typed strings for inputs).
Fixtures: `emptyLedgerState`, `seededCategories`, `completedLedgerFixture`.

---

## Edge cases

- Existing corrupt ledger vs missing ledger: corrupt → error screen; missing →
  onboarding.
- Double-tap Continue / Start: disabled while saving, one write.
- Negative zero, leading zeros, spaces, huge values beyond safe integer.
- Persian digit input (`۱۲۳`) and Arabic-Indic digits normalized.
- Empty display name allowed (screen shows neutral greeting); account name is not.
- Back to language after changing it in step 4: direction restart prompt may
  appear; draft retains all values.
- App killed after step 3: resume at step 4; app killed after step 4 submit
  succeeded: resume in app, not onboarding.
- Locale switch while onboarding: strings update; canonical calendar already
  chosen stays unchanged unless user changes it in calendar step.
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

- [ ] Onboarding draft state + persistence hook.
- [ ] 4 step screens + step indicator + validation messages.
- [ ] `completeOnboarding` repository mutation + seed categories.
- [ ] Root gate wiring (`onboardingComplete`) and resume behavior.
- [ ] Tests per mapping.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`LOCALIZATION.md`](../LOCALIZATION.md),
  [`DECISIONS.md`](../DECISIONS.md) (D08, D10, D11, D18, D39b, D39i),
  `specs/02-APPEARANCE.md`.
