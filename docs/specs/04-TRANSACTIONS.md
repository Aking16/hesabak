# Spec 04 — Transactions, Transfers, Adjustments, Date Picker

The money-movement core. Branch: `feature/transactions`. Depends on
`finance-core` (step 2) and onboarding (step 3).

---

## Scope

### In scope

- **Expense** transaction: amount, account, expense category (optional),
  date ≤ today, note (optional).
- **Income** transaction: amount, account, income category (optional), date ≤
  today, note.
- **Transfer** between two different active accounts: amount, source account,
  destination account, date ≤ today, note. Creates two linked legs sharing a
  `transferId`; both excluded from income, expense, net, budgets, and category
  analysis.
- **Adjustment**: signed integer amount on one account, date ≤ today, note.
  Created from account detail; excluded from totals and analysis.
- Transaction lists:
  - Expenses tab: expense transactions + payable debt interest? Show expense
    and debt_payment interest under Expenses list (rule-generated rows show
    `debt_payment` with interest/principal split); include filters by account,
    category, period (day/week/month in canonical calendar).
  - Incomes tab: income transactions (manual, salary, project, hourly,
    receivable) with filters similarly.
- Detail/edit/delete:
  - Edit any transaction (recomputes all selectors); editing a transfer leg
    edits the pair; editing a recurring-generated transaction keeps its
    `recurringId`/`occurrenceDate`.
  - Delete is permanent after a confirmation dialog. Deleting a transfer leg
    deletes both legs. Deleting a recurring-generated transaction reverts the
    rule's `currentDueDate` to that occurrence. Deleting an auto-posted salary
    keeps `periodKey` in `job.postedPeriodKeys` (no re-post).
- Shared **calendar-aware date picker** modal (Jalali or Gregorian, locale
  labels/digits), no third-party picker.
- Numeric money input helper: accepts Persian/Latin/Arabic-Indic digits, strips
  grouping, rejects decimals; outputs integer Toman.

### Out of scope

- Future-dated transactions (D33).
- Soft delete, undo history, audit log (D17).
- Receipts, attachments, camera, file picker, tags, split transactions.
- Multi-currency, Rial input.
- Export (spec 11) and charts (spec 09).

---

## User stories

- As a user, I want to record spending in seconds with the right account and
  category.
- As a user moving money between my own accounts, I want both account balances
  updated without that showing as income or spending.
- As a user whose balance is wrong, I want to correct one account with an
  adjustment that doesn't distort my spending report.
- As a user, I want to back-date a missed expense but never accidentally record
  a future one.
- As a Jalali-calendar user, I want a date picker with Persian months and
  digits.

---

## Data touched

Uses `Transaction` union, `Account`, `Category`, `RecurringRule`, `Job`
(`DATA_MODEL.md`). Input types:

```ts
type ExpenseInput = {
  type: 'expense'; amount: number; accountId: string;
  categoryId: string | null; date: DateString; note: string | null;
};
type IncomeInput = {
  type: 'income'; amount: number; accountId: string;
  categoryId: string | null; date: DateString; note: string | null;
};
type TransferInput = {
  fromAccountId: string; toAccountId: string; amount: number;
  date: DateString; note: string | null;
};
type AdjustmentInput = {
  type: 'adjustment'; amount: number; accountId: string;
  date: DateString; note: string | null;
};
```

Repository: `saveTransaction`, `saveTransfer`, `deleteTransaction`. Selectors
feed `periodTotals`, `account balance`, lists, budget usage, charts.

---

## Screens

- **Add/Edit transaction** (`/transactions/new?kind=…`, `/transactions/[id]`):
  - Type switch on create when opened from generic quick-add: Expense / Income
    / Transfer. Adjustment only from account detail.
  - Amount field (large, autofocus on create, Toman suffix, numeric keypad).
  - Account picker (active accounts only; archived hidden; empty disabled).
  - Category picker (active categories of matching kind; optional "No
    category"; archived category retained only when editing an existing value).
  - Date field opens the date-picker modal; default today; future dates
    disabled in the picker and rejected at validation.
  - Note field optional (max 280), multiline.
  - Save button disabled while pending; localized inline errors; delete button
    in edit mode with confirmation.
- **Date picker modal** (shared component): header with selected date preview
  in locale + calendar; three `@expo/ui` pickers (year / month / day) populated
  from calendar helpers; month/day ranges update with year; "Today" and
  "Cancel"/"Done" actions; max selectable day = today.
- **Transaction lists** (Expenses tab / Incomes tab sections): grouped by
  localized day headers, rows showing category/title, account name, formatted
  amount with sign and semantic colour plus sign cue, note preview; tap opens
  detail/edit; period switcher (day/week/month with prev/next) using canonical
  calendar; empty/loading/error states; filter by account and category.
- **Account history** (in spec 03) reuses the same row + edit route.
- **Delete confirmation**: names the transaction and explains side effects
  ("This will return the recurring item to due" / "Both transfer entries will
  be deleted" / "The salary for this period will not be re-posted").

---

## Rules and edge cases

- **Amount:** integer > 0 for expense/income/transfer; adjustment non-zero
  signed. Max `Number.MAX_SAFE_INTEGER` (practically cap input length, show
  translated error when exceeded).
- **Date:** valid `YYYY-MM-DD` in the ledger's canonical calendar selection;
  cannot be after today in ledger calendar. Date picker clamps.
- **Account:** must be active and exist. Transfer source ≠ destination; both
  active; creates both legs atomically or neither.
- **Category:** optional; if set must be active and correct kind on create; on
  edit, keeping an existing archived category is allowed, choosing another
  archived one is not. Clearing a category is allowed.
- **Transfer legs:** same amount/date/note? Editing a leg's note updates both
  legs' notes; each row displays account-specific direction (`out`/`in`).
  Editing amount/date/accounts updates both. Deleting the transaction from
  either account deletes both rows.
- **Adjustments:** positive increases balance; negative decreases; excluded from
  income/expense/budget/analysis; visible in account history marked as
  adjustment.
- **Recurring-generated transactions:** show a source link to the rule; edit
  allowed (amount/category/account) without unlinking; delete reverts rule to
  the occurrence due (spec 06).
- **Salary/project/hourly links:** deleting auto salary removes income and keeps
  posted memory; editing auto salary keeps `jobId`+`periodKey`; project postings
  cannot exceed job total (validated at posting time in spec 05, editing uses
  same rule).
- **Notes:** trimmed; empty → `null`; max 280 chars.
- **Double save / rapid taps:** pending guard; one mutation per submit; on error
  keep form values and show translated error.
- **Edit of deleted/invalid id:** show not-found state with back action.
- **Deleting a transaction referenced by an open screen:** navigation returns to
  the list; lists refresh via repository state.

---

## Acceptance criteria

- **AC-1** *(unit/component)* — Expense and income forms validate amount
  (integer > 0), account (active), category (optional, matching kind), date
  (≤ today), note (≤ 280); invalid submit shows translated inline errors and
  retains input.
- **AC-2** *(unit)* — Creating an expense or income writes the transaction and
  selectors recompute period totals and account balance immediately.
- **AC-3** *(unit/component)* — Transfer requires two different active accounts
  and creates exactly two legs with shared `transferId`, opposite directions,
  equal amount/date; editing or deleting either leg changes/deletes both.
- **AC-4** *(unit)* — Transfer legs and adjustments never change income,
  expense, net, budget spent, or category breakdown; they do change the
  affected account balances.
- **AC-5** *(unit/component)* — Adjustment requires non-zero signed integer and
  is creatable only from account context; it appears in account history.
- **AC-6** *(unit/component)* — Future dates cannot be selected in the picker
  and are rejected by validation for create and edit.
- **AC-7** *(unit/component)* — Date picker renders Jalali months/days when the
  ledger calendar is `jalali` and Gregorian when `gregorian`, with locale digits
  and labels; changing year updates leap-month day count and clamps day.
- **AC-8** *(component)* — Lists render grouped by day, newest first, with
  localized dates, formatted amounts (Toman or Rial display), sign cues not
  colour-only, and loading/empty/error states.
- **AC-9** *(unit/component)* — Delete asks for confirmation; confirming deletes
  the transaction permanently; deleting a recurring-generated transaction
  reverts the rule due date; deleting an auto salary does not cause re-post on
  next load; deleting a transfer deletes both legs.
- **AC-10** *(unit/component)* — Money input normalizes Persian and Latin
  digits, rejects decimals/non-numeric safely, and outputs an integer Toman.
- **AC-11** *(component/manual)* — All strings translated, RTL and LTR layouts,
  200% font scale, 320 pt width, light/dark pass; touch targets ≥ 44 pt.
- **AC-12** *(e2e — authored after this branch)* — `.maestro/add-expense.yaml`
  records an expense and sees the dashboard total update on a development
  build.

---

## Mock fields consumed

Transaction row: `id`, `type`, `date`, `amount`, `principal`, `interest`,
`accountId`, `categoryId`, `note`, `transferId`, `direction`, `recurringId`,
`occurrenceDate`, `jobId`, `periodKey`, `hourLogId`. Fixtures: populated mixed
ledger, empty, long Persian/Arabic notes (276–280 chars), negative account,
large amounts, transfer pair, adjustment, recurring-generated and salary-linked
records, RTL strings.

---

## Edge cases

- Editing a transaction to move it to another account changes both account
  balances.
- Transfer to the same account blocked both in UI and validator.
- Archived account/category on an existing transaction (edit shows marker,
  cannot select archived alternatives).
- Zero/blank/negative/over-long amount input; Persian digits; pasted separators.
- 29Esfand / leap-year Jalali date; Gregorian Feb 29; day 31 in 30-day Jalali
  month clamped in picker.
- Note with ZWNJ and emoji; note exactly 280 vs 281.
- Delete while another list screen is mounted; back stack stays valid.
- Saving income with auto-posted salary in same period manually is allowed
  (manual income has no `jobId`/`periodKey`; no idempotency conflict).
- Editing a debt_payment or salary from the generic edit route opens the
  matching source screen? — Keep generic edit for fields allowed; debt repayment
  editing uses the same transaction edit restricted to amount/date/note/account
  and preserves principal/interest split; delete follows rule-revert behavior.

---

## Security notes

- `03-DATA-AT-REST.md`, `05-INPUT-AND-VALIDATION.md` (normalize numbers and
  strings; cap lengths), `08-PRIVACY-AND-LOGGING.md` (no balance logging).

## Test mapping

- validators/money parser: AC-1, AC-5, AC-6, AC-10 (unit).
- selectors with mixed fixtures: AC-2, AC-4 (unit).
- repository transfer/salary/delete behavior: AC-3, AC-9 (unit).
- date picker component: AC-7 (unit/component).
- forms/list screens: AC-1, AC-8, AC-11 (component).
- Maestro: AC-12 (authored here, run on dev build).

---

## Tasks

- [ ] Transaction input schemas + money parser/normalizer helpers.
- [ ] Repository save/delete for expense, income, adjustment, transfer pair.
- [ ] Shared date picker modal + calendar helpers usage.
- [ ] Forms/hooks + screens/routes for create/edit; delete confirm dialog.
- [ ] Lists with grouping/filtering/period switcher.
- [ ] Translation keys; fixtures; tests per mapping.
- [ ] Author Maestro `add-expense` flow.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`LOCALIZATION.md`](../LOCALIZATION.md),
  [`DECISIONS.md`](../DECISIONS.md) (D05, D13, D17, D23, D27, D33, D38),
  `specs/03`, `specs/06`, `specs/08`.
