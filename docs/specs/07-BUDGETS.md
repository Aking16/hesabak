# Spec 07 — Budgets

Spending limits per period. Branch: `feature/budgets`. Depends on finance core,
transactions, and categories.

---

## Scope

### In scope

- Budget types:
  - **Overall** (one per period type) and **per-category** (optional, expense
    categories only).
  - Period types: `daily | weekly | monthly` in the ledger's canonical
    calendar (Jalali week starts Saturday, Gregorian week starts Monday).
  - Amount: integer Toman > 0.
- Create/edit/archive/unarchive budgets from `/budgets`.
- Uniqueness: at most one non-archived budget per `(scope, categoryId, period)`.
- Budgets apply from the period containing `createdAt` onward; editing the
  amount changes current and future periods; no rollover of unspent amounts;
  no historical copies.
- Progress: `spent` and `status` (`ok | at-limit | over-budget`) computed from
  the period containing the selected day; expenses only (expense transactions +
  payable debt interest). Transfers, adjustments, income, and debt principal
  never count.
- Over-budget is a visual state only: distinct text label + icon/shape + colour;
  no notifications or blocking.
- Category budgets are independent of the overall budget; both can be exceeded.
- Archived categories: existing category budgets keep computing with an
  "archived" marker; no new budget can target an archived category.
- Budget management screen with active list and archived section; each row
  shows period, limit, spent this period, progress bar, status.
- Dashboard shows overall budget progress for the selected period type plus up
  to two category budgets (spec 08).

### Out of scope

- Rollover/unspent carry-over, transfers between budgets, income budgets,
  yearly budgets, budget templates.
- Notifications, warnings outside the app, lock-screen widgets.
- Forecasting, projections, suggestions, auto-generated budgets.
- Per-account budgets, shared budgets, multiple currencies.
- Retroactive budget history (no stored per-period budget snapshots).

---

## User stories

- As a user, I want one daily/weekly/monthly overall limit so I can see at a
  glance how much room is left.
- As a user, I want a separate cap for food or transport without it reducing my
  overall budget.
- As a user, I want to know immediately when I cross a limit, with a clear
  label not just a red bar.
- As a user, I want a budget on a category I archived later to keep working,
  while new budgets can't pick archived categories.

---

## Data touched

`Budget` (see `DATA_MODEL.md`):

```ts
type BudgetInput = {
  scope: 'overall' | 'category';
  categoryId: string | null;    // required iff scope 'category' (expense)
  period: BudgetPeriod;
  amount: number;               // integer > 0
};
```

Repository: `saveBudget` (create/update), `archiveBudget`, `unarchiveBudget` (or
saveBudget with archived flag).
Selectors:

- `budgetSpent(data, budget, selectedDay)` → integer Toman
- `budgetStatus(budget, spent)` → `{ status, remaining, ratio }`
- `activeBudgetsForPeriod(data, period)` — overall + category budgets
- `topCategoryBudgets(data, selectedDay, count = 2)` — the "two most-used"
  definition: active category-scope budgets of the matching period type sorted
  by `spent` descending in the selected period; tie-break by `ratio` descending,
  then `createdAt` ascending.

---

## Rules

- Amount: integer Toman > 0; required. Non-integer/zero/negative rejected.
- Scope category requires an active expense category of `kind === 'expense'` at
  creation; income categories not offered. Editing a category budget keeps its
  category unless the user changes to another active expense category; can't
  switch to an archived one.
- Same `(scope, categoryId, period)` non-archived duplicate rejected with a
  message ("An active budget for this period already exists").
- Budget progress period is the canonical-calendar period containing the
  selected day (today by default on the budgets screen; selected day on the
  dashboard switcher for dashboard cards). Daily budget uses that day; weekly
  uses the canonical week; monthly uses the canonical month.
- `spent` counts only expense transactions with `date` in that period with
  matching `categoryId` (for category budgets; `null` never matches) plus
  payable `debt_payment.interest` attributed to its `categoryId` (if that
  matches). Uncategorized expenses count toward the overall budget only.
- Status: `over-budget` when spent > amount; `at-limit` when spent === amount;
  `ok` otherwise. `remaining` may be negative (show overspent amount).
- Progress display: bar width clamped 0–100% (over shows full + over marker),
  percent/text and label; not colour-only.
- Editing amount applies immediately to the current period and all future
  periods (no history). Archived budgets are excluded from dashboard/most-used
  but visible in archived list; unarchive re-activates (duplicate check on
  unarchive).
- Budgets created mid-period apply starting with the period containing
  `createdAt` (i.e. immediately for the current period).
- Archived category: budget remains active with marker; can still be edited
  (amount/period) keeping the archived category, or archived.

---

## Screens

- **Budgets screen** (`/budgets`, reachable from Settings and dashboard budget
  cards):
  - Active budgets grouped by period type or list with period chip; each row:
    category name or "Overall", period chip, `spent / limit` formatted (Rial
    display respected), progress bar + status label/icon, over-budget marker.
  - Add budget button; edit/archive actions; archived section with unarchive.
  - Empty state explaining budgets with "Add budget".
- **Add/Edit budget form** (modal route or inline):
  - Scope toggle Overall / Category; category picker (active expense categories
    only; archived marker when editing existing archived one), period segmented
    Daily / Weekly / Monthly, amount numeric field with Toman suffix.
  - Inline validation; duplicate error; save/cancel.
- **Dashboard budget cards** (spec 08): overall budget (selected period type)
  and up to two category budgets computed with the same selectors; tap opens
  `/budgets` (or specific budget edit).

---

## Acceptance criteria

- **AC-1** *(unit)* — Budget validation requires amount integer > 0, valid
  period, category scope with active expense category, overall with null
  category, and rejects duplicate active `(scope, categoryId, period)`.
- **AC-2** *(unit)* — `budgetSpent` counts expense transactions and payable
  debt interest in the canonical-calendar period and excludes transfers,
  adjustments, income, receivable interest, and debt principal.
- **AC-3** *(unit)* — Period boundaries for daily/weekly/monthly follow the
  ledger calendar for both Jalali and Gregorian (week start Saturday vs Monday;
  Jalali month lengths/leap).
- **AC-4** *(unit)* — Status is `ok`/`at-limit`/`over-budget` on `<`, `=`, `>`
  comparisons; remaining may be negative; no rollover from previous periods.
- **AC-5** *(unit)* — A budget applies from its creation period onward; edits
  change the current period and future periods only; no historical budget
  snapshots exist.
- **AC-6** *(unit/component)* — Archived category budgets keep computing spent
  and status with an archived marker; archived categories are not offered for
  new budgets; switching a budget to an archived category is rejected.
- **AC-7** *(unit)* — `topCategoryBudgets` returns at most two active category
  budgets of the selected period type ordered by spent descending with the
  documented tie-breakers.
- **AC-8** *(component)* — Budgets screen and form render translated labels,
  formatted amounts (Toman/Rial, locale digits), locale dates, progress and
  status not by colour alone, light/dark, RTL/LTR, 200% scale, 320 pt width.
- **AC-9** *(component)* — Archiving hides a budget from active list/dashboard
  and unarchiving restores it subject to the duplicate check; failed writes roll
  back and show a translated error.

---

## Mock fields consumed

Budget: `id`, `scope`, `categoryId`, `period`, `amount`, `archived`,
`createdAt`, plus computed `spent`, `remaining`, `ratio`, `status`. Fixtures:
over-budget, at-limit, ok; daily/weekly/monthly; overall + multiple categories;
archived category budget; archived budget; zero-spend new period; rial/large
values; long Persian category names.

---

## Edge cases

- Spending exactly equals the limit (`at-limit` distinct from `over-budget`).
- New month started with zero spending (fresh progress, no carry-over).
- Category budget with no matching transactions.
- Daily budget on a day with several transactions; weekly budget spanning a
  Jalali week starting Saturday vs Gregorian Monday.
- Editing amount below current spend → instantly over-budget.
- Budget period changed to one that would duplicate another active budget →
  rejected.
- Archived category budget edited later; unarchive category restores picker.
- Deleting/archiving all budgets → dashboard shows "Set a budget" state.
- Persian digit amount input; huge amount above safe integer rejected.
- Concurrent writes from two screens → storage queue serializes; duplicate check
  applied before write.

---

## Security notes

- Only preferences-like amounts; `05-INPUT-AND-VALIDATION.md` for numeric
  parsing; no logging of budget amounts (`08-PRIVACY-AND-LOGGING.md`).

## Test mapping

- validators + selectors + period math: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6,
  AC-7 (unit).
- budget screens/form: AC-6, AC-8, AC-9 (component).
- repository duplicate/archive/unarchive: AC-1, AC-9 (unit).

---

## Tasks

- [ ] Budget types, validators, duplicate rules.
- [ ] Selectors added to `src/lib/finance/selectors/` (spent/status/top list).
- [ ] Repository save/archive/unarchive methods.
- [ ] Budgets screen + form route + archived section.
- [ ] Dashboard budget card integration in spec 08.
- [ ] Translation keys; fixtures; tests per mapping.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
  (D16, D21, D23, D34, D39h), `specs/06-RECURRING-AND-DEBTS.md`,
  `specs/08-DASHBOARD.md`.
