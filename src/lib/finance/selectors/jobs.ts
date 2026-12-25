/**
 * Job/salary materialization (spec 05).
 *
 * `materializeSalaries(data, today)` is pure and idempotent: weekly/monthly
 * active jobs post at most one income per `(jobId, periodKey)` dated on the
 * payday inside each canonical period from the job's start through `today`.
 * Running it again on its own output returns the exact same reference.
 */

import {
  addPeriods,
  daysInMonth,
  fromCalendarDate,
  startOfPeriod,
  toCalendarDate,
} from '../calendar';
import {
  dateStringToJdn,
  jdnToDateString,
  weekdayOfDateString,
} from '../calendar/jdn';
import type {
  DateString,
  IncomeTransaction,
  Job,
  LedgerData,
} from '../types';

const MAX_PERIODS_PER_JOB = 5000;

function fnv1aHex(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/** Deterministic, collision-checked id within the 64-character id limit. */
function salaryTransactionId(
  jobId: string,
  key: DateString,
  usedIds: Set<string>
): string {
  const raw = `txn_salary_${jobId}_${key}`.replace(
    /[^A-Za-z0-9:_-]/g,
    '_'
  );
  let base = raw;
  if (base.length > 64) {
    const suffix = `_${fnv1aHex(`${jobId}|${key}`)}`;
    base = `${raw.slice(0, 64 - suffix.length)}${suffix}`;
  }
  let candidate = base;
  let counter = 1;
  while (usedIds.has(candidate)) {
    const suffix = `_${counter}`;
    candidate = `${base.slice(0, 64 - suffix.length)}${suffix}`;
    counter += 1;
  }
  usedIds.add(candidate);
  return candidate;
}

/** ISO weekday of a `DateString`: 1 = Monday … 7 = Sunday. */
function isoWeekday(date: DateString): number {
  return ((weekdayOfDateString(date) + 6) % 7) + 1;
}

function paydayInPeriod(
  periodStart: DateString,
  job: Extract<Job, { kind: 'weekly' | 'monthly' }>,
  calendar: LedgerData['ledger']['calendar']
): DateString {
  if (job.kind === 'weekly') {
    const offset = (job.payday - isoWeekday(periodStart) + 7) % 7;
    return jdnToDateString(dateStringToJdn(periodStart) + offset);
  }
  const calendarDate = toCalendarDate(periodStart, calendar);
  const day = Math.min(
    job.payday,
    daysInMonth(calendarDate.year, calendarDate.month, calendar)
  );
  return fromCalendarDate(
    { year: calendarDate.year, month: calendarDate.month, day },
    calendar
  );
}

export function materializeSalaries(
  data: LedgerData,
  today: DateString
): LedgerData {
  const calendar = data.ledger.calendar;
  const accountById = new Map(data.accounts.map((account) => [account.id, account]));
  const categoryById = new Map(
    data.categories.map((category) => [category.id, category])
  );

  const existingIncomeKeys = new Set<string>();
  for (const transaction of data.transactions) {
    if (
      transaction.type === 'income' &&
      transaction.jobId !== null &&
      transaction.periodKey !== null
    ) {
      existingIncomeKeys.add(`${transaction.jobId}|${transaction.periodKey}`);
    }
  }
  const usedIds = new Set(data.transactions.map((item) => item.id));

  const created: IncomeTransaction[] = [];
  let jobsChanged = false;
  const jobs: Job[] = data.jobs.map((job) => {
    if (
      job.kind !== 'weekly' &&
      job.kind !== 'monthly'
    ) {
      return job;
    }
    if (!job.active || job.completedAt !== null) return job;

    const account = accountById.get(job.accountId);
    if (!account || account.archived) return job;

    const period = job.kind === 'weekly' ? 'week' : 'month';
    const posted = new Set(job.postedPeriodKeys);
    const category = job.categoryId !== null ? categoryById.get(job.categoryId) : null;
    const categoryId =
      category && !category.archived && category.kind === 'income'
        ? category.id
        : null;

    let periodStart: DateString;
    try {
      periodStart = startOfPeriod(job.startDate, period, calendar);
    } catch {
      return job;
    }

    const newKeys: DateString[] = [];
    for (let guard = 0; guard < MAX_PERIODS_PER_JOB; guard += 1) {
      if (periodStart > today) break;
      if (job.endDate !== null && periodStart > job.endDate) break;

      let payday: DateString;
      try {
        payday = paydayInPeriod(periodStart, job, calendar);
      } catch {
        break;
      }
      // The payday always lies inside the canonical period starting at
      // `periodStart`, so that start date is the period key.
      const key = periodStart;

      const withinRange =
        payday >= job.startDate &&
        payday <= today &&
        (job.endDate === null || payday <= job.endDate);
      const alreadyPosted =
        posted.has(key) || existingIncomeKeys.has(`${job.id}|${key}`);

      if (withinRange && !alreadyPosted) {
        created.push({
          id: salaryTransactionId(job.id, key, usedIds),
          type: 'income',
          amount: job.rate,
          accountId: job.accountId,
          categoryId,
          recurringId: null,
          occurrenceDate: null,
          jobId: job.id,
          periodKey: key,
          hourLogId: null,
          date: payday,
          note: null,
          createdAt: data.ledger.updatedAt,
        });
        posted.add(key);
        existingIncomeKeys.add(`${job.id}|${key}`);
        newKeys.push(key);
      }

      let next: DateString;
      try {
        next = addPeriods(periodStart, period, 1, calendar);
      } catch {
        break;
      }
      if (next <= periodStart) break;
      periodStart = next;
    }

    if (newKeys.length === 0) return job;
    jobsChanged = true;
    return {
      ...job,
      postedPeriodKeys: [...job.postedPeriodKeys, ...newKeys],
      updatedAt: data.ledger.updatedAt,
    };
  });

  if (created.length === 0 && !jobsChanged) return data;
  return {
    ...data,
    transactions: [...data.transactions, ...created],
    jobs,
  };
}
