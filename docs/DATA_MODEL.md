# Data Model

Canonical schema, invariants, aggregate definitions, and storage contract for the
v1 local ledger. Settled decisions live in [`DECISIONS.md`](./DECISIONS.md);
domain terms in [`GLOSSARY.md`](./GLOSSARY.md).

Type definitions here are the contract for
`src/lib/finance/types.ts`. That file has **no imports** and no React.

---

## Conventions

- **Money:** integer Toman. `Number.isSafeInteger(amount)` must hold. No floats,
  no decimals, no minor units. Display-only Rial conversion lives in formatters.
- **Dates:**
  - `DateString` = `'YYYY-MM-DD'` — the calendar-neutral identifier of a single
    day (the Gregorian ISO date of that day). Render it in the ledger's canonical
    calendar; never store Jalali month names or Persian digits.
  - `ISODateTime` = full ISO 8601 UTC timestamp for created/updated metadata.
- **Ids:** non-empty strings. Generation lives in one helper (`src/lib/id`), not
  inline in components. Stable seed ids use `expense:<slug>` / `income:<slug>`.
- **Nullability:** persisted optional fields are always present in JSON and use
  `| null`. Absent (`?`) is reserved for union exclusions (`?: never`).
- **No stored derived values.** Balances, remaining debt, budget usage, period
  totals, overdue status are computed by selectors from transactions and rules.
- **Schema version:** `ledger.schemaVersion = 1`. Any shape change bumps it and
  ships a pure migration in the storage layer.

---

## Entities

### Ledger root

```ts
export type Calendar = 'jalali' | 'gregorian';
export type Currency = 'toman';
export type CurrencyDisplay = 'toman' | 'rial';
export type ThemeMode = 'system' | 'light' | 'dark';
export type FontScale = 'small' | 'medium' | 'large';
export type Language = 'fa' | 'en';

export type Ledger = {
  schemaVersion: 1;
  profileName: string;
  calendar: Calendar;            // fixed at onboarding
  currency: Currency;            // fixed at onboarding; only 'toman' in v1
  onboardingComplete: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Settings = {
  language: Language;
  theme: ThemeMode;
  fontScale: FontScale;
  currencyDisplay: CurrencyDisplay;
  appLockEnabled: boolean;
  updatedAt: ISODateTime;
};

export type LedgerData = {
  ledger: Ledger;
  settings: Settings;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  recurringRules: RecurringRule[];
  jobs: Job[];
  hourLogs: HourLog[];
  budgets: Budget[];
};
```

`LedgerData` is the whole persisted state: one JSON blob in AsyncStorage under
`hesabak:v1:data`. A missing key means "not onboarded yet"; a corrupt blob is an
error state, never silently reset (see `05-ERROR-HANDLING.md` and storage
contract below).

### Account

```ts
export type AccountType = 'cash' | 'bank' | 'card';

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  openingBalance: number;   // integer Toman, may be negative
  archived: boolean;
  sortOrder: number;
  createdAt: ISODateTime;
};
```

Invariants:

- Name trimmed, 1–60 characters.
- `openingBalance` integer, may be negative; editable only while the account has
  **zero** transactions (all types, including transfer legs and adjustments).
- An account with ≥ 1 transaction can only be archived, never deleted.
- An account with zero transactions may be deleted, unless it is the last active
  account (blocked with a validation error).
- Archiving an account with active (`paused = false`, `completedAt = null`)
  recurring rules bound to it pauses those rules, and sets `active = false` on
  bound active jobs, surfacing a warning in the UI (D32, spec 03/05).
- Archived accounts are hidden from all new-transaction pickers, excluded from
  total balance, and still shown in history and on the archived list.

### Category

```ts
export type CategoryKind = 'expense' | 'income';

export type Category = {
  id: string;
  kind: CategoryKind;
  nameKey: string | null;   // seeded only: translation key e.g. 'categories.expense.food'
  name: string | null;      // custom only: literal, never translated
  color: string;            // token key owned by the theme layer
  icon: string;             // stable icon key mapped by UI
  archived: boolean;
  sortOrder: number;
  createdAt: ISODateTime;
};
```

Invariants:

- Exactly one of `nameKey` / `name` is non-null.
- Separate expense and income sets.
- Seeded ids: `expense:food`, `expense:transport`, `expense:housing`,
  `expense:bills`, `expense:shopping`, `expense:health`, `expense:education`,
  `expense:entertainment`, `expense:gifts`, `expense:other`;
  `income:salary`, `income:freelance`, `income:business`, `income:investment`,
  `income:gift`, `income:other`.
- Custom category name trimmed, 1–40 characters; stored as typed; never
  translated.
- Archive only, never hard-delete. Archived categories: hidden from every
  picker, kept on historical transactions, kept on existing budgets/rules/jobs
  with an "archived" marker. New budgets/rules/jobs/transactions cannot select
  them. New transaction edits of old ones keep the archived category unless the
  user changes it to an active one.

### Transaction

Single source of truth for money movement. One discriminated union:

```ts
type TransactionBase = {
  id: string;
  date: DateString;          // ≤ today's local date
  createdAt: ISODateTime;
  note: string | null;
};

export type ExpenseTransaction = TransactionBase & {
  type: 'expense';
  amount: number;            // integer > 0
  accountId: string;
  categoryId: string | null;
  recurringId: string | null;      // set when generated by a recurring rule
  occurrenceDate: DateString | null;
};

export type IncomeTransaction = TransactionBase & {
  type: 'income';
  amount: number;            // integer > 0
  accountId: string;
  categoryId: string | null;
  recurringId: string | null;      // receivable bill/subscription
  occurrenceDate: DateString | null;
  jobId: string | null;            // set for salaries, project postings, hourly income
  periodKey: DateString | null;    // auto salary only: period start in ledger calendar
  hourLogId: string | null;        // hourly income only
};

export type TransferLegTransaction = TransactionBase & {
  type: 'transfer';
  amount: number;            // integer > 0, same on both legs
  accountId: string;         // this leg's account
  transferId: string;        // shared by the pair
  direction: 'out' | 'in';
};

export type DebtPaymentTransaction = TransactionBase & {
  type: 'debt_payment';
  principal: number;         // integer ≥ 0
  interest: number;          // integer ≥ 0; principal + interest > 0
  accountId: string;
  recurringId: string;
  direction: 'payable' | 'receivable';
  categoryId: string | null; // interest category
  occurrenceDate: DateString; // occurrence settled
};

export type AdjustmentTransaction = TransactionBase & {
  type: 'adjustment';
  amount: number;            // signed, non-zero integer Toman
  accountId: string;
};

export type Transaction =
  | ExpenseTransaction
  | IncomeTransaction
  | TransferLegTransaction
  | DebtPaymentTransaction
  | AdjustmentTransaction;
```

Invariants:

- `date` is a valid day ≤ today (no future-dated manual transactions, D33;
  auto-posted salary is dated on its payday, which is never in the future when
  materialized).
- `note` trimmed, max 280 characters, or `null`.
- `categoryId`, when set on a new transaction, must reference an active
  category of the matching kind (`expense`; `income` for income; `expense` for
  payable interest / `income` for receivable interest). Archived categories are
  allowed only when unchanged during an edit.
- **Transfers:** created, edited, and deleted as a pair sharing `transferId`.
  Exactly one `out` leg and one `in` leg, different `accountId`s, equal
  `amount`, equal `date`. Editing either leg updates both. Deleting either leg
  deletes both. Deleting a transfer when one leg is missing (corrupt data) is
  blocked at read validation.
- **Debt payment:** `principal` may not exceed the rule's remaining principal
  at the time of payment. For `payable`, money leaves `accountId`; for
  `receivable`, money enters `accountId`. `amount = principal + interest` (not
  stored separately).
- **Recurring-generated transactions** carry `recurringId` + `occurrenceDate`.
  Deleting one reverts the rule's `currentDueDate` to `occurrenceDate` so the
  occurrence is due again (D17).
- **Auto salary transactions** carry `jobId` + `periodKey`. For a given
  `(jobId, periodKey)` at most one income exists. Deleting one removes it but
  leaves `periodKey` in `job.postedPeriodKeys`, so it is not re-created.
- **Hourly income** carries `jobId` + `hourLogId`; deleting it also deletes its
  `HourLog` (or deleting the log deletes the transaction) so both stay in sync.

### Recurring rule

```ts
export type RecurringKind = 'bill' | 'subscription' | 'debt';
export type RecurringDirection = 'payable' | 'receivable';
export type Cadence = 'daily' | 'weekly' | 'monthly' | 'yearly';

type RecurringRuleBase = {
  id: string;
  title: string;                    // trimmed, 1–60
  counterparty: string | null;      // trimmed, max 60, optional
  direction: RecurringDirection;    // payable = money leaves, receivable = money enters
  accountId: string;                // required, active at creation
  categoryId: string | null;        // kind follows direction: payable → expense, receivable → income
  cadence: Cadence;
  interval: number;                 // integer ≥ 1
  startDate: DateString;
  currentDueDate: DateString;       // single occurrence pointer; initialized to startDate
  endDate: DateString | null;       // ≥ startDate when present
  paused: boolean;
  completedAt: ISODateTime | null;
  archived: boolean;                // rules with generated history archive instead of delete
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type BillRule = RecurringRuleBase & {
  kind: 'bill' | 'subscription';
  amount: number;                   // expected per occurrence, integer > 0
  principalTotal?: never;
};

export type DebtRule = RecurringRuleBase & {
  kind: 'debt';
  principalTotal: number;           // integer > 0
  amount?: never;
};

export type RecurringRule = BillRule | DebtRule;
```

Semantics:

- `categoryId` on bill/subscription rules must match the direction's kind
  (`payable` → expense category, `receivable` → income category); on debt rules
  it is the interest category with the same direction rule. For new rules the
  category must be active; archived categories are allowed only when unchanged
  on edit and are shown with an archived marker.
- `direction` on bills/subscriptions defaults to `payable`; `receivable` means
  someone reimburses the user (mark-paid creates an `income` transaction).
- Debt remaining principal is derived:
  `principalTotal − Σ { t.principal | t.type='debt_payment', t.recurringId = rule.id }`.
  When remaining reaches 0, the rule is completed (`completedAt` set, excluded
  from dues; may retain history).
- `currentDueDate` starts at `startDate`. Marking paid settles exactly this
  occurrence and advances by `interval × cadence` (calendar arithmetic in the
  ledger's canonical calendar — month-end clamping for monthly/yearly).
- At most one due/overdue item per rule; there is no backlog of missed
  occurrences. Completion when `currentDueDate > endDate` (if `endDate` set).
- Paused rules are not due and do not auto-complete. A bound account being
  archived pauses the rule automatically; unarchiving does not auto-resume.
- Mark paid:
  - `bill`/`subscription` + `payable` → `expense` (amount prefilled from rule,
    editable; category from rule; `recurringId`, `occurrenceDate`);
  - `bill`/`subscription` + `receivable` → `income` (same fields);
  - `debt` + `payable` → `debt_payment` (payable; principal ≤ remaining;
    interest ≥ 0; at least one > 0; money out);
  - `debt` + `receivable` → `debt_payment` (receivable; money in; interest
    optional).
  The generated transaction is dated the settlement date (today by default,
  and may be back-dated to the occurrence date, never future).
- Editing a rule never retroactively edits generated transactions.
- A rule with generated history may be paused, completed, or archived; it is not
  hard-deleted. A rule with no generated history may be deleted.
- Archived rules are excluded from all due lists and active summaries.

### Job

```ts
export type JobKind = 'hourly' | 'weekly' | 'monthly' | 'project';

type JobBase = {
  id: string;
  title: string;                    // trimmed, 1–60
  employer: string | null;          // trimmed, max 60, optional
  accountId: string;                // destination account, active at creation
  categoryId: string | null;        // default income category
  startDate: DateString;            // default today
  endDate: DateString | null;       // optional, ≥ startDate
  active: boolean;                  // false = paused/stopped (history kept)
  completedAt: ISODateTime | null;  // project jobs only
  postedPeriodKeys: DateString[];   // auto-salary idempotency memory
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type HourlyJob = JobBase & { kind: 'hourly'; rate: number; payday: null; };
export type WeeklyJob = JobBase & { kind: 'weekly'; rate: number; payday: number; };
export type MonthlyJob = JobBase & { kind: 'monthly'; rate: number; payday: number; };
export type ProjectJob = JobBase & { kind: 'project'; rate: number; payday: null; };

export type Job = HourlyJob | WeeklyJob | MonthlyJob | ProjectJob;

export type HourLog = {
  id: string;
  jobId: string;
  date: DateString;                // ≤ today
  hours: number;                   // > 0, ≤ 24, at most 2 decimals
  note: string | null;
  incomeTransactionId: string;
  createdAt: ISODateTime;
};
```

Semantics:

- `rate`: hourly = Toman per hour; weekly = Toman per week; monthly = Toman per
  month; project = total contract amount. All integer > 0.
- `payday`: weekly = ISO weekday `1..7` (1 = Monday, 7 = Sunday); monthly =
  day of month `1..31`, clamped to the last day of shorter months.
- Multiple concurrent jobs are allowed. No tax modeling (gross only). No
  rate-history table; existing transactions keep their own `amount`.
- **Auto salary** (weekly/monthly, `active = true`, `completedAt = null`, bound
  account not archived):
  - Periods covered are the complete canonical-calendar periods from the period
    containing `startDate` up to the period containing today, bounded by
    `endDate` when set. Archiving the bound account sets `active = false` on
    the job (same warning flow as recurring rules), so no further posting occurs
    until the user reactivates it.
  - For each such period whose payday is ≥ `startDate` and ≤ today and whose
    `periodKey` is not in `postedPeriodKeys` and has no existing income for
    `(jobId, periodKey)`, create an `income` dated on the payday in that period
    (payday clamped), with `jobId`, `periodKey` (= start of the period),
    `categoryId` = job.categoryId when that category is active, else `null`
    (with an archived-category warning on the job), and `amount` = current job
    `rate` at materialization time.
  - Materialization runs on ledger load and after relevant mutations
    (idempotent). It never creates a future-dated transaction.
  - Before payday the dashboard/income screen may show an "upcoming salary"
    hint; hints never enter totals.
  - Because `periodKey` stays in `postedPeriodKeys` after deleting the income,
    a deleted salary is never re-posted.
- **Hourly:** no auto-posting. "Log hours" creates an `HourLog` and a matching
  `income` with `amount = Math.round(hours × rate)`, `jobId`, `hourLogId`.
- **Project:** no auto-posting. "Post payment" creates an `income` with
  `jobId` and any amount between 1 and the remaining `rate − Σ postings`
  (default remaining). When fully paid or when the user marks it complete, set
  `completedAt` and `active = false`. Partial payments allowed.
- End date reached ⇒ job stops auto-posting future periods (history kept).
- A job with any linked income/hour log cannot be deleted; it can be set
  inactive. A job with none may be deleted.

### Budget

```ts
export type BudgetPeriod = 'daily' | 'weekly' | 'monthly';

export type Budget = {
  id: string;
  scope: 'overall' | 'category';
  categoryId: string | null;   // required for scope 'category' (expense category), null for overall
  period: BudgetPeriod;
  amount: number;              // integer > 0
  archived: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};
```

Invariants:

- At most one non-archived budget per `(scope, categoryId, period)`.
- `scope = 'category'` requires an active expense category at creation.
  Categories later archived keep the budget working with an archived marker.
- Budgets apply from the period containing `createdAt` onward; no retroactive
  history. Editing `amount` affects the current and future periods (no stored
  period copies).
- Overall and category budgets are independent; both can exist and both can be
  exceeded.

---

## Aggregates (selectors are the only place these are computed)

Let a day be any `DateString` in the ledger; the matching period is computed in
`ledger.calendar` (see below).

| Metric | Definition |
| --- | --- |
| Account balance | `openingBalance` + Σ incoming income (accountId) + Σ incoming transfer legs (`in`, accountId) + Σ receivable debt payments (`principal + interest`, accountId) + Σ positive adjustments − Σ expenses (accountId) − Σ outgoing transfer legs (`out`, accountId) − Σ payable debt payments (`principal + interest`, accountId) − Σ negative adjustments |
| Total balance | Σ account balance where `archived = false` |
| Income in period | Σ `amount` of `income` with date in period + Σ `interest` of `debt_payment` with `direction = 'receivable'` in period |
| Expense in period | Σ `amount` of `expense` with date in period + Σ `interest` of `debt_payment` with `direction = 'payable'` in period |
| Net in period | Income − Expense |
| Budget spent (overall) | Expense in the budget period containing the selected day |
| Budget spent (category) | Expense in period where `categoryId = budget.categoryId`; payable debt interest is attributed to the rule/payment `categoryId` when set, otherwise uncategorized (category budgets never match null) |
| Budget status | `spent > amount` ⇒ `over-budget`; `spent = amount` ⇒ `at-limit`; else `ok` |
| Debt remaining | `principalTotal − Σ paid principal` for that debt rule (floor at 0) |
| Debt summary | Σ remaining over debt rules with `direction = 'payable'` (owed by me) and `'receivable'` (owed to me), active rules only |
| Due in next N days | For each non-paused, non-completed rule: `currentDueDate ≤ today + N` (includes overdue). One item per rule, ordered by `currentDueDate`, then `createdAt` |
| Last N transactions | `transactions` sorted `date` desc, then `createdAt` desc, take N |
| Category breakdown | Expense in period grouped by `categoryId` (expense + payable interest), descending; `null` is uncategorized |
| 6-period trend | For the 6 most recent periods of the chosen granularity ending with the current one: income and expense totals |

Excluded from income/expense/net/budget/category analysis, always:
`transfer` (both legs), `adjustment`, debt principal, opening balances.

### Period math

Implemented in `src/lib/finance/calendar/` with `calendar` passed explicitly; no
implicit locale. Period key = `start` (`YYYY-MM-DD`).

| Period | Jalali | Gregorian |
| --- | --- | --- |
| Day | that day | that day |
| Week | Saturday .. Friday | Monday .. Sunday |
| Month | Jalali month (31/30/29 days; leap Esfand 30) | Gregorian month |
| Year (for cadences/trend options) | Farvardin .. Esfand | Jan .. Dec |

Required helpers: `toCalendarDate`, `fromCalendarDate`, `daysInMonth`,
`isLeapYear`, `startOfPeriod(date, 'day'|'week'|'month'|'year', calendar)`,
`endOfPeriod`, `addPeriods(date, cadence, interval, calendar)` (with month-end
clamp), `periodKey`, `isWithinPeriod`, `occurrencesBetween`.

---

## Validation at the boundary

All mutations pass through `schemas/` validators (pure functions, no zod/valibot
dependency required — follow the existing `src/lib/auth/validation.ts` style).
Validators return a typed error or parsed input; they never coerce silently.

Common checks:

- ids exist and have the right kind; account is active for new money movement.
- `DateString` valid and ≤ today where required.
- integers: `Number.isSafeInteger`, positive where required; adjustment non-zero
  signed.
- strings trimmed, length caps (title 60, note 280, name 60, category 40).
- percentage/hours bounds (hours ≤ 24, ≤ 2 decimals).
- uniqueness constraints: active budget tuple, `(jobId, periodKey)` salary,
  `transferId` pair.
- cross-entity checks: debt principal ≤ remaining; transfer accounts differ;
  recurring bound account exists; archived-account warning computed.

Storage errors (corrupt JSON, missing version, unsupported schema version) are
typed errors surfaced as an error state — never reset the user's ledger.

---

## Storage contract

- AsyncStorage key: `hesabak:v1:data` → JSON of `LedgerData`.
- Pre-ledger settings key (owned by `feature/appearance` until the finance
  ledger lands): `hesabak:v1:appearance` → JSON
  `{ schemaVersion: 1, language, theme, fontScale, currencyDisplay }`.
  Missing key ⇒ appearance defaults + device-detected language (`fa` else `en`);
  corrupt/unsupported records surface a typed load error in Settings with retry
  and are never silently reset. Writes are serialized; a failed write leaves the
  stored snapshot unchanged and rolls back the optimistic UI.
- Missing key: bootstrap returns "no ledger" and routes to onboarding.
- Corrupt/unparseable or unknown `schemaVersion`: fail closed with a readable
  error screen and recovery options (export raw, retry). No silent wipe.
- Writes are whole-blob, serialized through one mutation queue in the storage
  layer so concurrent mutations cannot overwrite each other; failed writes do
  not mutate the in-memory snapshot.
- Migrations: `migrate(raw, fromVersion)` pure function per version step, covered
  by fixture tests.
- Fixtures for tests and dev previews live in `src/lib/finance/mock/` (typed
  `LedgerData` sets: populated, empty, large, negative-balance, long-text, RTL)
  and are never imported by screens.
- Repository interface: `FinanceRepository` in
  `src/lib/finance/api/finance-repository.ts`; the AsyncStorage implementation
  (`AsyncStorageFinanceRepository`) is the v1 data source. A future live/sync
  implementation replaces it behind the same interface
  (see [`MOCK_DATA.md`](./MOCK_DATA.md)).

Example interface shape (method names finalized in code, one intent per method):

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: FinanceError };

interface FinanceRepository {
  load(): Promise<Result<LedgerData | null>>;      // apply migrations + salary materialization
  completeOnboarding(input: OnboardingInput): Promise<Result<LedgerData>>;
  updateSettings(patch: Partial<Settings>): Promise<Result<LedgerData>>;
  updateProfileName(name: string): Promise<Result<LedgerData>>;

  saveAccount(input: AccountInput): Promise<Result<LedgerData>>;
  archiveAccount(id: string): Promise<Result<LedgerData>>;   // also pauses bound rules
  deleteAccount(id: string): Promise<Result<LedgerData>>;
  updateOpeningBalance(id: string, amount: number): Promise<Result<LedgerData>>;

  saveCategory(input: CategoryInput): Promise<Result<LedgerData>>;
  archiveCategory(id: string): Promise<Result<LedgerData>>;

  saveTransaction(input: TransactionInput): Promise<Result<LedgerData>>; // create/update expense/income/adjustment
  saveTransfer(input: TransferInput): Promise<Result<LedgerData>>;       // create/update pair
  deleteTransaction(id: string): Promise<Result<LedgerData>>;           // deletes paired legs / syncs hour log

  saveRecurringRule(input: RecurringRuleInput): Promise<Result<LedgerData>>;
  pauseRecurringRule(id: string): Promise<Result<LedgerData>>;
  settleRecurringOccurrence(id: string, input: SettleInput): Promise<Result<LedgerData>>;

  saveJob(input: JobInput): Promise<Result<LedgerData>>;
  setJobActive(id: string, active: boolean): Promise<Result<LedgerData>>;
  completeProject(id: string): Promise<Result<LedgerData>>;
  postProjectPayment(id: string, input: ProjectPostingInput): Promise<Result<LedgerData>>;
  logHours(jobId: string, input: HourLogInput): Promise<Result<LedgerData>>;

  saveBudget(input: BudgetInput): Promise<Result<LedgerData>>;
  archiveBudget(id: string): Promise<Result<LedgerData>>;
}
```

Rejections: callers render the mapped translated error; no thrown strings.
Selectors (pure functions over `LedgerData`) live in `src/lib/finance/selectors/`
and are what screens/tests call for every number.
