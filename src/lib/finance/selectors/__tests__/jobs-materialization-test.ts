import { validateLedgerData } from '../../schemas/ledger-schema';
import {
  FIXTURE_TIMESTAMP,
  populatedLedgerData,
} from '../../mock/fixtures';
import type {
  IncomeTransaction,
  Job,
  LedgerData,
  MonthlyJob,
  WeeklyJob,
} from '../../types';
import { materializeSalaries } from '../index';

const JOB_ACCOUNT = 'acct_bank';
const JOB_CATEGORY = 'income:salary';

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

function monthlyJob(overrides: Partial<MonthlyJob> = {}): MonthlyJob {
  return {
    id: 'job_salary',
    kind: 'monthly',
    title: 'Monthly salary',
    employer: 'Acme',
    accountId: JOB_ACCOUNT,
    categoryId: JOB_CATEGORY,
    startDate: '2026-01-01',
    endDate: null,
    active: true,
    completedAt: null,
    postedPeriodKeys: [],
    rate: 5000000,
    payday: 25,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
    ...overrides,
  };
}

function weeklyJob(overrides: Partial<WeeklyJob> = {}): WeeklyJob {
  return {
    id: 'job_weekly',
    kind: 'weekly',
    title: 'Weekly pay',
    employer: null,
    accountId: JOB_ACCOUNT,
    categoryId: 'income:freelance',
    startDate: '2026-01-07',
    endDate: null,
    active: true,
    completedAt: null,
    postedPeriodKeys: [],
    rate: 300000,
    payday: 1,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
    ...overrides,
  };
}

function ledgerWithJobs(
  jobs: Job[],
  options: { transactions?: LedgerData['transactions']; calendar?: 'jalali' | 'gregorian' } = {}
): LedgerData {
  const ledger = cloneLedger(populatedLedgerData);
  // Fixture hourLogs/txn_hourly reference job_hourly, so keep it around to
  // satisfy referential integrity when validating materialized output.
  const hourlyJob = populatedLedgerData.jobs.find(
    (job) => job.id === 'job_hourly'
  )!;
  ledger.jobs = jobs.some((job) => job.id === 'job_hourly')
    ? jobs
    : [...jobs, hourlyJob];
  if (options.transactions !== undefined) {
    ledger.transactions = options.transactions;
  }
  if (options.calendar) {
    ledger.ledger.calendar = options.calendar;
  }
  return ledger;
}

function salaryTransactions(
  data: LedgerData,
  jobId: string
): IncomeTransaction[] {
  return data.transactions.filter(
    (transaction): transaction is IncomeTransaction =>
      transaction.type === 'income' && transaction.jobId === jobId
  );
}

function requireJob(data: LedgerData, jobId: string): Job {
  const job = data.jobs.find((item) => item.id === jobId);
  if (!job) throw new Error(`Missing job ${jobId}`);
  return job;
}

describe('materializeSalaries no-ops', () => {
  it('returns the exact same reference when no salary is due yet', () => {
    const data = ledgerWithJobs([monthlyJob({ payday: 25 })]);
    expect(materializeSalaries(data, '2026-01-24')).toBe(data);
    expect(materializeSalaries(data, '2025-12-31')).toBe(data);
  });

  it('ignores hourly, project, inactive, completed, and unbound jobs', () => {
    const hourly = populatedLedgerData.jobs.find(
      (job) => job.kind === 'hourly'
    )!;
    const project = populatedLedgerData.jobs.find(
      (job) => job.kind === 'project'
    )!;
    const jobs: Job[] = [
      hourly,
      project,
      monthlyJob({ id: 'job_inactive', active: false }),
      monthlyJob({ id: 'job_completed', completedAt: FIXTURE_TIMESTAMP }),
      monthlyJob({ id: 'job_archived_account', accountId: 'acct_old' }),
      monthlyJob({ id: 'job_missing_account', accountId: 'acct_missing' }),
    ];
    const data = ledgerWithJobs(jobs);
    expect(materializeSalaries(data, '2026-12-31')).toBe(data);
  });

  it('is idempotent on its own output', () => {
    const data = ledgerWithJobs([monthlyJob()]);
    const first = materializeSalaries(data, '2026-03-24');
    expect(first).not.toBe(data);
    expect(materializeSalaries(first, '2026-03-24')).toBe(first);
  });
});

describe('materializeSalaries monthly jobs', () => {
  it('posts every due period from startDate through today with deterministic ids', () => {
    const data = ledgerWithJobs([monthlyJob()]);
    const before = JSON.stringify(data);

    const result = materializeSalaries(data, '2026-03-24');

    expect(JSON.stringify(data)).toBe(before);
    const created = salaryTransactions(result, 'job_salary');
    expect(created.map((item) => ({ date: item.date, periodKey: item.periodKey }))).toEqual([
      { date: '2026-01-25', periodKey: '2026-01-01' },
      { date: '2026-02-25', periodKey: '2026-02-01' },
    ]);
    expect(created[0]).toEqual({
      id: 'txn_salary_job_salary_2026-01-01',
      type: 'income',
      amount: 5000000,
      accountId: JOB_ACCOUNT,
      categoryId: JOB_CATEGORY,
      recurringId: null,
      occurrenceDate: null,
      jobId: 'job_salary',
      periodKey: '2026-01-01',
      hourLogId: null,
      date: '2026-01-25',
      note: null,
      createdAt: data.ledger.updatedAt,
    });
    expect(created[1]?.id).toBe('txn_salary_job_salary_2026-02-01');
    expect(requireJob(result, 'job_salary')).toMatchObject({
      postedPeriodKeys: ['2026-01-01', '2026-02-01'],
      updatedAt: data.ledger.updatedAt,
    });
    expect(result.ledger.updatedAt).toBe(data.ledger.updatedAt);
    expect(validateLedgerData(result).ok).toBe(true);
  });

  it('posts incrementally when today advances past the next payday', () => {
    const data = ledgerWithJobs([monthlyJob()]);
    const january = materializeSalaries(data, '2026-01-25');
    expect(salaryTransactions(january, 'job_salary').map((t) => t.date)).toEqual([
      '2026-01-25',
    ]);

    const february = materializeSalaries(january, '2026-02-25');
    expect(salaryTransactions(february, 'job_salary').map((t) => t.date)).toEqual([
      '2026-01-25',
      '2026-02-25',
    ]);
    expect(requireJob(february, 'job_salary').postedPeriodKeys).toEqual([
      '2026-01-01',
      '2026-02-01',
    ]);
  });

  it('clamps payday to the last day of short months', () => {
    const data = ledgerWithJobs([monthlyJob({ payday: 31 })]);
    const result = materializeSalaries(data, '2026-04-30');
    expect(salaryTransactions(result, 'job_salary').map((t) => t.date)).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
      '2026-04-30',
    ]);
  });

  it('skips a payday before startDate in the starting month', () => {
    const data = ledgerWithJobs([
      monthlyJob({ startDate: '2026-01-20', payday: 5 }),
    ]);
    const result = materializeSalaries(data, '2026-03-05');
    const created = salaryTransactions(result, 'job_salary');
    expect(created.map((item) => ({ date: item.date, periodKey: item.periodKey }))).toEqual([
      { date: '2026-02-05', periodKey: '2026-02-01' },
      { date: '2026-03-05', periodKey: '2026-03-01' },
    ]);
  });

  it('respects endDate for paydays and period boundaries', () => {
    const equalEnd = ledgerWithJobs([
      monthlyJob({ endDate: '2026-02-25' }),
    ]);
    expect(
      salaryTransactions(materializeSalaries(equalEnd, '2026-04-30'), 'job_salary').map(
        (item) => item.date
      )
    ).toEqual(['2026-01-25', '2026-02-25']);

    const beforePayday = ledgerWithJobs([
      monthlyJob({ endDate: '2026-02-10' }),
    ]);
    const result = materializeSalaries(beforePayday, '2026-04-30');
    expect(salaryTransactions(result, 'job_salary').map((item) => item.date)).toEqual([
      '2026-01-25',
    ]);
    expect(requireJob(result, 'job_salary').postedPeriodKeys).toEqual([
      '2026-01-01',
    ]);
    expect(validateLedgerData(result).ok).toBe(true);
  });

  it('materializes monthly paydays in the Jalali calendar', () => {
    const data = ledgerWithJobs(
      [monthlyJob({ startDate: '2026-01-01', payday: 1 })],
      { calendar: 'jalali' }
    );
    const result = materializeSalaries(data, '2026-02-25');
    const created = salaryTransactions(result, 'job_salary');
    expect(created.map((item) => ({ date: item.date, periodKey: item.periodKey }))).toEqual([
      { date: '2026-01-21', periodKey: '2026-01-21' },
      { date: '2026-02-20', periodKey: '2026-02-20' },
    ]);
    expect(validateLedgerData(result).ok).toBe(true);
  });

  it('falls back to no category when the bound category is archived or invalid', () => {
    const data = ledgerWithJobs([monthlyJob({ categoryId: 'income:salary' })]);
    data.categories = data.categories.map((category) =>
      category.id === 'income:salary'
        ? { ...category, archived: true }
        : category
    );
    const result = materializeSalaries(data, '2026-01-25');
    expect(salaryTransactions(result, 'job_salary')[0]).toMatchObject({
      categoryId: null,
      amount: 5000000,
    });
    expect(validateLedgerData(result).ok).toBe(true);
  });
});

describe('materializeSalaries weekly jobs and idempotency memory', () => {
  it('posts ISO-weekday paydays inside Gregorian weeks from start through today', () => {
    const data = ledgerWithJobs([weeklyJob({ payday: 1 })]);
    const result = materializeSalaries(data, '2026-01-26');
    const created = salaryTransactions(result, 'job_weekly');
    expect(created.map((item) => ({ date: item.date, periodKey: item.periodKey }))).toEqual([
      { date: '2026-01-12', periodKey: '2026-01-12' },
      { date: '2026-01-19', periodKey: '2026-01-19' },
      { date: '2026-01-26', periodKey: '2026-01-26' },
    ]);
    expect(created[0]).toMatchObject({
      id: 'txn_salary_job_weekly_2026-01-12',
      amount: 300000,
      categoryId: 'income:freelance',
    });
    expect(requireJob(result, 'job_weekly').postedPeriodKeys).toEqual([
      '2026-01-12',
      '2026-01-19',
      '2026-01-26',
    ]);
    expect(validateLedgerData(result).ok).toBe(true);
  });

  it('uses Jalali Saturday-start weeks with ISO weekday payday', () => {
    const data = ledgerWithJobs(
      [weeklyJob({ startDate: '2026-01-01', payday: 7 })],
      { calendar: 'jalali' }
    );
    const result = materializeSalaries(data, '2026-01-18');
    const created = salaryTransactions(result, 'job_weekly');
    expect(created.map((item) => ({ date: item.date, periodKey: item.periodKey }))).toEqual([
      { date: '2026-01-04', periodKey: '2026-01-03' },
      { date: '2026-01-11', periodKey: '2026-01-10' },
      { date: '2026-01-18', periodKey: '2026-01-17' },
    ]);
    expect(validateLedgerData(result).ok).toBe(true);
  });

  it('skips postedPeriodKeys and existing income for the same job/period', () => {
    const existing: IncomeTransaction = {
      id: 'txn_existing_salary',
      type: 'income',
      amount: 1,
      accountId: JOB_ACCOUNT,
      categoryId: JOB_CATEGORY,
      recurringId: null,
      occurrenceDate: null,
      jobId: 'job_salary',
      periodKey: '2026-02-01',
      hourLogId: null,
      date: '2026-02-25',
      note: null,
      createdAt: FIXTURE_TIMESTAMP,
    };
    const data = ledgerWithJobs([
      monthlyJob({ postedPeriodKeys: ['2026-01-01'] }),
    ], { transactions: [...populatedLedgerData.transactions, existing] });

    const result = materializeSalaries(data, '2026-03-10');
    expect(result).toBe(data);

    const withMarch = materializeSalaries(data, '2026-03-25');
    const created = salaryTransactions(withMarch, 'job_salary').filter(
      (item) => item.id !== 'txn_existing_salary'
    );
    expect(created.map((item) => item.periodKey)).toEqual(['2026-03-01']);
    expect(requireJob(withMarch, 'job_salary').postedPeriodKeys).toEqual([
      '2026-01-01',
      '2026-03-01',
    ]);
    expect(validateLedgerData(withMarch).ok).toBe(true);
  });

  it('sanitizes/truncates long ids and avoids id collisions', () => {
    const longId = 'j'.repeat(60);
    const data = ledgerWithJobs([monthlyJob({ id: longId })]);
    const result = materializeSalaries(data, '2026-01-25');
    const first = salaryTransactions(result, longId)[0];
    expect(first).toBeDefined();
    expect(first!.id.length).toBeLessThanOrEqual(64);
    expect(first!.id).toMatch(/^[A-Za-z0-9:_-]{1,64}$/);
    expect(first!.id.startsWith('txn_salary_')).toBe(true);

    const collisionLedger = ledgerWithJobs([monthlyJob({ id: 'job_salary' })]);
    collisionLedger.transactions = [
      ...collisionLedger.transactions,
      {
        id: 'txn_salary_job_salary_2026-01-01',
        type: 'adjustment',
        amount: 1000,
        accountId: 'acct_cash',
        date: '2026-01-02',
        note: null,
        createdAt: FIXTURE_TIMESTAMP,
      },
    ];
    const collisionResult = materializeSalaries(collisionLedger, '2026-01-25');
    const created = salaryTransactions(collisionResult, 'job_salary');
    expect(created[0]?.id).toBe('txn_salary_job_salary_2026-01-01_1');
    expect(validateLedgerData(collisionResult).ok).toBe(true);
  });
});
