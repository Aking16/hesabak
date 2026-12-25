import
  {
    populatedLedgerData,
  } from '../../mock/fixtures';
import { validateLedgerData } from '../../schemas/ledger-schema';
import { debtRemaining, getAccountBalance } from '../../selectors';
import type {
  BillRule,
  DebtRule,
  FinanceResult,
  LedgerData,
  RecurringRule,
} from '../../types';
import {
  createMutationContext,
  deleteTransaction,
  settleRecurringOccurrence,
  type MutationContext,
} from '../mutations';

const NOW = '2026-04-20T10:00:00.000Z';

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

function findRule<T extends 'bill' | 'debt'>(
  data: LedgerData,
  id: string
): T extends 'bill' ? BillRule : DebtRule {
  const rule = data.recurringRules.find((item) => item.id === id);
  if (!rule) throw new Error(`Missing rule ${id}`);
  return rule as T extends 'bill' ? BillRule : DebtRule;
}

function requireRule(data: LedgerData, id: string): RecurringRule {
  const rule = data.recurringRules.find((item) => item.id === id);
  if (!rule) throw new Error(`Missing rule ${id}`);
  return rule;
}

function billInput(overrides: Record<string, unknown> = {}) {
  return {
    occurrenceDate: '2026-02-15',
    settledDate: '2026-02-18',
    accountId: 'acct_cash',
    note: '  February rent ',
    ...overrides,
  };
}

function debtInput(overrides: Record<string, unknown> = {}) {
  return {
    occurrenceDate: '2026-02-05',
    settledDate: '2026-02-06',
    accountId: 'acct_cash',
    note: null,
    ...overrides,
  };
}

describe('settleRecurringOccurrence rejections', () => {
  it('returns typed errors for missing, archived, paused, and completed rules', () => {
    const data = populatedLedgerData;

    expect(
      settleRecurringOccurrence(data, 'rule_missing', billInput(), createContext())
    ).toEqual({ ok: false, error: 'recurring_not_found' });

    expect(
      settleRecurringOccurrence(
        data,
        'rule_archived',
        billInput({
          occurrenceDate: '2026-02-01',
          settledDate: '2026-02-01',
        }),
        createContext()
      )
    ).toEqual({ ok: false, error: 'recurring_archived' });

    expect(
      settleRecurringOccurrence(data, 'rule_completed', billInput(), createContext())
    ).toEqual({ ok: false, error: 'recurring_completed' });

    const paused = cloneLedger(data);
    paused.recurringRules = paused.recurringRules.map((rule) =>
      rule.id === 'rule_bill_cash' ? { ...rule, paused: true } : rule
    );
    const before = JSON.stringify(paused);
    expect(
      settleRecurringOccurrence(paused, 'rule_bill_cash', billInput(), createContext())
    ).toEqual({ ok: false, error: 'recurring_paused' });
    expect(JSON.stringify(paused)).toBe(before);
  });

  it('validates through the settlement schema and leaves the ledger unchanged', () => {
    const before = JSON.stringify(populatedLedgerData);
    const cases: [unknown, string][] = [
      [billInput({ occurrenceDate: '2026-02-16' }), 'recurring_occurrence_mismatch'],
      [billInput({ settledDate: '2026-04-21' }), 'recurring_date_future'],
      [billInput({ settledDate: 'bad' }), 'recurring_date_invalid'],
      [billInput({ amount: 0 }), 'recurring_amount_invalid'],
      [billInput({ accountId: 'acct_bank' }), 'recurring_account_mismatch'],
      [billInput({ note: 'a'.repeat(281) }), 'transaction_note_too_long'],
    ];

    cases.forEach(([input, error], index) => {
      expect({
        index,
        result: settleRecurringOccurrence(
          populatedLedgerData,
          'rule_bill_cash',
          input,
          createContext()
        ),
      }).toEqual({ index, result: { ok: false, error } });
    });

    const debtBefore = JSON.stringify(populatedLedgerData);
    expect(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_pay',
        debtInput({ principal: 0, interest: 0 }),
        createContext()
      )
    ).toEqual({ ok: false, error: 'recurring_payment_zero' });
    expect(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_pay',
        debtInput({ principal: 200001, interest: 0 }),
        createContext()
      )
    ).toEqual({ ok: false, error: 'recurring_principal_invalid' });

    expect(JSON.stringify(populatedLedgerData)).toBe(before);
    expect(JSON.stringify(populatedLedgerData)).toBe(debtBefore);
  });

  it('rejects an archived bound account', () => {
    const data = cloneLedger(populatedLedgerData);
    data.accounts = data.accounts.map((account) =>
      account.id === 'acct_cash' ? { ...account, archived: true } : account
    );
    expect(
      settleRecurringOccurrence(data, 'rule_bill_cash', billInput(), createContext())
    ).toEqual({ ok: false, error: 'recurring_account_archived' });
  });
});

describe('settleRecurringOccurrence bills and subscriptions', () => {
  it('creates a linked payable expense with defaults and advances the pointer', () => {
    const before = JSON.stringify(populatedLedgerData);
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_bill_cash',
        billInput(),
        createContext()
      )
    );

    expect(settled.transactions).toHaveLength(
      populatedLedgerData.transactions.length + 1
    );
    const created = settled.transactions[settled.transactions.length - 1];
    expect(created).toEqual({
      id: 'new_txn_1',
      type: 'expense',
      amount: 150000,
      accountId: 'acct_cash',
      categoryId: 'expense:bills',
      recurringId: 'rule_bill_cash',
      occurrenceDate: '2026-02-15',
      date: '2026-02-18',
      note: 'February rent',
      createdAt: NOW,
    });
    expect(requireRule(settled, 'rule_bill_cash')).toEqual({
      ...findRule<'bill'>(populatedLedgerData, 'rule_bill_cash'),
      currentDueDate: '2026-03-15',
      completedAt: null,
      updatedAt: NOW,
    });
    expect(settled.ledger.updatedAt).toBe(NOW);
    expect(getAccountBalance(settled, 'acct_cash')).toBe(
      getAccountBalance(populatedLedgerData, 'acct_cash') - 150000
    );
    expect(validateLedgerData(settled).ok).toBe(true);
    expect(JSON.stringify(populatedLedgerData)).toBe(before);
  });

  it('allows overriding the bill amount without editing the rule', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_bill_cash',
        billInput({ amount: 175000, note: '' }),
        createContext()
      )
    );
    const created = settled.transactions[settled.transactions.length - 1];
    expect(created).toMatchObject({
      type: 'expense',
      amount: 175000,
      note: null,
    });
    expect(
      findRule<'bill'>(settled, 'rule_bill_cash').amount
    ).toBe(150000);
    expect(validateLedgerData(settled).ok).toBe(true);
  });

  it('creates a linked income for receivable subscriptions', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_sub_bank',
        {
          occurrenceDate: '2026-02-20',
          settledDate: '2026-02-20',
          accountId: 'acct_bank',
          note: 'Received',
        },
        createContext()
      )
    );

    const created = settled.transactions[settled.transactions.length - 1];
    expect(created).toEqual({
      id: 'new_txn_1',
      type: 'income',
      amount: 50000,
      accountId: 'acct_bank',
      categoryId: 'income:gift',
      recurringId: 'rule_sub_bank',
      occurrenceDate: '2026-02-20',
      jobId: null,
      periodKey: null,
      hourLogId: null,
      date: '2026-02-20',
      note: 'Received',
      createdAt: NOW,
    });
    expect(requireRule(settled, 'rule_sub_bank')).toMatchObject({
      currentDueDate: '2026-03-20',
      completedAt: null,
      updatedAt: NOW,
    });
    expect(getAccountBalance(settled, 'acct_bank')).toBe(
      getAccountBalance(populatedLedgerData, 'acct_bank') + 50000
    );
    expect(validateLedgerData(settled).ok).toBe(true);
  });

  it('completes only after the occurrence following the end date', () => {
    const data = cloneLedger(populatedLedgerData);
    data.recurringRules = data.recurringRules.map((rule) =>
      rule.id === 'rule_bill_cash'
        ? { ...rule, id: 'rule_bill_end', endDate: '2026-03-15' }
        : rule
    );

    const context = createContext();
    const first = expectOk(
      settleRecurringOccurrence(
        data,
        'rule_bill_end',
        billInput({ occurrenceDate: '2026-02-15' }),
        context
      )
    );
    expect(requireRule(first, 'rule_bill_end')).toMatchObject({
      currentDueDate: '2026-03-15',
      completedAt: null,
    });

    const second = expectOk(
      settleRecurringOccurrence(
        first,
        'rule_bill_end',
        billInput({
          occurrenceDate: '2026-03-15',
          settledDate: '2026-03-15',
        }),
        context
      )
    );
    expect(requireRule(second, 'rule_bill_end')).toMatchObject({
      currentDueDate: '2026-04-15',
      completedAt: NOW,
      updatedAt: NOW,
    });
    expect(validateLedgerData(second).ok).toBe(true);

    expect(
      settleRecurringOccurrence(
        second,
        'rule_bill_end',
        billInput({
          occurrenceDate: '2026-04-15',
          settledDate: '2026-04-15',
        }),
        context
      )
    ).toEqual({ ok: false, error: 'recurring_completed' });
  });

  it('supports daily, weekly, and yearly cadence arithmetic through addPeriods', () => {
    const data = cloneLedger(populatedLedgerData);
    data.recurringRules = data.recurringRules.map((rule) =>
      rule.id === 'rule_bill_cash'
        ? {
            ...rule,
            id: 'rule_bill_weekly',
            cadence: 'weekly' as const,
            interval: 2,
          }
        : rule
    );
    const settled = expectOk(
      settleRecurringOccurrence(
        data,
        'rule_bill_weekly',
        billInput({ occurrenceDate: '2026-02-15' }),
        createContext()
      )
    );
    expect(
      requireRule(settled, 'rule_bill_weekly').currentDueDate
    ).toBe('2026-03-01');
  });
});

describe('settleRecurringOccurrence debts', () => {
  it('records a partial payable split and decreases the remaining principal', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_pay',
        debtInput({
          principal: 120000,
          interest: 18000,
          note: '  February installment ',
        }),
        createContext()
      )
    );

    const created = settled.transactions[settled.transactions.length - 1];
    expect(created).toEqual({
      id: 'new_txn_1',
      type: 'debt_payment',
      principal: 120000,
      interest: 18000,
      accountId: 'acct_cash',
      recurringId: 'rule_debt_pay',
      direction: 'payable',
      categoryId: 'expense:bills',
      occurrenceDate: '2026-02-05',
      date: '2026-02-06',
      note: 'February installment',
      createdAt: NOW,
    });
    const rule = findRule<'debt'>(settled, 'rule_debt_pay');
    expect(rule).toMatchObject({
      currentDueDate: '2026-03-05',
      completedAt: null,
      updatedAt: NOW,
    });
    expect(debtRemaining(settled, rule)).toBe(80000);
    expect(getAccountBalance(settled, 'acct_cash')).toBe(
      getAccountBalance(populatedLedgerData, 'acct_cash') - 138000
    );
    expect(settled.ledger.updatedAt).toBe(NOW);
    expect(validateLedgerData(settled).ok).toBe(true);
  });

  it('defaults principal to remaining and completes a payable debt at zero', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_pay',
        debtInput(),
        createContext()
      )
    );
    const created = settled.transactions[settled.transactions.length - 1];
    expect(created).toMatchObject({
      type: 'debt_payment',
      principal: 200000,
      interest: 0,
      direction: 'payable',
    });
    const rule = findRule<'debt'>(settled, 'rule_debt_pay');
    expect(rule).toMatchObject({
      currentDueDate: '2026-03-05',
      completedAt: NOW,
      updatedAt: NOW,
    });
    expect(debtRemaining(settled, rule)).toBe(0);
    expect(validateLedgerData(settled).ok).toBe(true);
  });

  it('records receivable debt payments as income and completes at zero', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_rec',
        {
          occurrenceDate: '2026-02-06',
          settledDate: '2026-02-06',
          accountId: 'acct_bank',
          interest: 5000,
          note: null,
        },
        createContext()
      )
    );
    const created = settled.transactions[settled.transactions.length - 1];
    expect(created).toEqual({
      id: 'new_txn_1',
      type: 'debt_payment',
      principal: 50000,
      interest: 5000,
      accountId: 'acct_bank',
      recurringId: 'rule_debt_rec',
      direction: 'receivable',
      categoryId: 'income:gift',
      occurrenceDate: '2026-02-06',
      date: '2026-02-06',
      note: null,
      createdAt: NOW,
    });
    const rule = findRule<'debt'>(settled, 'rule_debt_rec');
    expect(rule).toMatchObject({
      currentDueDate: '2026-03-06',
      completedAt: NOW,
      updatedAt: NOW,
    });
    expect(debtRemaining(settled, rule)).toBe(0);
    expect(getAccountBalance(settled, 'acct_bank')).toBe(
      getAccountBalance(populatedLedgerData, 'acct_bank') + 55000
    );
    expect(validateLedgerData(settled).ok).toBe(true);
  });

  it('keeps the rule open for interest-only payments', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_pay',
        debtInput({ principal: 0, interest: 15000 }),
        createContext()
      )
    );
    const rule = findRule<'debt'>(settled, 'rule_debt_pay');
    expect(rule.completedAt).toBeNull();
    expect(debtRemaining(settled, rule)).toBe(200000);
    expect(validateLedgerData(settled).ok).toBe(true);
  });
});

describe('deleting a generated settlement transaction', () => {
  it('reverts the pointer and reopens a debt rule completed by that payment', () => {
    const settled = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_debt_rec',
        {
          occurrenceDate: '2026-02-06',
          settledDate: '2026-02-06',
          accountId: 'acct_bank',
          note: null,
        },
        createContext()
      )
    );
    const created = settled.transactions[settled.transactions.length - 1];
    expect(findRule<'debt'>(settled, 'rule_debt_rec').completedAt).toBe(NOW);

    const reverted = expectOk(
      deleteTransaction(settled, created.id, createContext())
    );
    const rule = findRule<'debt'>(reverted, 'rule_debt_rec');
    expect(rule).toMatchObject({
      currentDueDate: '2026-02-06',
      completedAt: null,
      paused: false,
      updatedAt: NOW,
    });
    expect(debtRemaining(reverted, rule)).toBe(50000);
    expect(validateLedgerData(reverted).ok).toBe(true);
  });

  it('reverts the pointer and reopens a bill completed by end-date passage', () => {
    const data = cloneLedger(populatedLedgerData);
    data.recurringRules = data.recurringRules.map((rule) =>
      rule.id === 'rule_bill_cash'
        ? { ...rule, id: 'rule_bill_end', endDate: '2026-02-15' }
        : rule
    );
    const settled = expectOk(
      settleRecurringOccurrence(
        data,
        'rule_bill_end',
        billInput({ occurrenceDate: '2026-02-15' }),
        createContext()
      )
    );
    expect(requireRule(settled, 'rule_bill_end')).toMatchObject({
      currentDueDate: '2026-03-15',
      completedAt: NOW,
    });

    const created = settled.transactions[settled.transactions.length - 1];
    const reverted = expectOk(
      deleteTransaction(settled, created.id, createContext())
    );
    expect(requireRule(reverted, 'rule_bill_end')).toMatchObject({
      currentDueDate: '2026-02-15',
      completedAt: null,
      updatedAt: NOW,
    });
    expect(validateLedgerData(reverted).ok).toBe(true);
  });

  it('advances the pointer back one occurrence at a time', () => {
    const context = createContext();
    const first = expectOk(
      settleRecurringOccurrence(
        populatedLedgerData,
        'rule_bill_cash',
        billInput({ occurrenceDate: '2026-02-15' }),
        context
      )
    );
    const second = expectOk(
      settleRecurringOccurrence(
        first,
        'rule_bill_cash',
        billInput({
          occurrenceDate: '2026-03-15',
          settledDate: '2026-03-15',
        }),
        context
      )
    );
    expect(requireRule(second, 'rule_bill_cash').currentDueDate).toBe(
      '2026-04-15'
    );

    const secondTxn = second.transactions[second.transactions.length - 1];
    const afterDeleteSecond = expectOk(
      deleteTransaction(second, secondTxn.id, context)
    );
    expect(
      requireRule(afterDeleteSecond, 'rule_bill_cash').currentDueDate
    ).toBe('2026-03-15');

    const firstTxn = afterDeleteSecond.transactions[
      afterDeleteSecond.transactions.length - 1
    ];
    const afterDeleteFirst = expectOk(
      deleteTransaction(afterDeleteSecond, firstTxn.id, context)
    );
    expect(
      requireRule(afterDeleteFirst, 'rule_bill_cash').currentDueDate
    ).toBe('2026-02-15');
    expect(validateLedgerData(afterDeleteFirst).ok).toBe(true);
  });
});
