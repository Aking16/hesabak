import { addPeriods, todayDateString } from '../../calendar';
import {
  populatedLedgerData,
  FIXTURE_TIMESTAMP,
} from '../../mock/fixtures';
import { validateLedgerData } from '../../schemas/ledger-schema';
import { getAccountBalance, getTotalBalance } from '../../selectors';
import type { FinanceResult, LedgerData, Transaction } from '../../types';
import {
  createMutationContext,
  deleteTransaction,
  saveTransaction,
  updateTransaction,
  type MutationContext,
} from '../mutations';

const NOW = '2026-02-02T09:00:00.000Z';

function createContext(): MutationContext {
  let counter = 0;
  return createMutationContext(NOW, (prefix) => `new_${prefix}_${++counter}`);
}

function expectOk(result: FinanceResult<LedgerData>): LedgerData {
  if (!result.ok) throw new Error(`Expected ok, got ${result.error}`);
  return result.data;
}

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

function requireTransaction(data: LedgerData, id: string): Transaction {
  const transaction = data.transactions.find((item) => item.id === id);
  if (!transaction) throw new Error(`Missing fixture transaction ${id}`);
  return transaction;
}

const expenseInput = {
  type: 'expense' as const,
  amount: 120000,
  accountId: 'acct_cash',
  categoryId: 'expense:food',
  date: '2026-01-20',
  note: '  Snacks ',
};

describe('saveTransaction', () => {
  it('creates an expense snapshot without mutating the previous ledger', () => {
    const before = JSON.stringify(populatedLedgerData);
    const saved = expectOk(
      saveTransaction(populatedLedgerData, expenseInput, createContext())
    );

    expect(saved.transactions).toHaveLength(
      populatedLedgerData.transactions.length + 1
    );
    const created = saved.transactions[saved.transactions.length - 1];
    expect(created).toEqual({
      id: 'new_txn_1',
      type: 'expense',
      amount: 120000,
      accountId: 'acct_cash',
      categoryId: 'expense:food',
      recurringId: null,
      occurrenceDate: null,
      date: '2026-01-20',
      note: 'Snacks',
      createdAt: NOW,
    });
    expect(saved.ledger.updatedAt).toBe(NOW);
    expect(getAccountBalance(saved, 'acct_cash')).toBe(560000 - 120000);
    expect(getAccountBalance(saved, 'acct_bank')).toBe(2055000);
    expect(validateLedgerData(saved).ok).toBe(true);
    expect(JSON.stringify(populatedLedgerData)).toBe(before);
  });

  it('creates a manual income without job or recurring links', () => {
    const saved = expectOk(
      saveTransaction(
        populatedLedgerData,
        {
          type: 'income',
          amount: 300000,
          accountId: 'acct_bank',
          categoryId: 'income:freelance',
          date: '2026-01-21',
          note: null,
        },
        createContext()
      )
    );
    const created = saved.transactions[saved.transactions.length - 1];
    expect(created).toEqual({
      id: 'new_txn_1',
      type: 'income',
      amount: 300000,
      accountId: 'acct_bank',
      categoryId: 'income:freelance',
      recurringId: null,
      occurrenceDate: null,
      jobId: null,
      periodKey: null,
      hourLogId: null,
      date: '2026-01-21',
      note: null,
      createdAt: NOW,
    });
    expect(getAccountBalance(saved, 'acct_bank')).toBe(2055000 + 300000);
    expect(validateLedgerData(saved).ok).toBe(true);
  });

  it('creates signed adjustments that affect only account balances', () => {
    const positive = expectOk(
      saveTransaction(
        populatedLedgerData,
        {
          type: 'adjustment',
          amount: 25000,
          accountId: 'acct_card',
          date: '2026-01-22',
          note: null,
        },
        createContext()
      )
    );
    expect(getAccountBalance(positive, 'acct_card')).toBe(-250000 + 25000);
    const positiveCreated = positive.transactions[positive.transactions.length - 1];
    expect(positiveCreated).toEqual({
      id: 'new_txn_1',
      type: 'adjustment',
      amount: 25000,
      accountId: 'acct_card',
      date: '2026-01-22',
      note: null,
      createdAt: NOW,
    });
    expect(validateLedgerData(positive).ok).toBe(true);

    const negative = expectOk(
      saveTransaction(
        populatedLedgerData,
        {
          type: 'adjustment',
          amount: -10000,
          accountId: 'acct_card',
          date: '2026-01-22',
          note: 'Correction',
        },
        createContext()
      )
    );
    expect(getAccountBalance(negative, 'acct_card')).toBe(-250000 - 10000);
    expect(validateLedgerData(negative).ok).toBe(true);
  });

  it('creates a transfer pair sharing transferId with opposite directions', () => {
    const saved = expectOk(
      saveTransaction(
        populatedLedgerData,
        {
          type: 'transfer',
          fromAccountId: 'acct_cash',
          toAccountId: 'acct_bank',
          amount: 100000,
          date: '2026-01-23',
          note: '  Top up ',
        },
        createContext()
      )
    );
    const created = saved.transactions.slice(-2);
    const outLeg = created.find(
      (item) => item.type === 'transfer' && item.direction === 'out'
    );
    const inLeg = created.find(
      (item) => item.type === 'transfer' && item.direction === 'in'
    );
    if (!outLeg || !inLeg || outLeg.type !== 'transfer' || inLeg.type !== 'transfer') {
      throw new Error('Transfer legs were not created');
    }
    expect(outLeg).toEqual({
      id: outLeg.id,
      type: 'transfer',
      amount: 100000,
      accountId: 'acct_cash',
      transferId: outLeg.transferId,
      direction: 'out',
      date: '2026-01-23',
      note: 'Top up',
      createdAt: NOW,
    });
    expect(inLeg).toEqual({
      id: inLeg.id,
      type: 'transfer',
      amount: 100000,
      accountId: 'acct_bank',
      transferId: outLeg.transferId,
      direction: 'in',
      date: '2026-01-23',
      note: 'Top up',
      createdAt: NOW,
    });
    expect(outLeg.transferId).toBe('new_transfer_1');
    expect(new Set([outLeg.id, inLeg.id]).size).toBe(2);
    expect(getAccountBalance(saved, 'acct_cash')).toBe(560000 - 100000);
    expect(getAccountBalance(saved, 'acct_bank')).toBe(2055000 + 100000);
    expect(getTotalBalance(saved)).toBe(getTotalBalance(populatedLedgerData));
    expect(validateLedgerData(saved).ok).toBe(true);
  });

  it('accepts today in the local calendar and rejects tomorrow', () => {
    const today = todayDateString(new Date(NOW));
    const tomorrow = addPeriods(today, 'day', 1, 'gregorian');
    expect(
      saveTransaction(
        populatedLedgerData,
        { ...expenseInput, date: today },
        createContext()
      ).ok
    ).toBe(true);
    expect(
      saveTransaction(
        populatedLedgerData,
        { ...expenseInput, date: tomorrow },
        createContext()
      )
    ).toEqual({ ok: false, error: 'transaction_date_future' });
  });

  it('rejects invalid inputs with typed errors and leaves the ledger unchanged', () => {
    const before = JSON.stringify(populatedLedgerData);
    const cases: [unknown, string][] = [
      [{ ...expenseInput, amount: 0 }, 'transaction_amount_zero'],
      [{ ...expenseInput, amount: 12.5 }, 'transaction_amount_invalid'],
      [{ ...expenseInput, amount: undefined }, 'transaction_amount_required'],
      [{ ...expenseInput, accountId: 'acct_old' }, 'transaction_account_archived'],
      [{ ...expenseInput, accountId: 'acct_missing' }, 'transaction_account_not_found'],
      [{ ...expenseInput, categoryId: 'cat_old' }, 'transaction_category_archived'],
      [{ ...expenseInput, categoryId: 'income:salary' }, 'transaction_category_kind_mismatch'],
      [{ ...expenseInput, date: 'not-a-date' }, 'transaction_date_invalid'],
      [{ ...expenseInput, note: 'a'.repeat(281) }, 'transaction_note_too_long'],
      [
        {
          type: 'transfer',
          fromAccountId: 'acct_cash',
          toAccountId: 'acct_cash',
          amount: 1000,
          date: '2026-01-20',
          note: null,
        },
        'transaction_transfer_same_account',
      ],
      [
        {
          type: 'adjustment',
          amount: 0,
          accountId: 'acct_cash',
          date: '2026-01-20',
          note: null,
        },
        'transaction_amount_zero',
      ],
      [{ type: 'bonus' }, 'transaction_type_invalid'],
    ];

    cases.forEach(([input, error], index) => {
      expect({
        index,
        result: saveTransaction(populatedLedgerData, input, createContext()),
      }).toEqual({ index, result: { ok: false, error } });
    });
    expect(JSON.stringify(populatedLedgerData)).toBe(before);
  });
});

describe('updateTransaction', () => {
  it('edits an expense and recomputes account balances', () => {
    const ledger = cloneLedger(populatedLedgerData);
    ledger.transactions = ledger.transactions.map((item) =>
      item.id === 'txn_food'
        ? {
            ...item,
            recurringId: 'rule_bill_cash',
            occurrenceDate: '2026-01-03',
          }
        : item
    );
    const before = JSON.stringify(ledger);
    const updated = expectOk(
      updateTransaction(
        ledger,
        'txn_food',
        {
          type: 'expense',
          amount: 150000,
          accountId: 'acct_bank',
          categoryId: 'expense:transport',
          date: '2026-01-04',
          note: 'Taxi',
        },
        createContext()
      )
    );
    const transaction = requireTransaction(updated, 'txn_food');
    expect(transaction).toEqual({
      id: 'txn_food',
      type: 'expense',
      amount: 150000,
      accountId: 'acct_bank',
      categoryId: 'expense:transport',
      recurringId: 'rule_bill_cash',
      occurrenceDate: '2026-01-03',
      date: '2026-01-04',
      note: 'Taxi',
      createdAt: FIXTURE_TIMESTAMP,
    });
    // Cash loses the original outflow; bank takes the new one.
    expect(getAccountBalance(updated, 'acct_cash')).toBe(560000 + 120000);
    expect(getAccountBalance(updated, 'acct_bank')).toBe(2055000 - 150000);
    expect(updated.ledger.updatedAt).toBe(NOW);
    expect(validateLedgerData(updated).ok).toBe(true);
    expect(JSON.stringify(ledger)).toBe(before);
  });

  it('edits an income while preserving job, period, and hour-log links', () => {
    const ledger = cloneLedger(populatedLedgerData);
    ledger.transactions = ledger.transactions.map((item) =>
      item.id === 'txn_salary'
        ? { ...item, jobId: 'job_monthly', periodKey: '2026-01-01' }
        : item
    );
    ledger.jobs = ledger.jobs.map((job) =>
      job.id === 'job_monthly'
        ? { ...job, postedPeriodKeys: ['2026-01-01'] }
        : job
    );
    const original = requireTransaction(ledger, 'txn_salary');
    if (original.type !== 'income') throw new Error('Expected income fixture');

    const updated = expectOk(
      updateTransaction(
        ledger,
        'txn_salary',
        {
          type: 'income',
          amount: 900000,
          accountId: 'acct_bank',
          categoryId: 'income:salary',
          date: '2026-01-05',
          note: 'Adjusted',
        },
        createContext()
      )
    );
    const salary = requireTransaction(updated, 'txn_salary');
    if (salary.type !== 'income') throw new Error('Expected income after update');
    expect(salary).toMatchObject({
      id: 'txn_salary',
      amount: 900000,
      accountId: 'acct_bank',
      categoryId: 'income:salary',
      date: '2026-01-05',
      note: 'Adjusted',
      recurringId: original.recurringId,
      occurrenceDate: original.occurrenceDate,
      jobId: 'job_monthly',
      periodKey: '2026-01-01',
      hourLogId: null,
    });
    expect(updated.jobs.find((job) => job.id === 'job_monthly')?.postedPeriodKeys).toEqual([
      '2026-01-01',
    ]);

    const hourlyUpdated = expectOk(
      updateTransaction(
        populatedLedgerData,
        'txn_hourly',
        {
          type: 'income',
          amount: 600000,
          accountId: 'acct_cash',
          categoryId: 'income:freelance',
          date: '2026-01-25',
          note: 'Tutoring',
        },
        createContext()
      )
    );
    const hourly = requireTransaction(hourlyUpdated, 'txn_hourly');
    if (hourly.type !== 'income') throw new Error('Expected hourly income');
    expect(hourly).toMatchObject({
      jobId: 'job_hourly',
      hourLogId: 'hour_1',
      periodKey: null,
      amount: 600000,
      date: '2026-01-25',
    });
    expect(validateLedgerData(hourlyUpdated).ok).toBe(true);
  });

  it('edits both transfer legs when invoked from either leg', () => {
    const updated = expectOk(
      updateTransaction(
        populatedLedgerData,
        'txn_transfer_in',
        {
          type: 'transfer',
          fromAccountId: 'acct_bank',
          toAccountId: 'acct_card',
          amount: 300000,
          date: '2026-01-11',
          note: 'Moved',
        },
        createContext()
      )
    );
    const outLeg = requireTransaction(updated, 'txn_transfer_out');
    const inLeg = requireTransaction(updated, 'txn_transfer_in');
    if (outLeg.type !== 'transfer' || inLeg.type !== 'transfer') {
      throw new Error('Expected transfer legs');
    }
    expect(outLeg).toEqual({
      id: 'txn_transfer_out',
      type: 'transfer',
      amount: 300000,
      accountId: 'acct_bank',
      transferId: 'transfer_1',
      direction: 'out',
      date: '2026-01-11',
      note: 'Moved',
      createdAt: FIXTURE_TIMESTAMP,
    });
    expect(inLeg).toEqual({
      id: 'txn_transfer_in',
      type: 'transfer',
      amount: 300000,
      accountId: 'acct_card',
      transferId: 'transfer_1',
      direction: 'in',
      date: '2026-01-11',
      note: 'Moved',
      createdAt: FIXTURE_TIMESTAMP,
    });
    // Cash no longer loses 200k; bank loses 300k; card gains 300k.
    expect(getAccountBalance(updated, 'acct_cash')).toBe(560000 + 200000);
    expect(getAccountBalance(updated, 'acct_bank')).toBe(2055000 - 200000 - 300000);
    expect(getAccountBalance(updated, 'acct_card')).toBe(-250000 + 300000);
    expect(getTotalBalance(updated)).toBe(getTotalBalance(populatedLedgerData));
    expect(validateLedgerData(updated).ok).toBe(true);
  });

  it('edits a signed adjustment without changing type or createdAt', () => {
    const updated = expectOk(
      updateTransaction(
        populatedLedgerData,
        'txn_adj_pos',
        {
          type: 'adjustment',
          amount: -5000,
          accountId: 'acct_card',
          date: '2026-01-12',
          note: 'Signed correction',
        },
        createContext()
      )
    );
    expect(requireTransaction(updated, 'txn_adj_pos')).toEqual({
      id: 'txn_adj_pos',
      type: 'adjustment',
      amount: -5000,
      accountId: 'acct_card',
      date: '2026-01-12',
      note: 'Signed correction',
      createdAt: FIXTURE_TIMESTAMP,
    });
    expect(getAccountBalance(updated, 'acct_cash')).toBe(560000 - 30000);
    expect(getAccountBalance(updated, 'acct_card')).toBe(-250000 - 5000);
    expect(validateLedgerData(updated).ok).toBe(true);
  });

  it('keeps an unchanged archived category on edit and allows clearing it', () => {
    const kept = expectOk(
      updateTransaction(
        populatedLedgerData,
        'txn_old_category',
        {
          type: 'expense',
          amount: 30000,
          accountId: 'acct_cash',
          categoryId: 'cat_old',
          date: '2026-01-10',
          note: null,
        },
        createContext()
      )
    );
    expect(requireTransaction(kept, 'txn_old_category')).toMatchObject({
      amount: 30000,
      categoryId: 'cat_old',
    });

    const cleared = expectOk(
      updateTransaction(
        populatedLedgerData,
        'txn_old_category',
        {
          type: 'expense',
          amount: 30000,
          accountId: 'acct_cash',
          categoryId: null,
          date: '2026-01-10',
          note: null,
        },
        createContext()
      )
    );
    expect(requireTransaction(cleared, 'txn_old_category')).toMatchObject({
      categoryId: null,
    });
  });

  it('returns typed errors for missing ids, mismatched types, and invalid edits', () => {
    const before = JSON.stringify(populatedLedgerData);
    expect(
      updateTransaction(populatedLedgerData, 'txn_missing', expenseInput, createContext())
    ).toEqual({ ok: false, error: 'transaction_not_found' });

    expect(
      updateTransaction(
        populatedLedgerData,
        'txn_food',
        {
          type: 'income',
          amount: 1000,
          accountId: 'acct_cash',
          categoryId: 'income:salary',
          date: '2026-01-20',
          note: null,
        },
        createContext()
      )
    ).toEqual({ ok: false, error: 'transaction_type_mismatch' });

    expect(
      updateTransaction(
        populatedLedgerData,
        'txn_debt_pay',
        {
          type: 'expense',
          amount: 1000,
          accountId: 'acct_cash',
          categoryId: 'expense:bills',
          date: '2026-01-20',
          note: null,
        },
        createContext()
      )
    ).toEqual({ ok: false, error: 'transaction_type_mismatch' });

    expect(
      updateTransaction(
        populatedLedgerData,
        'txn_food',
        { ...expenseInput, date: '2026-03-01' },
        createContext()
      )
    ).toEqual({ ok: false, error: 'transaction_date_future' });

    expect(
      updateTransaction(
        populatedLedgerData,
        'txn_food',
        { ...expenseInput, accountId: 'acct_old' },
        createContext()
      )
    ).toEqual({ ok: false, error: 'transaction_account_archived' });
    expect(JSON.stringify(populatedLedgerData)).toBe(before);
  });
});

describe('deleteTransaction', () => {
  it('deletes an expense and leaves other collections untouched', () => {
    const deleted = expectOk(
      deleteTransaction(populatedLedgerData, 'txn_food', createContext())
    );
    expect(deleted.transactions.some((item) => item.id === 'txn_food')).toBe(false);
    expect(deleted.transactions).toHaveLength(
      populatedLedgerData.transactions.length - 1
    );
    expect(deleted.accounts).toEqual(populatedLedgerData.accounts);
    expect(deleted.recurringRules).toEqual(populatedLedgerData.recurringRules);
    expect(deleted.jobs).toEqual(populatedLedgerData.jobs);
    expect(deleted.hourLogs).toEqual(populatedLedgerData.hourLogs);
    expect(getAccountBalance(deleted, 'acct_cash')).toBe(560000 + 120000);
    expect(validateLedgerData(deleted).ok).toBe(true);
  });

  it('reverts a recurring rule currentDueDate to the deleted occurrence', () => {
    const deleted = expectOk(
      deleteTransaction(populatedLedgerData, 'txn_debt_pay', createContext())
    );
    const rule = deleted.recurringRules.find(
      (item) => item.id === 'rule_debt_pay'
    );
    expect(rule).toMatchObject({
      currentDueDate: '2026-01-05',
      updatedAt: NOW,
    });
    expect(getAccountBalance(deleted, 'acct_cash')).toBe(560000 + 115000);
    expect(validateLedgerData(deleted).ok).toBe(true);
  });

  it('never moves currentDueDate forward when it is already earlier', () => {
    const ledger = cloneLedger(populatedLedgerData);
    ledger.recurringRules = ledger.recurringRules.map((rule) =>
      rule.id === 'rule_debt_pay'
        ? { ...rule, currentDueDate: '2026-02-05' }
        : rule
    );
    ledger.transactions = ledger.transactions.map((item) =>
      item.id === 'txn_debt_pay'
        ? { ...item, occurrenceDate: '2026-02-05' }
        : item
    );
    const originalRule = ledger.recurringRules.find(
      (rule) => rule.id === 'rule_debt_pay'
    );
    const deleted = expectOk(
      deleteTransaction(ledger, 'txn_debt_pay', createContext())
    );
    expect(deleted.recurringRules.find((rule) => rule.id === 'rule_debt_pay')).toEqual(
      originalRule
    );
  });

  it('deletes both legs when deleting either side of a transfer', () => {
    const deleted = expectOk(
      deleteTransaction(populatedLedgerData, 'txn_transfer_out', createContext())
    );
    expect(
      deleted.transactions.filter((item) => item.type === 'transfer')
    ).toEqual([]);
    expect(deleted.transactions).toHaveLength(
      populatedLedgerData.transactions.length - 2
    );
    expect(getAccountBalance(deleted, 'acct_cash')).toBe(560000 + 200000);
    expect(getAccountBalance(deleted, 'acct_bank')).toBe(2055000 - 200000);
    expect(getTotalBalance(deleted)).toBe(getTotalBalance(populatedLedgerData));
    expect(validateLedgerData(deleted).ok).toBe(true);
  });

  it('deletes the linked hour log when deleting hourly income', () => {
    const deleted = expectOk(
      deleteTransaction(populatedLedgerData, 'txn_hourly', createContext())
    );
    expect(deleted.transactions.some((item) => item.id === 'txn_hourly')).toBe(false);
    expect(deleted.hourLogs).toEqual([]);
    expect(deleted.jobs).toEqual(populatedLedgerData.jobs);
    expect(validateLedgerData(deleted).ok).toBe(true);
  });

  it('keeps postedPeriodKeys when deleting auto-posted salary income', () => {
    const ledger = cloneLedger(populatedLedgerData);
    ledger.jobs = ledger.jobs.map((job) =>
      job.id === 'job_monthly'
        ? { ...job, postedPeriodKeys: ['2026-01-01'] }
        : job
    );
    ledger.transactions = [
      ...ledger.transactions,
      {
        id: 'txn_salary_auto',
        type: 'income',
        amount: 8000000,
        accountId: 'acct_bank',
        categoryId: 'income:salary',
        recurringId: null,
        occurrenceDate: null,
        jobId: 'job_monthly',
        periodKey: '2026-01-01',
        hourLogId: null,
        date: '2026-01-25',
        note: null,
        createdAt: FIXTURE_TIMESTAMP,
      },
    ];
    expect(validateLedgerData(ledger).ok).toBe(true);

    const deleted = expectOk(
      deleteTransaction(ledger, 'txn_salary_auto', createContext())
    );
    expect(
      deleted.transactions.some((item) => item.id === 'txn_salary_auto')
    ).toBe(false);
    expect(deleted.jobs).toEqual(ledger.jobs);
    expect(
      deleted.jobs.find((job) => job.id === 'job_monthly')?.postedPeriodKeys
    ).toEqual(['2026-01-01']);
    expect(getAccountBalance(deleted, 'acct_bank')).toBe(
      getAccountBalance(ledger, 'acct_bank') - 8000000
    );
    expect(validateLedgerData(deleted).ok).toBe(true);
  });

  it('deletes an adjustment without touching recurring rules', () => {
    const deleted = expectOk(
      deleteTransaction(populatedLedgerData, 'txn_adj_neg', createContext())
    );
    expect(deleted.transactions.some((item) => item.id === 'txn_adj_neg')).toBe(
      false
    );
    expect(deleted.recurringRules).toEqual(populatedLedgerData.recurringRules);
    expect(getAccountBalance(deleted, 'acct_cash')).toBe(560000 + 10000);
    expect(validateLedgerData(deleted).ok).toBe(true);
  });

  it('returns not_found for a missing transaction and leaves the ledger unchanged', () => {
    const before = JSON.stringify(populatedLedgerData);
    expect(
      deleteTransaction(populatedLedgerData, 'txn_missing', createContext())
    ).toEqual({ ok: false, error: 'transaction_not_found' });
    expect(JSON.stringify(populatedLedgerData)).toBe(before);
  });
});
