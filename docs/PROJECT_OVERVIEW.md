# Project Overview — Hesabak

Hesabak (حسابک) is a local-first personal finance tracker for Persian- and
English-speaking users. It records **where money is**, **where it came from**,
**where it went**, and **how it compares to a budget** — daily, weekly, and
monthly — on the phone, with no account and no network required.

| Fact | Value |
| --- | --- |
| Platform | Expo SDK 58, React Native 0.88, React 19.3 (iOS, Android; web builds untested) |
| Styling | NativeWind 5 (RC), own primitives in `src/components/ui/`, `@expo/ui` universal controls, semantic tokens in `src/global.css` (mirrored in `src/theme/native-colors.ts`) |
| Routing | Expo Router, file-based, thin routes |
| Backend | none in v1 — AsyncStorage local ledger behind a repository interface |
| Languages | Persian (`fa`, RTL) and English (`en`, LTR) |
| Money | integer Toman (canonical), optional Rial display projection |
| Calendar | one canonical calendar per ledger: Jalali (default for `fa`) or Gregorian |

See [`README.md`](./README.md) for the full document index.

---

## Goals

### Product goals

1. **Answer "how much do I have, and where?" in one screen.** The home tab shows
   total balance, each account's balance, and this period's income and expense.
2. **Make recurring money effortless.** Bills, subscriptions, debts, and salary
   should appear when they are due and become real transactions with one tap.
3. **Keep budgets honest.** Overall and per-category budgets compare against real
   expense transactions in the ledger's canonical calendar week/month.
4. **Work offline, in Persian and English, without an account.** No sign-up, no
   backend, no network permission.
5. **Never show a wrong number.** Every aggregate is computed from the transaction
   list; transfers, adjustments, and debt principal never pollute spending totals.

### Engineering goals

1. Typed domain model in `src/lib/finance/types.ts` — no `any`, no UI imports.
2. One repository interface per concern; the local AsyncStorage store implements
   it in v1, a live backend can replace it without touching screens.
3. Every acceptance criterion has a named Jest test, a manual step, or a Maestro
   flow.
4. No secret, credential, or remote code enters the bundle. See
   [`security/`](./security/).
5. Accessibility is a merge gate: labels/roles, 200% text scale, AA contrast,
   screen-reader pass per feature.
6. The diff stays small: feature folders, thin routes, one concern per commit.

---

## Target user

- A salaried or self-employed person in Iran (or a Persian speaker elsewhere) who
  currently tracks money in a notes app or spreadsheet.
- Uses one main currency (Toman) and has one or more accounts: cash, bank, card.
- Has regular bills/subscriptions, may owe or be owed money, and may hold more
  than one job (e.g. a monthly salary plus hourly freelance work).
- Switches between Persian and English, or uses apps in English on an Iranian
  phone; expects Persian digits and Jalali dates in Persian mode.
- Uses a phone one-handed; needs large text, dark mode, and a lock when the phone
  is handed to someone else.

---

## Product pillars (features)

| Pillar | What it does | Specs |
| --- | --- | --- |
| **1. Core ledger** | accounts, opening balances, categories, typed transactions | `03`, `04` |
| **2. Incomes & jobs** | hourly, weekly, monthly, project jobs; auto salary; hour logging | `05` |
| **3. Recurring & debts** | bills, subscriptions, debts in both directions, mark paid | `06` |
| **4. Budgets & insight** | overall and category budgets; dashboard; analysis charts; export | `07`, `08`, `09`, `11` |

Plus cross-cutting: onboarding (`01`), appearance/localization (`02`),
settings (`10`), accessibility and tests (`12`).

---

## Scope (v1)

### In scope

- Onboarding: language, canonical calendar, currency confirmation, display name,
  first account with opening balance.
- Accounts: cash / bank / card, opening balances, negative balances shown,
  archive instead of delete.
- Categories: seeded bilingual defaults plus custom categories; expense and income
  sets; archive never delete.
- Transactions: expense, income, transfer (two linked legs), adjustment,
  debt payment (principal + interest).
- Jobs: multiple concurrent jobs, income kinds hourly / weekly / monthly /
  project; auto-posted salary idempotent per period; hourly hour logs; project
  partial payments until completed.
- Recurring: bill, subscription, debt (payable / receivable), cadences
  daily/weekly/monthly/yearly with interval, pause, end date, one due item per
  rule, mark-paid generates a transaction.
- Budgets: overall and optional per-category, daily/weekly/monthly periods in the
  canonical calendar, no rollover, visual over-budget state only.
- Dashboard: the agreed list in [`specs/08-DASHBOARD.md`](./specs/08-DASHBOARD.md).
- Analysis: 6-period income vs expense chart and category breakdown using
  `react-native-chart-kit` v2.
- Settings: profile name, theme (system/light/dark), font size
  (small/medium/large), language, Rial display toggle, app lock, accounts,
  categories, export.
- Export: JSON full backup + CSV transactions via the share sheet.
- App lock: biometrics or device passcode on cold start and after 60 seconds in
  the background; can be disabled in settings.
- Persian and English UI, Jalali and Gregorian canonical calendars, Persian and
  Latin digits.

### Out of scope (v1)

- Login, sign-up, passwords, password reset, social auth. Auth screens stay in the
  repo unmounted for the future backend; no login gate in v1.
- Backend, cloud sync, multi-device, accounts/identity.
- Multiple currencies or exchange rates. Mixed currencies are rejected.
- Real `.xlsx`/Excel writer. CSV is the spreadsheet format.
- Import/restore UI. JSON is export-only.
- Receipt photos, camera, file picker, attachments.
- Push notifications, reminders, local scheduled notifications.
- Bank integration, SMS parsing, split expenses.
- Accounts of type savings, dedicated savings goals, loans with amortization
  schedules, interest-rate calculations.
- Web feature work and Playwright tests. Web build is kept working but untested.
- Charts on the dashboard, pie/donut charts, and chart gesture interaction beyond
  the library defaults.
- Deleting users, category hard-delete, transaction soft delete/undo history.

---

## Product principles

1. **The transaction is the single source of truth.** Every number is derived from
   transactions; nothing stores a running total. Editing or deleting a transaction
   recomputes everything.
2. **Excluded types never pollute totals.** Transfers, adjustments, and debt
   principal move balance only. Only expense transactions, income transactions,
   and debt interest enter income/expense/budget/analysis.
3. **The canonical calendar is fixed per ledger.** Switching language changes
   labels and digits, never period boundaries or totals.
4. **Inputs are Toman; display can be Rial.** Canonical storage is integer Toman.
   Rial is `value × 10` display only.
5. **Money never requires a network.** All reads and writes are local. There are no
   secrets and no remote code.
6. **Local data is protected by a lock, not encryption.** Plaintext AsyncStorage is
   an accepted v1 risk documented in
   [`security/03-DATA-AT-REST.md`](./security/03-DATA-AT-REST.md); encryption
   arrives with the backend key story.
7. **Bilingual by construction.** No user-facing literal in a component; every
   string is a translation key present in both dictionaries.
8. **Mobile first, accessible by default.** Touch targets ≥ 44 pt, text scales to
   200% without clipping, contrast passes AA, meaning is never colour-only.

---

## Success criteria

- A new user can complete onboarding and record their first expense in under one
  minute.
- Dashboard totals equal the hand-computed sum of fixture transactions (verified by
  unit tests), including with transfers, adjustments, and debt interest present.
- Opening the app on a payday auto-posts exactly one salary per job per period,
  even across repeated opens and after deleting a posted salary.
- Recurring rules never show more than one overdue item; marking paid creates a
  transaction and advances the rule once.
- A transfer appears in both account histories and changes no income, expense,
  budget, or chart total.
- Switching `fa` ↔ `en` changes labels and digits but leaves every total and
  budget status identical; direction change prompts to restart.
- Export produces a valid JSON backup and a UTF-8 CSV that Excel opens with Persian
  text intact.
- Jest suite green, typecheck and lint clean, `expo-doctor` clean, three Maestro
  flows green on a development build.

---

## Current state of the repo

| Item | Status |
| --- | --- |
| Thin routes, feature-based auth, mock auth repository | done |
| i18n foundation (fa/en dictionaries, provider, formatters, tests) | done (calendar refactor pending — see `LOCALIZATION.md`) |
| Jest 30 + jest-expo + RNTL 14, 26 passing tests | done |
| ESLint, typecheck, `expo-doctor` 20/20 | done |
| Finance specs, data model, roadmap | this docs set |
| Onboarding, finance core, transactions, jobs, recurring, budgets, dashboard, analysis, settings, export | not started |
| Git commits | none yet (unborn `dev`; see `ROADMAP.md`) |
