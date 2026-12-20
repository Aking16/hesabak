# Spec 06 — Recurring Rules and Debts

Bills, subscriptions, and debts in both directions. Branch: `feature/recurring`.
Depends on transactions (04) and accounts/categories (03).

---

## Scope

### In scope

- One recurring entity with kinds **bill | subscription | debt**, each with:
  - `direction: payable | receivable`
  - `title` (1–60), optional `counterparty` (≤ 60)
  - **required bound account** (`accountId`; active at creation; default first
    active account; mark-paid never asks for an account — D32)
  - optional category (expense category for bills/interest; for receivable
    bill/subscription the created income uses categoryId as income category?)
    **Rule:** bills/subscriptions use an expense category when payable and an
    income category when receivable; debts use an expense category for payable
    interest and an income category for receivable interest.
  - `cadence: daily | weekly | monthly | yearly`, `interval ≥ 1`, `startDate`,
    optional `endDate ≥ startDate`
  - `paused`, `completedAt`, `archived`
  - bills/subscriptions: `amount` (expected per occurrence, integer > 0)
  - debts: `principalTotal` (integer > 0)
- One **current due date** pointer (`currentDueDate`, initialized to
  `startDate`); no backlog. Overdue if `currentDueDate < today`; due if
  `currentDueDate ≤ today`. One item per rule in every due list.
- **Mark paid** flow from rule detail or dashboard:
  - bills/subscriptions payable → creates an `expense` (amount prefilled from
    rule, editable; bound account; category from rule; `recurringId`,
    `occurrenceDate`)
  - bills/subscriptions receivable → creates an `income` (same linkage)
  - debts → creates `debt_payment` with `principal` (≤ remaining, default
    remaining) and `interest` (≥ 0, default 0; at least one > 0); payable =
    money out of account; receivable = money in; interest category from rule
  - settlement date ≤ today (default today), record `occurrenceDate` =
    settled pointer date; advance pointer by `interval × cadence` from the
    settled occurrence (not from settlement date)
  - debt completes when remaining principal = 0 (`completedAt` set; not due)
  - rule completes when `endDate` set and next occurrence after advancing would
    exceed `endDate`
- Pause/resume; paused rules are not due and do not advance. Completion is
  automatic only on debt payoff or end-date passage.
- Edit rule (not retroactive: existing generated transactions unchanged).
- Archive rule with generated history; delete allowed only with no generated
  history.
- Due lists:
  - Expenses tab section: payable bills/subscriptions/debts with status
    (overdue/due soon/upcoming).
  - Incomes tab section: receivable rules.
  - Recurring index screen lists all rules with filters.
- Mark-paid errors roll back entirely (no pointer advance without transaction).

### Out of scope

- Amortization schedules, interest-rate modeling, automatic interest
  calculation.
- Bank auto-pay, push notifications, reminders, background scheduling.
- Editing a rule's cadence retroactively adjusting the pointer beyond
  re-anchoring to `currentDueDate` (editing schedule leaves `currentDueDate`
  unchanged; optionally a "next due date" field lets the user adjust it).
- Multiple accounts per rule, split payments, partial principal with unpaid
  remainder as new rule (payments are partial against same rule).
- Backlog of missed occurrences.
- Calendar exceptions / hijri conversions beyond Jalali/Gregorian.

---

## User stories

- As a user with monthly rent, I want to mark it paid in one tap and see the
  expense counted in my budget.
- As a user who missed two months of a bill, I don't want two overdue alerts; I
  want one due item and to settle one occurrence at a time.
- As someone who lends money to a friend, I want to record what they owe and
  mark partial repayments, distinguishing principal from any interest.
- As a user who is owed a bill reimbursement, I want marking it received to
  create income.

---

## Data touched

`RecurringRule` (see `DATA_MODEL.md`), generated `expense` / `income` /
`debt_payment` transactions, bound `Account`, `Category`.

```ts
type RecurringRuleInput = {
  kind: RecurringKind; direction: RecurringDirection;
  title: string; counterparty: string | null;
  accountId: string; categoryId: string | null;
  amount: number | null;          // bills/subscriptions; null for debt
  principalTotal: number | null;  // debt; null otherwise
  cadence: Cadence; interval: number;
  startDate: DateString; endDate: DateString | null;
  currentDueDate?: DateString;    // optional on edit to re-anchor pointer
};

type SettleRecurringInput = {
  occurrenceDate: DateString;     // must equal rule.currentDueDate
  settledDate: DateString;        // ≤ today, default today
  amount?: number;                // bill/subscription override, integer > 0
  principal?: number;             // debt
  interest?: number;              // debt
  accountId: string;              // must equal rule.accountId (fixed)
  note: string | null;
};
```

Repository: `saveRecurringRule`, `settleRecurringOccurrence`,
`pauseRecurringRule`, `archiveRecurringRule`, `deleteRecurringRule`.
Selectors: `isDue`, `isOverdue`, `dueInNextDays(rules, today, n)`,
`debtRemaining`, `debtsSummary`.

---

## Cadence arithmetic (canonical calendar)

- `daily`: add `interval` days.
- `weekly`: add `interval × 7` days from the occurrence date (week position
  preserved; canonical week boundaries only affect display grouping).
- `monthly`: add `interval` months in the canonical calendar, clamping day to
  month length (e.g. 31 → 30, 29 Esfand → 29/30 depending on leap).
- `yearly`: add `interval` years, clamping day to month length (29 Esfand in
  non-leap year → 29 Esfand? Jalali: 30 Esfand only in leap year → clamp to
  29 Esfand; Gregorian Feb 29 → Feb 28).
- Pointer advances from the settled occurrence date each time, so mark-paid is
  deterministic.
- Paused rules keep their pointer.

---

## Screens

- **Recurring index** (`/recurring`): grouped active rules by kind/direction
  with status chips (overdue, due, upcoming, paused, completed, archived);
  Add rule button.
- **Add/Edit rule form** (`/recurring/new`, from detail): kind segmented
  (Bill/Subscription/Debt), direction segmented (I owe / Owed to me), title,
  counterparty, amount or principal total, account picker (active), category
  picker (kind matching direction, optional), cadence + interval, start date
  (date picker), end date optional, payday-free schedule preview ("next due"
  localized date), pause toggle on edit.
- **Rule detail** (`/recurring/[id]`): summary (amount/principal remaining,
  schedule, account, category, status), Mark paid button (primary when due),
  Pause/Resume, Edit, Archive, Delete only when no generated history; history
  list of generated transactions.
- **Mark paid sheet** (modal route or bottom sheet):
  - Shows occurrence date (localized), fixed account row (no picker, D32),
    settlement date picker (default today, ≤ today),
    amount (bills/subs; prefilled rule amount) or principal + interest fields
    (debts; shows remaining principal; principal capped at remaining),
    category display with archived marker when applicable, note optional.
  - Inline validation, translated errors, confirm button disabled while saving.
  - On success: creates transaction, advances pointer, closes sheet and updates
    lists.
- **Due list widget** shared with dashboard (spec 08): rows with rule title,
  due date/overdue day count, amount, bound account name, Mark paid button.
- **Expenses/Incomes tab sections**: rule entries by direction with quick mark
  paid.

---

## Rules and edge cases

- Required fields: title trimmed 1–60; counterparty optional ≤ 60; account
  active and existing at creation; interval integer ≥ 1; cadence enum; start
  date valid; end date ≥ start date; bill/subscription amount integer > 0; debt
  principalTotal integer > 0; category kind matches direction when set; new
  rule cannot use archived category/account.
- Settlement: `occurrenceDate` must equal current pointer (`optimistic
  concurrency`: if the rule was settled on another screen, reject with a
  "already changed" translated error and refresh).
- Bill/subscription amount override allowed (integer > 0) — rule's stored amount
  is not changed.
- Debt: principal integer ≥ 0 ≤ remaining; interest integer ≥ 0; at least one
  > 0; if principal = remaining then rule completes after posting.
- Settlement date may be earlier than occurrence date (backdated payment) but ≤
  today; pointer advances based on occurrence date.
- Mark-paid transaction's account always the rule's bound account.
- Pausing an overdue rule hides it from due lists until resumed.
- Archiving the bound account pauses active rules (spec 03 warning). Rules
  remain paused after account unarchive.
- Editing `currentDueDate` (re-anchor) is allowed on edit if ≥ today? Allow any
  valid date; it defines the next occurrence pointer. Existing transactions
  untouched.
- Rule with generated history: archive allowed, delete blocked. Rule without
  history: delete allowed (even if paused).
- Archived rules excluded from due lists, included in index's archived section.
- Deleting a generated transaction reverts `currentDueDate` to its
  `occurrenceDate` (D17); if the rule had completed because of that payment
  (debt remaining became 0), clear `completedAt` and `archived`? Only
  `completedAt = null`; restore active (`paused` unchanged) so it is due again.
- A rule whose start date is in the future: not due until `currentDueDate ≤
  today`; appears as upcoming.
- Overdue shows one row (day count positive) not one per missed period.
- Calendar switch impossible after onboarding; cadence uses ledger calendar.
- Moharram/etc not applicable — only Jalali/Gregorian.
- Rapid double-tap Confirm on mark-paid: single mutation (guard with pending
  state + occurrenceDate check).
- Very large interval (e.g. 365 days) accepted (integer ≥ 1) with date overflow
  guarded (if next date beyond supported range, complete rule).

---

## Acceptance criteria

- **AC-1** *(unit)* — Rule validation enforces title/counterparty lengths,
  enum kinds/directions/cadences, interval integer ≥ 1, active bound account,
  amount or principalTotal positive (and null for the other), date ordering,
  and category kind/direction/archived rules.
- **AC-2** *(unit)* — Cadence arithmetic in both calendars covers daily/weekly/
  monthly/yearly with intervals, month-end clamping (Jalali Esfand 29/30, 31st
  months, Gregorian Feb 29) using canonical calendar only.
- **AC-3** *(unit)* — Due computation yields at most one item per non-paused,
  non-completed, non-archived rule; overdue is `currentDueDate < today`; future
  start dates are upcoming; paused rules are excluded.
- **AC-4** *(unit)* — Marking a payable bill paid creates an `expense` with
  bound account, rule category, `recurringId`, `occurrenceDate`, dated
  settlement date, and advances `currentDueDate` by one interval; totals and
  budget spent include it.
- **AC-5** *(unit)* — Marking a receivable bill paid creates an `income` with
  the same linkage; income totals include it.
- **AC-6** *(unit)* — Debt settlement creates a `debt_payment` with validated
  `principal`/`interest` split; principal ≤ remaining; interest entered as
  expense (payable) or income (receivable) only; remaining decreases and rule
  completes at zero.
- **AC-7** *(unit)* — Editing a rule never modifies existing generated
  transactions; deleting a generated transaction reverts the rule pointer to
  that occurrence (and clears debt completion); deleting a rule with history is
  blocked and archiving is allowed.
- **AC-8** *(unit)* — Bound account archive pauses affected rules; settlement
  cannot change the account; mark-paid rejects when `occurrenceDate` no longer
  matches the pointer (stale screen).
- **AC-9** *(component)* — Rule form, rule detail, mark-paid sheet, and due list
  render translated labels, RTL/LTR, 200% font scale, 320 pt width, light/dark,
  with overdue/due/paused/completed states not by colour alone.
- **AC-10** *(component)* — Double-tap confirm produces one transaction and one
  pointer advance; failed write leaves pointer unchanged and shows error.
- **AC-11** *(unit)* — Archived rules are excluded from dues; end-date passage
  completes a rule after its last occurrence; future-dated occurrence is not
  marked due.

---

## Mock fields consumed

Rule fields (all above) + selectors `status`, `nextDueDate`, `debtRemaining`,
`overdueDays`. Generated row fields from `Transaction`. Fixtures: overdue bill,
due-today subscription, weekly debt payable with partial payments, receivable
debt, paused rule, completed rule, archived rule, future-start rule, long
Persian titles/counterparty, bill with 31st monthly cadence across Esfand,
amounts large enough for rial display, rule with generated history and one
without.

---

## Edge cases

- Leap-year Esfand (29 vs 30 days) and Gregorian Feb 29 monthly/yearly cadence.
- Rule created on the last day of month with day 31 → next due clamped.
- End date equal to an occurrence date: that occurrence is valid and due; the
  next one completes the rule.
- Settling on a date earlier than occurrence date; settling overdue occurrence
  only once.
- Bill amount edited at settlement but rule amount unchanged; next occurrence
  prefills original rule amount.
- Debt overpayment attempt (principal > remaining) rejected; principal 0 with
  interest > 0 allowed (interest-only payment); both zero rejected.
- Receivable debt with interest (income) and payable debt with zero interest.
- Deleting a receivable income generated by a receivable bill → rule due again.
- Archived category on rule: settlement keeps archived category marker, allowed.
- Rule account archived while detail screen open → mark-paid fails with
  translated error and refresh.
- Timezone at midnight: "today" from device local date; due computed on
  ledger-calendar day strings.

---

## Security notes

- `03-DATA-AT-REST.md`, `05-INPUT-AND-VALIDATION.md` (int parsing, date
  validation), `08-PRIVACY-AND-LOGGING.md` (counterparty names are personal
  data; do not log).

## Test mapping

- validators + cadence arithmetic + pointer advance: AC-1, AC-2, AC-11 (unit).
- selectors: AC-3, AC-8 (unit).
- repository settlement/delete/archive: AC-4, AC-5, AC-6, AC-7, AC-8, AC-10
  (unit).
- screens/forms/sheets: AC-9, AC-10 (component).

---

## Tasks

- [ ] Rule types/validators and cadence date helpers in `src/lib/finance`.
- [ ] Settlement logic + repository methods + due/remaining selectors.
- [ ] Screens: index, form, detail, mark-paid sheet.
- [ ] Expenses/Incomes tab rule sections + shared due list.
- [ ] Account-archive pause stays consistent with rule status.
- [ ] Translation keys; fixtures; tests per mapping.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
  (D09, D16, D18, D21, D24, D32, D39g), `specs/03`, `specs/04`,
  `specs/07-BUDGETS.md`, `specs/08-DASHBOARD.md`.
