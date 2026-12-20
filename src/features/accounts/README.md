# Accounts Feature

Accounts list, account detail, and add/edit/archive/delete flows from
`docs/specs/03-ACCOUNTS-AND-CATEGORIES.md` (branch `feature/finance-core`).

## Scope

### In scope

- **Accounts list (`/accounts`):** active section with name, type icon/label,
  formatted balance, and total balance (active accounts only); a separate
  collapsible archived section (expanded by default) with an archived
  badge/icon; an **Add account** button and an error-safe empty state.
- **Negative balances:** rendered by `AccountBalanceDisplay` with a signed
  numeric value (`−` prefix), a warning icon (non-colour cue), and the
  translated `accounts.negativeBalance` marker. Colours are never the only
  signal.
- **Add/Edit account form:** name (trimmed, 1–60), type segmented control
  (`cash | bank | card`), and opening balance via `AmountInput` with a Toman
  suffix. The opening balance accepts Persian/Arabic-Indic/Latin digits and
  separators, may be zero or negative, and is required on creation. Inline
  validation appears live after the first submit attempt; double submits are
  blocked while pending.
- **Account detail (`/accounts/[id]`):** header with type icon/label and
  balance; opening balance row with a lock hint once any transaction exists;
  transaction history of all types grouped by date descending (formatted with
  the ledger calendar); action row with Edit, Archive (active), Unarchive
  (archived), and Delete (only when eligible).
- **Archive account:** confirmation sheet lists active bound recurring rules
  and active bound jobs. On confirm the repository archives the account, pauses
  those rules, and sets those jobs inactive. Unarchiving does not resume them
  and the UI explains that.
- **Delete account:** only for an account with zero transactions that is not the
  last active account and is not referenced by a rule or job. Confirmation sheet
  surfaces typed repository errors (e.g. `last_active_account`,
  `account_has_transactions`, `account_in_use`) translated.
- **Opening balance lock:** edit form disables the opening balance field and
  replaces the helper with `accounts.form.openingBalanceLocked` once a
  transaction exists.

### Out of scope / deferred

- **Add adjustment:** adjustment transactions belong to spec 04
  (`feature/transactions`). The detail screen renders a disabled Adjustment
  button with `accounts.adjustment.unavailable` instead of inventing repository
  methods.
- Archived accounts are excluded from new-transaction/transfer/rule/job/budget
  pickers via the shared `getActiveAccounts` selector; picker screens themselves
  arrive with those specs.
- No form routes were added: `docs/specs/00-SCREEN-MAP.md` only registers
  `/accounts` and `/accounts/[id]`, so forms open in an in-screen
  `AppBottomSheet`.

## Architecture

```
src/features/accounts/
  components/
    account-meta.ts             account type options, label keys, icon pairs
    account-balance.tsx         signed balance + negative marker/icon (Rial-aware)
    account-row.tsx             list row with type tile, balance, archived badge
    account-transaction-row.tsx history row with category/type title, signed amount
    account-form.tsx            name, type segment, opening balance (lock-aware)
    archive-account-sheet.tsx   confirmation listing bound rules and jobs
    delete-account-sheet.tsx    delete confirmation with error mapping
  hooks/
    use-accounts-overview.ts    active/archived rows, total, error/status
    use-account-detail.ts       account, balance, grouped history, bound items, eligibility
    use-account-form.ts         local form state, validation, submit guard
    use-account-commands.ts     ledger mutation wrappers
  screens/
    accounts-screen.tsx         `/accounts`
    account-detail-screen.tsx   `/accounts/[id]`
  README.md

src/app/accounts/index.tsx      thin route re-export
src/app/accounts/[id].tsx       thin route reading `id` and rendering detail
```

Dependency direction: `screens → components → hooks → src/lib/finance` (ledger
context/selectors/repository). Components never fetch data. All strings use
`t(...)` keys from `src/lib/i18n/{en,fa}.ts`; no hex colours or hardcoded copy.

### Mock fields consumed

Account list/detail: `id`, `name`, `type`, `openingBalance`, `archived`,
`sortOrder`; computed `balance`, computed `transactionCount`. Detail also reads
`calendar` (ledger), `transactions` (all types, grouped by `date`), category
`nameKey`/`name`/`archived` for row titles/markers, and active bound
`recurringRules`/`jobs` for archive confirmation. Fixtures with negative / zero /
large balances, archived accounts, and long Persian names live in
`src/lib/finance/mock/fixtures.ts`.

## Acceptance criteria mapping

| AC | Implementation | Tests |
| --- | --- | --- |
| AC-1 | validators + repository `saveAccount` | `schemas/__tests__/validators-test.ts` (AC-1), `async-storage-finance-repository-test.ts` (AC-1), component form validation in `accounts-screen-test.tsx` |
| AC-2 | balance/total selectors | `selectors/__tests__/selectors-test.ts` (AC-2) |
| AC-3 | accounts list sections, negative display, active-only picker selector | `accounts-screen-test.tsx` (AC-3), selectors test active list excludes archived |
| AC-4 | opening balance lock in edit form/detail | repository test (AC-4), `accounts-screen-test.tsx` (AC-4) |
| AC-5 | delete eligibility, last active block | repository test (AC-5), `accounts-screen-test.tsx` (AC-5) |
| AC-6 | archive sheet lists bound items, pauses rules/deactivates jobs, no resume on unarchive | repository test (AC-6), `accounts-screen-test.tsx` (AC-6) |
| AC-10 | fa/en copy, RTL/LTR, large font scale, 320pt width, ≥44pt targets | `accounts-screen-test.tsx` (AC-10) + manual checklist below |

## Manual checks

- Switch language between English and Persian in Settings; all accounts
  strings and seeded category titles in history follow the language, numbers
  use locale digits, and layout mirrors (RTL/LTR).
- Set OS/app font scale to 200% and narrow width to 320 pt; verify account rows,
  balance markers, form fields, sheets, and action buttons wrap without
  clipping and touch targets remain ≥44 pt.
- Add an account with a negative opening balance in Persian digits (`−۲۵۰۰۰۰`),
  verify warning icon + signed value + translated "Negative balance" marker.
- Add a zero-transaction account, edit its opening balance, verify it becomes
  locked after adding any transaction (including a transfer leg).
- Archive an account with active rules/jobs, confirm the sheet lists them, then
  unarchive and verify rules stay paused and jobs inactive.
- Force a failed write (`failNextMutation`) and verify the translated error
  appears and the stored ledger/UI stay unchanged.
