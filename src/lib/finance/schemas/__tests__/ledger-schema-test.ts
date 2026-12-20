import type { LedgerData } from '../../types';
import { ledgerFixtures, populatedLedgerData, seededCategories } from '../../mock/fixtures';
import { SEEDED_CATEGORY_BLUEPRINTS } from '../../seeds';
import { migrateLedgerDocument, parseStoredLedger } from '../../data/migrations';
import { validateLedgerData } from '../ledger-schema';

function cloneRaw(data: LedgerData): Record<string, unknown> {
  const copy: unknown = JSON.parse(JSON.stringify(data));
  return record(copy);
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected an object');
  }
  return value as Record<string, unknown>;
}

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error('Expected an array');
  return value;
}

function firstRecord(value: unknown): Record<string, unknown> {
  return record(list(value)[0]);
}

function expectCorrupt(raw: unknown): void {
  expect(validateLedgerData(raw)).toEqual({ ok: false, error: 'corrupt_data' });
}

describe('seed categories', () => {
  it('defines 16 stable seeded ids with unique keys', () => {
    expect(SEEDED_CATEGORY_BLUEPRINTS).toHaveLength(16);
    expect(seededCategories).toHaveLength(16);
    const ids = new Set(seededCategories.map((category) => category.id));
    expect(ids.size).toBe(16);
    expect(ids.has('expense:food')).toBe(true);
    expect(ids.has('expense:other')).toBe(true);
    expect(ids.has('income:salary')).toBe(true);
    expect(ids.has('income:other')).toBe(true);
    expect(seededCategories.filter((item) => item.kind === 'expense')).toHaveLength(
      10
    );
    expect(seededCategories.filter((item) => item.kind === 'income')).toHaveLength(6);
    for (const category of seededCategories) {
      expect(category.nameKey).toMatch(/^categories\.(expense|income)\./);
      expect(category.name).toBeNull();
    }
  });
});

describe('validateLedgerData fixtures', () => {
  it('validates every typed fixture', () => {
    for (const fixture of ledgerFixtures) {
      const result = validateLedgerData(fixture);
      expect(result).toEqual({ ok: true, data: fixture });
    }
  });

  it('accepts a minimal migrated ledger with an hour log of 24 hours', () => {
    const raw = cloneRaw(populatedLedgerData);
    firstRecord(raw.hourLogs).hours = 24;
    expect(validateLedgerData(raw).ok).toBe(true);
  });
});

describe('validateLedgerData ledger root and settings', () => {
  it('rejects non-objects and missing ledger roots', () => {
    expectCorrupt(null);
    expectCorrupt('ledger');
    expectCorrupt([]);
    expectCorrupt({});
    expectCorrupt({ ledger: null });
  });

  it('maps future versions to unsupported_version and invalid versions to corrupt_data', () => {
    const future = cloneRaw(populatedLedgerData);
    record(future.ledger).schemaVersion = 2;
    expect(validateLedgerData(future)).toEqual({
      ok: false,
      error: 'unsupported_version',
    });

    for (const version of [0, -1, 1.5, '1', null, undefined]) {
      const raw = cloneRaw(populatedLedgerData);
      record(raw.ledger).schemaVersion = version;
      expectCorrupt(raw);
    }
  });

  it('rejects invalid ledger metadata', () => {
    const mutations: ((ledger: Record<string, unknown>) => void)[] = [
      (ledger) => {
        ledger.profileName = 'a'.repeat(41);
      },
      (ledger) => {
        ledger.profileName = ' Sara';
      },
      (ledger) => {
        ledger.profileName = null;
      },
      (ledger) => {
        ledger.calendar = 'hijri';
      },
      (ledger) => {
        ledger.currency = 'rial';
      },
      (ledger) => {
        ledger.onboardingComplete = 'yes';
      },
      (ledger) => {
        ledger.createdAt = 'not-a-timestamp';
      },
    ];
    for (const mutate of mutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(record(raw.ledger));
      expectCorrupt(raw);
    }
  });

  it('rejects invalid settings records', () => {
    const mutations: ((settings: Record<string, unknown>) => void)[] = [
      (settings) => {
        settings.language = 'ar';
      },
      (settings) => {
        settings.theme = 'sepia';
      },
      (settings) => {
        settings.fontScale = 'huge';
      },
      (settings) => {
        settings.currencyDisplay = 'usd';
      },
      (settings) => {
        settings.appLockEnabled = 1;
      },
      (settings) => {
        settings.updatedAt = 'yesterday';
      },
    ];
    for (const mutate of mutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(record(raw.settings));
      expectCorrupt(raw);
    }
  });
});

describe('validateLedgerData accounts and categories', () => {
  it('rejects invalid stored account records', () => {
    const mutations: ((account: Record<string, unknown>) => void)[] = [
      (account) => {
        account.id = 'bad id';
      },
      (account) => {
        account.name = '';
      },
      (account) => {
        account.name = ' Cash';
      },
      (account) => {
        account.name = 'a'.repeat(61);
      },
      (account) => {
        account.type = 'savings';
      },
      (account) => {
        account.openingBalance = 1.5;
      },
      (account) => {
        account.openingBalance = 1000000000000000;
      },
      (account) => {
        account.archived = 'no';
      },
      (account) => {
        account.sortOrder = -1;
      },
      (account) => {
        account.sortOrder = 1.5;
      },
      (account) => {
        account.createdAt = 'today';
      },
    ];
    for (const mutate of mutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(firstRecord(raw.accounts));
      expectCorrupt(raw);
    }
  });

  it('rejects invalid category record shapes', () => {
    const mutations: ((category: Record<string, unknown>) => void)[] = [
      (category) => {
        category.name = 'Duplicate seeded name';
      },
      (category) => {
        category.nameKey = null;
        category.name = 'Missing key';
      },
      (category) => {
        category.name = '';
        category.nameKey = 'bad-prefix';
      },
      (category) => {
        category.id = 'income:food';
      },
      (category) => {
        category.nameKey = 'wrong.food';
      },
      (category) => {
        category.color = 'chart-99';
      },
      (category) => {
        category.icon = 'rocket';
      },
      (category) => {
        category.archived = 0;
      },
      (category) => {
        category.sortOrder = -2;
      },
      (category) => {
        category.createdAt = 'not-time';
      },
    ];
    for (const mutate of mutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(firstRecord(raw.categories));
      expectCorrupt(raw);
    }

    for (const mutate of [
      (category: Record<string, unknown>) => {
        category.name = '  Books';
      },
      (category: Record<string, unknown>) => {
        category.name = '';
      },
      (category: Record<string, unknown>) => {
        category.name = 'a'.repeat(41);
      },
      (category: Record<string, unknown>) => {
        category.nameKey = 'categories.expense.food';
        category.name = null;
      },
    ]) {
      const raw = cloneRaw(populatedLedgerData);
      const custom = list(raw.categories).find(
        (item) => record(item).id === 'cat_books'
      );
      mutate(record(custom));
      expectCorrupt(raw);
    }
  });

  it('rejects duplicate ids within a collection', () => {
    const raw = cloneRaw(populatedLedgerData);
    const accounts = list(raw.accounts);
    accounts.push(JSON.parse(JSON.stringify(accounts[0])));
    expectCorrupt(raw);
  });
});

describe('validateLedgerData transaction graph', () => {
  it('rejects invalid transaction records and dangling references', () => {
    const mutations: ((transactions: unknown[]) => void)[] = [
      (transactions) => {
        const expense = record(transactions[0]);
        expense.amount = 0;
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.amount = -5;
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.accountId = 'acct_missing';
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.categoryId = 'income:salary';
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.categoryId = 'expense:missing';
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.recurringId = 'rule_missing';
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.date = '2026-02-30';
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.note = ' x';
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.note = 'a'.repeat(281);
      },
      (transactions) => {
        const expense = record(transactions[0]);
        expense.type = 'mystery';
      },
    ];
    for (const mutate of mutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(list(raw.transactions));
      expectCorrupt(raw);
    }
  });

  it('rejects incomplete, mismatched, or same-account transfer pairs', () => {
    const missingLeg = cloneRaw(populatedLedgerData);
    missingLeg.transactions = list(missingLeg.transactions).filter(
      (item) => record(item).id !== 'txn_transfer_in'
    );
    expectCorrupt(missingLeg);

    const sameAccount = cloneRaw(populatedLedgerData);
    for (const item of list(sameAccount.transactions)) {
      const transaction = record(item);
      if (transaction.transferId === 'transfer_1') {
        transaction.accountId = 'acct_cash';
      }
    }
    expectCorrupt(sameAccount);

    const mismatchedAmount = cloneRaw(populatedLedgerData);
    for (const item of list(mismatchedAmount.transactions)) {
      const transaction = record(item);
      if (transaction.id === 'txn_transfer_in') transaction.amount = 199999;
    }
    expectCorrupt(mismatchedAmount);

    const mismatchedDate = cloneRaw(populatedLedgerData);
    for (const item of list(mismatchedDate.transactions)) {
      const transaction = record(item);
      if (transaction.id === 'txn_transfer_in') transaction.date = '2026-01-05';
    }
    expectCorrupt(mismatchedDate);
  });

  it('rejects invalid debt payment links and amounts', () => {
    const findDebt = (transactions: unknown[]) =>
      record(transactions.find((item) => record(item).id === 'txn_debt_pay'));

    const zeroTotal = cloneRaw(populatedLedgerData);
    const debt = findDebt(list(zeroTotal.transactions));
    debt.principal = 0;
    debt.interest = 0;
    expectCorrupt(zeroTotal);

    const negativePrincipal = cloneRaw(populatedLedgerData);
    findDebt(list(negativePrincipal.transactions)).principal = -1;
    expectCorrupt(negativePrincipal);

    const nonDebtRule = cloneRaw(populatedLedgerData);
    findDebt(list(nonDebtRule.transactions)).recurringId = 'rule_bill_cash';
    expectCorrupt(nonDebtRule);

    const directionMismatch = cloneRaw(populatedLedgerData);
    findDebt(list(directionMismatch.transactions)).direction = 'receivable';
    expectCorrupt(directionMismatch);

    const wrongCategoryKind = cloneRaw(populatedLedgerData);
    findDebt(list(wrongCategoryKind.transactions)).categoryId = 'income:gift';
    expectCorrupt(wrongCategoryKind);
  });

  it('rejects broken hourly log/income links', () => {
    const incomeWithoutJob = cloneRaw(populatedLedgerData);
    for (const item of list(incomeWithoutJob.transactions)) {
      const transaction = record(item);
      if (transaction.id === 'txn_hourly') transaction.jobId = null;
    }
    expectCorrupt(incomeWithoutJob);

    const logWrongTransaction = cloneRaw(populatedLedgerData);
    firstRecord(logWrongTransaction.hourLogs).incomeTransactionId = 'txn_food';
    expectCorrupt(logWrongTransaction);

    const logWrongJob = cloneRaw(populatedLedgerData);
    firstRecord(logWrongJob.hourLogs).jobId = 'job_monthly';
    expectCorrupt(logWrongJob);

    const unknownJob = cloneRaw(populatedLedgerData);
    for (const item of list(unknownJob.transactions)) {
      const transaction = record(item);
      if (transaction.id === 'txn_hourly') transaction.jobId = 'job_missing';
    }
    expectCorrupt(unknownJob);
  });
});

describe('validateLedgerData rules, jobs, hours, and budgets', () => {
  it('rejects invalid recurring rule fields and graph links', () => {
    const mutations: ((rule: Record<string, unknown>) => void)[] = [
      (rule) => {
        rule.categoryId = 'income:gift';
      },
      (rule) => {
        rule.accountId = 'acct_missing';
      },
      (rule) => {
        rule.title = '';
      },
      (rule) => {
        rule.title = 'a'.repeat(61);
      },
      (rule) => {
        rule.counterparty = ' x';
      },
      (rule) => {
        rule.cadence = 'hourly';
      },
      (rule) => {
        rule.interval = 0;
      },
      (rule) => {
        rule.endDate = '2025-12-31';
      },
      (rule) => {
        rule.paused = 'no';
      },
      (rule) => {
        rule.completedAt = 'soon';
      },
      (rule) => {
        rule.archived = 1;
      },
      (rule) => {
        rule.principalTotal = 1000;
      },
      (rule) => {
        rule.amount = 0;
      },
    ];
    for (const mutate of mutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(firstRecord(raw.recurringRules));
      expectCorrupt(raw);
    }

    const debtMissingPrincipal = cloneRaw(populatedLedgerData);
    const debtRule = record(
      list(debtMissingPrincipal.recurringRules).find(
        (item) => record(item).id === 'rule_debt_pay'
      )
    );
    delete debtRule.principalTotal;
    debtRule.amount = 1000;
    expectCorrupt(debtMissingPrincipal);
  });

  it('rejects invalid job and hour log records', () => {
    const jobMutations: ((job: Record<string, unknown>) => void)[] = [
      (job) => {
        job.kind = 'contract';
      },
      (job) => {
        job.rate = 0;
      },
      (job) => {
        job.accountId = 'acct_missing';
      },
      (job) => {
        job.categoryId = 'expense:food';
      },
      (job) => {
        job.payday = 32;
      },
      (job) => {
        job.endDate = '2025-01-01';
      },
      (job) => {
        job.postedPeriodKeys = ['2026-02-30'];
      },
      (job) => {
        job.completedAt = 'later';
      },
      (job) => {
        job.active = 'yes';
      },
    ];
    for (const mutate of jobMutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(firstRecord(raw.jobs));
      expectCorrupt(raw);
    }

    const hourlyPayday = cloneRaw(populatedLedgerData);
    const hourlyJob = record(
      list(hourlyPayday.jobs).find((item) => record(item).id === 'job_hourly')
    );
    hourlyJob.payday = 3;
    expectCorrupt(hourlyPayday);

    const weeklyPayday = cloneRaw(populatedLedgerData);
    const weekly = record(list(weeklyPayday.jobs)[0]);
    weekly.kind = 'weekly';
    weekly.payday = 8;
    expectCorrupt(weeklyPayday);

    const logMutations: ((log: Record<string, unknown>) => void)[] = [
      (log) => {
        log.hours = 0;
      },
      (log) => {
        log.hours = 24.5;
      },
      (log) => {
        log.hours = 1.234;
      },
      (log) => {
        log.jobId = 'job_monthly';
      },
      (log) => {
        log.jobId = 'job_missing';
      },
      (log) => {
        log.note = ' x';
      },
      (log) => {
        log.date = '2026-02-30';
      },
    ];
    for (const mutate of logMutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(firstRecord(raw.hourLogs));
      expectCorrupt(raw);
    }
  });

  it('rejects invalid budgets and duplicate active budget tuples', () => {
    const budgetMutations: ((budget: Record<string, unknown>) => void)[] = [
      (budget) => {
        budget.scope = 'category';
        budget.categoryId = null;
      },
      (budget) => {
        budget.scope = 'overall';
        budget.categoryId = 'expense:food';
      },
      (budget) => {
        budget.categoryId = 'income:salary';
      },
      (budget) => {
        budget.categoryId = 'expense:missing';
      },
      (budget) => {
        budget.period = 'yearly';
      },
      (budget) => {
        budget.amount = 0;
      },
      (budget) => {
        budget.archived = 'no';
      },
    ];
    for (const mutate of budgetMutations) {
      const raw = cloneRaw(populatedLedgerData);
      mutate(firstRecord(raw.budgets));
      expectCorrupt(raw);
    }

    const duplicateActive = cloneRaw(populatedLedgerData);
    const duplicate = { ...record(list(duplicateActive.budgets)[1]), id: 'budget_dup' };
    list(duplicateActive.budgets).push(duplicate);
    expectCorrupt(duplicateActive);

    const archivedDuplicate = cloneRaw(populatedLedgerData);
    const archivedCopy = {
      ...record(list(archivedDuplicate.budgets)[1]),
      id: 'budget_old_copy',
      archived: true,
    };
    list(archivedDuplicate.budgets).push(archivedCopy);
    expect(validateLedgerData(archivedDuplicate).ok).toBe(true);
  });
});

describe('migrations and stored JSON parsing', () => {
  it('parses and validates a stored current-version ledger', () => {
    const stored = JSON.stringify(populatedLedgerData);
    expect(parseStoredLedger(stored)).toEqual({
      ok: true,
      data: populatedLedgerData,
    });
    expect(migrateLedgerDocument(populatedLedgerData)).toEqual({
      ok: true,
      data: populatedLedgerData,
    });
  });

  it('returns typed errors for malformed JSON, missing versions, and future versions', () => {
    expect(parseStoredLedger('{not json')).toEqual({
      ok: false,
      error: 'corrupt_data',
    });
    expect(parseStoredLedger('null')).toEqual({
      ok: false,
      error: 'corrupt_data',
    });
    expect(migrateLedgerDocument({})).toEqual({
      ok: false,
      error: 'corrupt_data',
    });

    const future = cloneRaw(populatedLedgerData);
    record(future.ledger).schemaVersion = 2;
    expect(parseStoredLedger(JSON.stringify(future))).toEqual({
      ok: false,
      error: 'unsupported_version',
    });
    expect(migrateLedgerDocument(future)).toEqual({
      ok: false,
      error: 'unsupported_version',
    });
  });
});
