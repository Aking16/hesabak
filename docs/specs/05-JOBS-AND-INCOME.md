# Spec 05 — Jobs and Income

Jobs are the only source of salary (D19/D20). Branch: `feature/jobs`. Depends on
transactions (04).

---

## Scope

### In scope

- Job kinds: **hourly**, **weekly**, **monthly**, **project**.
- Multiple concurrent jobs (active + inactive/completed lists).
- Job fields: title, employer (optional), kind, rate, destination account,
  default income category (optional), start date, optional end date, payday
  (weekly: weekday; monthly: day of month 1–31; hourly/project: none).
- **Auto salary** for weekly/monthly active jobs:
  - materialized lazily when the ledger loads/refreshes and on job creation;
  - one income per `(jobId, periodKey)`; `periodKey` = canonical period start
    of the period containing the payday;
  - dated on the payday (payday clamped to month end for short months);
  - amount = current job rate at materialization time (gross, no tax);
  - idempotent across repeated loads/restarts; `job.postedPeriodKeys` remembers
    posted periods even after the transaction is deleted.
- **Upcoming salary hint** for weekly/monthly jobs whose next payday is in the
  future: non-counting informational row (amount = current rate, date), never in
  totals.
- **Hourly job**: "Log hours" creates a `HourLog` + an income transaction
  (`amount = Math.round(hours × rate)`, date ≤ today, hours ≤ 24, up to two
  decimals, optional note). Editing/deleting the income or log keeps both in
  sync.
- **Project job**: "Post payment" creates an income (amount 1..remaining total,
  default remaining, date ≤ today); multiple postings allowed; "Mark complete"
  sets completed; fully paid auto-completes; no auto-post.
- Jobs list with active/inactive sections; job detail with postings history
  (income transactions linked to job), rate editing (affects future postings
  only), pause/activate, mark complete (project), delete only when no postings.
- Rate change has no retroactive effect and no rate-history table.

### Out of scope

- Tax, insurance, deductions, net vs gross modeling.
- Overtime rules, shift scheduling, timers for hours (manual entry only).
- Multiple currencies, bonuses, commissions, payslips.
- Employer directory, employment contracts, file attachments.
- Auto-posting hourly hours (requires user's hour log).
- Editing the payday retroactively to create missed postings before
  `startDate` (start date bounds coverage).

---

## User stories

- As a salaried employee, I want my monthly salary added automatically on payday
  once and exactly once.
- As a freelancer with weekly income, I want the same automatic posting each
  week and see the next payday beforehand.
- As an hourly worker, I want to log hours and have income computed at my rate.
- As a project worker, I want to record partial payments until the project is
  fully paid.
- As someone with two jobs, I want both managed separately.

---

## Data touched

`Job` (discriminated by `kind`), `HourLog`, `IncomeTransaction` fields `jobId`,
`periodKey`, `hourLogId`. Inputs:

```ts
type JobInput = {
  title: string; employer: string | null;
  kind: JobKind; rate: number;
  accountId: string; categoryId: string | null;
  startDate: DateString; endDate?: DateString | null;
  payday: number | null;         // weekly 1..7 (ISO weekday), monthly 1..31
};

type HourLogInput = { date: DateString; hours: number; note: string | null };
type ProjectPostingInput = { amount: number; date: DateString; note: string | null };
```

Selectors/hooks compute: next payday, upcoming hint, materialization plan
(`materializeSalaries(data, today)` pure function returning new data), job
posting history (income where `jobId` matches), project remaining.

---

## Salary materialization algorithm (pure, unit-tested)

Input: `LedgerData`, `today` (in ledger calendar), `settings`.

For each job with `kind` in `{weekly, monthly}`, `active = true`,
`completedAt = null`, and (no `endDate` or `period.start ≤ endDate`):

1. Determine payday date for a period:
   - weekly: the ISO weekday `payday` inside the canonical week of that period;
   - monthly: day `min(payday, daysInMonth)` of that canonical month.
2. Walk canonical periods from the period containing `startDate` through the
   period containing `today`:
   - skip periods whose payday is after `today`;
   - skip if `periodKey` is already in `postedPeriodKeys` or an income with
     `(jobId, periodKey)` exists;
   - else add `periodKey` to `postedPeriodKeys` and create an income dated the
     payday with amount = job.rate, account = job.accountId, category =
     job.categoryId, `jobId`, `periodKey`.
   - If the bound account is archived, an active job is set inactive when the
     account is archived (warning in accounts per spec 03) and does not post.
     Archived categories fall back to `categoryId: null` as described above.
3. Cap work: periods between `startDate` and today; no future period.
4. If `endDate` passed, job no longer posts for periods after it; mark naturally
   paused? keep `active` until user stops or auto-set inactive with
   `endDate < period start` check.
5. Materialization is idempotent: running twice yields the same data.

Hourly: no materialization. Project: no materialization.

---

## Screens

- **Incomes tab** (spec 04 list plus): salary/upcoming hints section and a
  "Jobs" entry card linking to `/jobs`.
- **Jobs list** (`/jobs`): active jobs (title, kind, rate formatted, account,
  next payday/upcoming hint for weekly/monthly, project paid/total progress),
  inactive/completed section; Add job button.
- **Job form** (`/jobs/new`, edit from detail): title, employer, kind segmented
  control (Hourly/Weekly/Monthly/Project), rate field with unit suffix
  (`per hour`, `per week`, `per month`, `total`), payday fields conditional on
  kind (weekly weekday picker; monthly day 1–31 number/picker), account picker,
  category picker (income, optional), start date (default today, ≤ today?
  start date may be today or past, not future; edit allows existing),
  optional end date.
- **Job detail** (`/jobs/[id]`): summary (rate, schedule, account, category),
  actions depending on kind: Log hours (hourly), Post payment + Mark complete
  (project), Pause/Activate, Edit, Delete if no postings. Postings list (income
  linked to job, date desc) with link to transaction.
- **Log hours form** (`/hours/new?jobId`): date (≤ today, default today), hours
  (numeric, Persian digits allowed, 0 < h ≤ 24, 2 decimals), note, computed
  preview amount (rounded) in display currency; save creates both records.
- **Project posting form**: amount, date (≤ today, default today), note.

---

## Rules and edge cases

- Rate: integer Toman > 0; editing rate leaves existing transactions unchanged;
  next materialization uses new rate only for unposted periods.
- Weekly payday stored ISO weekday `1..7`; labels localized (Saturday…Friday in
  fa, Monday…Sunday in en) independent of week start. A weekly job starting on
  a date within a period whose payday is already past → that period's payday is
  after startDate? If payday is before startDate within the period, do not post
  for that period (payday must be ≥ startDate). Add check: skip period if
  payday < startDate.
- Monthly: startDate day 20 with payday 5 → period's payday (5th) is before
  startDate → first posting next period. Start date defaults today; user can
  backdate start date.
- Payday 31 in 30-day month/feb → clamped to last day; `periodKey` still that
  month.
- Hourly: multiple logs same day allowed; each produces separate income; hours
  rounding `Math.round`; 0 hours rejected; > 24 rejected; negative rejected;
  note optional.
- Editing hourly income amount does not change `HourLog.hours×rate` retroactively
  — income edit updates transaction only; log keeps its hours. Deleting either
  removes both (link consistency). Displaying an inconsistency warning is out of
  scope.
- Project: posting amount cannot exceed remaining; posting equal to remaining
  completes job (`completedAt` set, `active:false`); posting after complete
  blocked; user can complete early; cannot uncomplete? Allow reactivate? Keep
  simple: Mark complete sets `completedAt`; re-activate clears it while
  remaining > 0.
- Deleting job with no postings allowed; with postings blocked (deactivate
  instead).
- Archived destination account deactivates the job auto-posting (job set
  `active: false` when the account is archived, listed in the archive warning).
- If the job's category is archived after selection, subsequent postings use
  `categoryId: null` (uncategorized) and the job detail shows an archived
  category warning; existing postings keep their category.
- Upcoming hints are shown only for active jobs with a non-archived bound
  account.
- Upcoming hint: calculated next payday strictly > today for active job; not
  included in selectors for totals/budgets; localized date.
- Onboarding default ledger has no jobs.
- Editing job start date later after postings exist: does not delete existing
  postings; future coverage starts from new start date, `postedPeriodKeys`
  prevents duplicates.
- Account pickers show active accounts only; archived job accounts show marker
  in history.

---

## Acceptance criteria

- **AC-1** *(unit)* — Job validation: title 1–60, rate integer > 0, kind enum,
  payday required for weekly (1..7) and monthly (1..31) and null otherwise,
  valid account/category, start date not in future for creation, end date ≥
  start date.
- **AC-2** *(unit)* — Materialization posts exactly one weekly/monthly salary
  per `(jobId, periodKey)` dated on payday with `amount = rate`, and running it
  repeatedly or restarting changes nothing.
- **AC-3** *(unit)* — Payday beyond month length clamps to last day; periods
  whose payday is before `startDate` or after `today` are skipped; periods after
  `endDate` are skipped.
- **AC-4** *(unit)* — Deleting an auto-posted salary removes the transaction,
  keeps `periodKey` in `postedPeriodKeys`, and later loads do not recreate it.
- **AC-5** *(unit/component)* — Rate change affects only future unposted
  salaries; existing transactions keep their amount; no rate-history stored.
- **AC-6** *(unit/component)* — Hourly log validates 0 < hours ≤ 24 with at
  most 2 decimals, computes `Math.round(hours × rate)`, creates linked
  `HourLog` + income; deleting either keeps both in sync; income requires date
  ≤ today.
- **AC-7** *(unit/component)* — Project postings allow partial amounts up to
  remaining, auto-complete when fully paid; posting when completed blocked;
  marking complete/reopening works per rules.
- **AC-8** *(unit/component)* — Upcoming salary hint shows next payday and
  current rate for active weekly/monthly jobs and never alters income totals.
- **AC-9** *(unit/component)* — Job with postings cannot be deleted but can be
  deactivated; job without postings can be deleted; multiple concurrent jobs
  each materialize independently; archiving the bound account deactivates the
  job; archived job category posts as uncategorized with a warning.
- **AC-10** *(component)* — Jobs list/detail/forms render translated light/dark
  RTL/LTR layouts at 200% font scale and 320 pt width with ≥ 44 pt targets.
- **AC-11** *(e2e — authored with other flows)* — `.maestro/post-salary.yaml`
  creates a monthly job, materializes/records payday salary (or simulates date
  via fixture), and sees income totals update on dashboard. Run on dev build.

---

## Mock fields consumed

Job: `id`, `title`, `employer`, `kind`, `rate`, `payday`, `accountId`,
`categoryId`, `startDate`, `endDate`, `active`, `completedAt`,
`postedPeriodKeys`. HourLog: `id`, `jobId`, `date`, `hours`, `note`,
`incomeTransactionId`. Derived: next payday, project remaining, posting history.
Fixtures: one of each kind, active/inactive/completed, 31-payday job, hourly
with logs, project partial, long Persian titles, far past start date (large
materialization plan capped by test), zero-posting job.

---

## Edge cases

- Weekly job started mid-week before payday vs after payday in same week.
- Monthly start on 31st with payday 1; payday 29/30/31 in Esfand (leap vs
  non-leap) and Gregorian February.
- Job created with old startDate (intentional backdating): materialize all
  covered periods once; each period bounded; performance guard on huge ranges
  (document/test with reasonable range).
- Edit payday on an existing job: affects only unposted periods; already posted
  periodKeys remain.
- Delete job blocked with clear message when postings exist.
- Hourly duplicate income dates, 0.5 hours, 2.5 rounding half up, hours "۲۴"
  Persian digits, 24.01 rejected, 3 decimals rejected.
- Project posting exact remaining, over remaining, zero, negative; multiple
  postings same day.
- Timezone/day boundary: today derived from device local date; materialization
  compares ledger-calendar day strings.
- Archived account/category referenced by job.
- Interrupted write: materialization + transaction creation atomic in one
  `LedgerData` write.

---

## Security notes

- `03-DATA-AT-REST.md`, `05-INPUT-AND-VALIDATION.md`,
  `08-PRIVACY-AND-LOGGING.md` (salary/employer data is personal; do not log).
- No background scheduling, no notifications, no clock tampering protection
  beyond device date.

## Test mapping

- validators: AC-1, AC-6, AC-7 (unit).
- materialization pure function with fake `today`: AC-2, AC-3, AC-4, AC-5,
  AC-8 (unit), including idempotency and deletion memory.
- repository integration with fixtures: AC-2, AC-9 (unit).
- screens/forms: AC-5, AC-6, AC-7, AC-8, AC-9, AC-10 (component).
- Maestro: AC-11.

---

## Tasks

- [ ] Job/Salary materialization pure module + tests (calendar aware).
- [ ] Job inputs/validators, HourLog and project posting logic.
- [ ] Repository methods `saveJob`, `setJobActive`, `completeProject`,
      `postProjectPayment`, `logHours`, job delete guard, materialize on load.
- [ ] Jobs screens/routes (list, form, detail) + hour log/project posting forms.
- [ ] Incomes tab jobs entry + upcoming hint rows.
- [ ] Translation keys; fixtures; tests per mapping; Maestro salary flow.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
  (D19, D20, D36, D39f), `specs/04-TRANSACTIONS.md`, `specs/08-DASHBOARD.md`.
