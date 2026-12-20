# Spec 08 — Dashboard (Home)

Home tab content and quick actions. Branch: `feature/dashboard`. Depends on
accounts, transactions, jobs, recurring, budgets, and the 5-tab navigation.

---

## Scope

### In scope

The Home screen shows, **in this top-to-bottom order** (D22):

1. **Total balance** across active accounts, formatted in current currency
   display, with negative state distinct (sign + icon/label, not colour only).
2. **Per-account balances** list for active accounts (name, type, balance),
   tapping opens account detail. Archived accounts excluded.
3. **Period switcher:** Day | Week | Month (default Month), using the canonical
   calendar; selection is screen-local state.
4. **Income, expense, net** for the selected period (the period containing
   today of the selected type: today / this week / this month).
5. **Budget progress cards:**
   - overall budget for the selected period type (if one exists), showing spent
     / limit, progress, status label/icon;
   - up to two **most-used category budgets** of the same period type per
     `topCategoryBudgets` (spent desc, ratio desc, createdAt asc);
   - when no budget of that period type exists: a "Set a budget" link/button to
     `/budgets`;
   - tapping a card opens `/budgets`.
6. **Due in the next 7 days:** all recurring rules (bill/subscription/debt, both
   directions) with `currentDueDate ≤ today + 7` including overdue, one row per
   rule, ordered by due date then createdAt; row shows title, direction/kind,
   due/overdue localized date and day count, formatted amount, account name, and
   a **Mark paid** button opening the settlement sheet (spec 06).
7. **Debts summary:** remaining owed by me (payable debts) and owed to me
   (receivable debts), formatted, each linking to `/recurring` filtered to
   debts. Zero debts shows nothing or a muted "No debts" row (localized).
8. **Last 5 transactions:** all types, sorted date desc then createdAt desc;
   rows show type/icon, title/category, account, formatted amount with sign
   cue; tapping opens transaction detail/edit. "See all" goes to the matching
   tab (expense/income lists).
9. **Quick add:** the platform add trigger — iOS header `+` toolbar button,
   Android extended FAB — opens the **Quick add** sheet with three 64-pt rows:
   Expense (first/default), Income, Transfer. Choosing a row opens
   `/transactions/new?kind=…&source=quick-add` (a native form sheet) with the
   three-way Expense | Income | Transfer type switch so a mis-tap is one tap to
   fix. Adjustment is only on account detail (D45).

Also: loading, empty, and error states; pull-to-refresh or focus refresh from
repository; no charts; no upcoming salary hint (lives on Incomes tab).

### Out of scope

- Charts (Analysis tab only — D29).
- Customizing dashboard widgets/order, hiding sections, drag reorder.
- Editing budgets inline on dashboard (links to `/budgets`).
- Marking a recurring item paid directly without the settlement sheet.
- Filters beyond the day/week/month switcher.
- Upcoming salary hints.
- Widgets/widget board, notifications.

---

## User stories

- As a user opening the app, I want my total money and each account in one
  glance.
- As a user checking my month, I want income, expense, and net for the month and
  how my budget is doing.
- As a user with a bill due tomorrow, I want to see it on Home and mark it paid.
- As a user who lent money or owes money, I want both directions summarized.
- As a user, I want a quick button to add an expense right away.

---

## Data touched

Reads selectors only (no direct transaction math in components):

- `totalBalance(data)` — active accounts only
- `accountBalances(data)` — active accounts in `sortOrder`
- `periodTotals(data, periodType, today, calendar)` → `{ income, expense, net,
  range }`
- `activeBudgetsForPeriod(data, periodType)` + `budgetSpent` + `budgetStatus`
- `topCategoryBudgets(data, today, periodType, 2)`
- `dueInNextDays(data, today, 7)` (includes overdue, excludes paused/completed/
  archived)
- `debtsSummary(data)` → `{ payableRemaining, receivableRemaining }`
- `lastTransactions(data, 5)`
- `materializeSalaries(data, today)` runs before selectors on load/refresh (via
  repository load).

Dashboard consumes no write methods directly except through the shared
settlement sheet (`settleRecurringOccurrence`).

---

## Layout notes

- **Four bands, same D22 order** (`DESIGN_SYSTEM.md` §6.2):
  1. **Hero** — total balance large, prominent, plus active account rows.
  2. **Period** — Day/Week/Month switcher and income / expense / net.
  3. **Plan & due** — budget progress, due in next 7 days, debt summary.
  4. **Recent** — last 5 transactions + See all.
- Scrollable; only the hero and chart-style containers use `Card` surfaces —
  rows inside bands are grouped by hairlines and spacing, never card-in-card.
- Home's native large title is the greeting «سلام، {name}» (or «حسابک» with no
  profile name) and collapses on scroll (D44).
- Account rows stay readable at 200% font scale (wrap to vertical rows).
- Period totals show three labeled figures (income positive cue, expense
  negative cue, net signed); translated labels.
- Budget progress rows show status text (`ok`, `at-limit`, `over-budget`) plus
  icon and colour (never colour-only).
- Due rows have a 44 pt target Mark paid button; if overdue, label "Overdue
  (N days)" localized with Persian digits.
- Last 5 rows match transaction row component from spec 04.
- Quick-add lives in the native header (iOS `+`) or FAB (Android extended FAB,
  bottom-trailing 16 pt above the tab bar). Scroll content bottom padding ≥ 96
  so the FAB never covers the last row.
- All numbers formatted through shared formatters (locale digits, currency
  display toggle Toman/Rial).
- Direction and layout via locale; RTL mirrors rows and alignment (FAB moves to
  bottom-left).
- Safe areas top/bottom accounted for; tab bar does not overlap content.

---

## Edge cases

- No ledger? onboarding already covers; dashboard only renders with a valid
  ledger and ≥ 1 active account.
- Active accounts empty (corrupt/edge): show error-safe state; total 0 and
  "Add account" link.
- Zero transactions: totals show 0 formatted; last 5 empty state "No
  transactions yet" with quick-add.
- Selected period with no activity but budgets exist: progress 0.
- Day switcher selected: daily budgets used; if only monthly budget exists, show
  "Set a budget" or show nothing? Rule: only budgets matching selected period
  type; otherwise show Set a budget link.
- Due list empty: hide section or show muted "Nothing due in the next 7 days".
- Due items spanning midnight while screen open: computed on focus/refresh, not
  a ticking timer.
- Salary payday materialized on load updates income totals and last 5
  transactions.
- Very long account names/category names wrap/ellipsis; large Persian numbers
  wrap safely.
- 200% font scale: cards grow; no fixed heights; quick-add still reachable.
- Negative total balance distinct.
- Rial display toggle: all dashboard amounts follow; input sheets remain Toman.

---

## Acceptance criteria

- **AC-1** *(component)* — Home renders the four bands in the exact D22 order:
  hero (total balance, accounts), period (switcher, totals), plan & due (budget
  progress, dues next 7 days, debt summary), recent (last 5 transactions, See
  all); quick-add is the header/FAB trigger.
- **AC-2** *(unit/component)* — Total balance shows sum of active accounts only
  and negative balance is visually distinct with sign and non-colour cue.
- **AC-3** *(unit/component)* — Period switcher Day/Week/Month updates income,
  expense, and net using canonical calendar boundaries; default is Month.
- **AC-4** *(unit/component)* — Budget cards show overall budget and up to two
  category budgets for the selected period type computed by the selectors;
  show Set a budget when none exist.
- **AC-5** *(unit/component)* — Dues section shows at most one row per eligible
  rule due within today..today+7 including overdue, ordered by due date then
  createdAt; Mark paid opens the settlement sheet and completion refreshes
  dues, balances, totals, last 5.
- **AC-6** *(unit/component)* — Debt summary displays payable remaining and
  receivable remaining formatted, linking to the recurring debts list.
- **AC-7** *(unit/component)* — Last 5 transactions are all types ordered date
  desc then createdAt desc and open transaction detail; "See all" navigates to
  the matching list.
- **AC-8** *(component)* — Quick add trigger is the iOS header `+` / Android
  extended FAB; it opens the three-row sheet (Expense first/default, Income,
  Transfer) and each row opens the create form with the matching kind and the
  three-way type switch; adjustment is not offered here.
- **AC-9** *(component)* — Loading, empty (no transactions / no dues), and error
  (repository failure) states render translated messages with retry.
- **AC-10** *(component/manual)* — RTL/LTR, light/dark, 200% font scale, 320 pt
  width, and Rial/Toman display pass with no clipped values and ≥ 44 pt targets.
- **AC-11** *(e2e — after flows)* — Maestro add-expense flow asserts the
  dashboard total updates after saving an expense.

---

## Mock fields consumed

No new persisted fields. Consumes fixture data and selectors above. Fixtures:
rich dashboard fixture (multiple accounts with negative one, budgets ok/at
limit/over, due today/overdue/upcoming, both debt directions, 5+ mixed
transactions incl. transfer/adjustment/salary), empty fixture, error mode
(`EXPO_PUBLIC_MOCK_ERROR=1` dev-only or repository forced error), long
Persian names, large amounts, non-monthly budget only.

---

## Security notes

- Read-only screen over local data; no network, no secret, no logging of
  balances (`08-PRIVACY-AND-LOGGING.md`). Amounts are masked from app switcher
  only per accepted risk (spec 10 app lock).

## Test mapping

- selectors already tested in earlier specs; dashboard component tests cover
  AC-1..AC-10 with fixtures.
- Maestro flow references AC-11.

---

## Tasks

- [ ] Dashboard screen composition with ordered sections and subcomponents.
- [ ] Period switcher state + period totals selector wiring.
- [ ] Budget cards + dues widget + debts summary + last 5 rows + quick add.
- [ ] Loading/empty/error states.
- [ ] Replace `(tabs)/index.tsx` starter home screen contents; remove starter
      demo UI.
- [ ] Translation keys; fixtures; tests per mapping.
- [ ] Native header `+` (iOS) / extended FAB (Android) + Quick add sheet per
      `DESIGN_SYSTEM.md` §5.

## References

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md), [`DATA_MODEL.md`](../DATA_MODEL.md),
  [`DECISIONS.md`](../DECISIONS.md) (D07, D14, D16, D22, D23, D29, D36, D44,
  D45), `specs/04`, `specs/06`, `specs/07`, `specs/00-SCREEN-MAP.md`.
