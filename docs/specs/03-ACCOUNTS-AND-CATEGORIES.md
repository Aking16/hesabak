# Spec 03 — Accounts and Categories

Account lifecycle and category management. Branch: `feature/finance-core`
(data layer + these screens). Depends on `DATA_MODEL.md` invariants.

---

## Scope

### In scope

**Accounts**

- List active and archived accounts (Settings → Accounts).
- Add account: name, type (`cash | bank | card`), opening balance (required
  integer Toman, may be zero or negative).
- Account detail: balance, opening balance, transaction history (all types,
  date desc), actions: rename/change type, edit opening balance (only while the
  account has zero transactions), add adjustment, archive, delete (only while
  zero transactions), unarchive.
- Archived section: archived accounts with badge, history still viewable, can
  be unarchived.
- Bound recurring rules and jobs: when archiving an account that has active
  rules (`paused = false`, `completedAt = null`) or active jobs
  (`active = true`), warn and pause those rules / jobs automatically; list all
  affected items in the confirmation.
- Negative balance shown distinctly: signed numeric label, translated "negative
  balance" marker, and a non-colour cue (icon/prefix), not colour alone.

**Categories**

- Lists for expense and income separately (segment control).
- Seeded categories shown translated via `nameKey`; custom categories show
  typed `name` as entered.
- Add custom category: kind (current segment), name, icon and color from a
  small preset palette.
- Edit custom category name/icon/color; seeded categories not editable.
- Archive category with confirmation explaining history is kept, it disappears
  from pickers, existing budgets/rules keep working with an "archived" marker,
  and new budgets cannot target it. Unarchive restores it to pickers.
- No delete for any category.

### Out of scope

- Account transfers (spec 04), transaction CRUD (04), budgets (07), export (11).
- Deleting categories, merging categories, reordering categories.
- Savings accounts, credit limits, statements, bank sync, IBAN/card numbers.
- Category icons shipped as image files (use a bundled icon set / symbol map
  already in the app; exact icon assets decided at implementation without new
  CDN/font dependencies).

---

## User stories

- As a user with cash and a bank card, I want separate accounts with my real
  starting balances so each balance is meaningful.
- As a user whose bank account went negative, I want to see the negative
  balance clearly, not have it blocked.
- As a user, I want an old account hidden from pickers without losing its
  history.
- As a Persian or English speaker, I want built-in categories to follow my
  language, and my own categories to keep exactly the words I typed.

---

## Data touched

```ts
type AccountInput = { name: string; type: AccountType; openingBalance: number };
type CategoryInput = {
  kind: CategoryKind;
  name: string;
  nameKey?: never;            // custom only
  color: string;
  icon: string;
};
```

Repository methods: `saveAccount`, `archiveAccount`, `deleteAccount`,
`updateOpeningBalance`, `saveCategory`, `archiveCategory` (see `DATA_MODEL.md`).

Derived values consumed: account balance, total balance (active only),
transaction count per account, active bound rules per account, usage counts for
categories (historical transactions, active budgets/rules).

---

## Screens

- **Accounts list** (`/accounts`): active section (name, type icon/label,
  formatted balance; negative distinct), archived section collapsed/expanded;
  "Add account" button. Empty active state impossible after onboarding (last
  active cannot be archived/deleted) but render an error-safe empty state if
  data is corrupt.
- **Account detail** (`/accounts/[id]`): header with balance and type; opening
  balance row with lock hint once transactions exist; history list grouped by
  date (uses transaction row component from spec 04); action row (Adjustment,
  Edit, Archive/Unarchive, Delete when eligible).
- **Add/Edit account form**: name field, type segmented control, opening balance
  numeric field with Toman label, inline validation, save button. Opening
  balance field hidden/disabled on edit if account has transactions, with
  explanatory text.
- **Categories screen** (`/categories`): segment Expense/Income; list rows with
  icon, colour swatch, translated or literal name, archived marker; actions
  edit (custom only) / archive-toggle; Add button. Archived rows stay visible
  in a separate archived subsection.
- **Add/Edit category form**: name, icon grid preset, color preset grid; save.
  Validation 1–40 chars.

---

## Rules and edge cases

- Opening balance: integer safe number, may be negative or zero, required at
  creation; editable only right after creation / while zero transactions (all
  types count, including transfer legs and adjustments).
- Last active account cannot be archived or deleted; translated error.
- Account with ≥ 1 transaction: archive only; no delete; no opening-balance
  edit once a transaction exists (use adjustment).
- Deleting an empty account removes it; never possible for the last active.
- Archiving an account with active bound rules: confirmation lists the rules;
  on confirm, archive the account and set `paused: true` on those rules. The
  rules do not auto-resume on unarchive (user resumes manually).
- Unarchiving makes the account selectable again; archived history remains.
- Archived accounts are excluded from total balance and from all pickers for
  new transactions, transfers, rules, jobs, budgets.
- Account rename 1–60 chars; type can change only between cash/bank/card
  without affecting history.
- Category name trimmed 1–40, no uniqueness requirement hard-blocking (warn on
  duplicate? keep simple: duplicate allowed but allowed; not an error).
- Seeded categories use `nameKey` (translated dynamically); custom never
  translated even if it looks like a seeded name.
- Archived categories: hidden from pickers; editing an existing transaction
  that references one keeps the archived value selectable/displayed with marker,
  but cannot be chosen for a new transaction/budget/rule/job.
- Category archive doesn't modify historical transactions, existing budgets,
  rules, or jobs; those display the archived marker.
- Unarchive returns category to pickers and new budget selection.

---

## Acceptance criteria

- **AC-1** *(unit)* — Creating an account validates name (1–60), type enum, and
  opening balance (required safe integer, negative allowed); invalid input
  returns typed errors and creates nothing.
- **AC-2** *(unit)* — Account balance selector equals opening balance plus
  inflows minus outflows across all transaction types; total balance sums only
  active accounts.
- **AC-3** *(component)* — Account list renders active and archived sections,
  shows negative balances distinctly with a non-colour cue, and archived
  accounts are absent from new-transaction pickers.
- **AC-4** *(unit/component)* — Opening balance is editable only while the
  account has zero transactions; once a transaction exists the control is
  disabled with explanation.
- **AC-5** *(unit/component)* — Deleting an account is allowed only when it has
  no transactions and is not the last active account; archiving the last active
  account is blocked with a translated error.
- **AC-6** *(unit/component)* — Archiving an account with active bound rules or
  active jobs shows the affected items, archives the account, pauses those
  rules, and sets those jobs inactive; unarchiving resumes neither.
- **AC-7** *(component)* — Categories screen separates expense and income lists,
  translates seeded names live on language switch, and shows custom names
  verbatim.
- **AC-8** *(unit/component)* — Custom category validates 1–40 chars and stores
  `name` with `nameKey: null`; seeded categories show `nameKey` and are not
  editable.
- **AC-9** *(unit/component)* — Archiving a category hides it from new pickers,
  keeps it on historical transactions and existing budgets/rules with an
  archived marker, and blocks creating a new budget for it; unarchive reverses
  picker visibility.
- **AC-10** *(component)* — All strings translated (fa/en), RTL/LTR layouts, 200%
  font scale, and 320 pt width pass without clipping; touch targets ≥ 44 pt.

---

## Mock fields consumed

Account rows: `id`, `name`, `type`, `openingBalance`, `archived`, `sortOrder`,
computed `balance`, computed `transactionCount`. Category rows: `id`, `kind`,
`nameKey`, `name`, `color`, `icon`, `archived`, computed usage counts. Fixtures:
accounts (positive/negative/zero/archived), categories (seeded + custom +
archived), long Persian/Arabic names, big balances.

---

## Edge cases

- Persian/Latin digits and negative sign in opening balance input; empty input
  rejected; whitespace trimmed.
- Zero balance and negative opening balance displays.
- Renaming an account to a very long Persian name (wrap, ellipsis in lists).
- Double-tap save (guard pending).
- Archive confirm dismissed → nothing changes.
- Account with only a transfer leg counts as "has transactions".
- Custom category with same text as seeded one (allowed; separate ids).
- Archived category used by a budget edited later: picker shows marker; budget
  can keep it but cannot switch to another archived one.
- Failed write rolls back UI and shows translated error.

---

## Security notes

- `03-DATA-AT-REST.md` (financial data in AsyncStorage accepted risk; no
  sensitive identifiers like IBAN/card numbers), `05-INPUT-AND-VALIDATION.md`
  (numeric/string validation), `08-PRIVACY-AND-LOGGING.md` (never log balances
  or names).

## Test mapping

- validators + repository mutations: AC-1, AC-4, AC-5, AC-6, AC-8, AC-9 (unit).
- selectors: AC-2 (unit).
- accounts screens + forms: AC-3, AC-4, AC-5, AC-6, AC-10 (component).
- categories screens: AC-7, AC-8, AC-9, AC-10 (component).

---

## Tasks

- [x] Account/category types and validators in `src/lib/finance`.
- [x] Repository mutations + invariants + selectors.
- [x] Accounts screens/routes + forms + archive warning dialog.
- [x] Categories screen/route + custom form + archive/unarchive.
- [x] Translation keys; fixtures; tests per mapping.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`GLOSSARY.md`](../GLOSSARY.md),
  [`DECISIONS.md`](../DECISIONS.md) (D07, D14, D15, D25, D32, D34, D38, D39a,
  D39b), `specs/04-TRANSACTIONS.md`.
