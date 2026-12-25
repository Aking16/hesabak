import {
  emptyLedgerData,
  negativeBalanceLedgerData,
  populatedLedgerData,
} from '../../mock/fixtures';
import type { Budget, LedgerData, Transaction } from '../../types';
import {
  getDashboardSummary,
  getPeriodTotals,
  getRecentTransactions,
} from '../index';

const CREATED_AT = '2026-01-01T00:00:00.000Z';

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

function makeBudget(overrides: Partial<Budget> = {}): Budget {
  return {
    id: 'budget_test',
    scope: 'overall',
    categoryId: null,
    period: 'monthly',
    amount: 100000,
    archived: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function expense(
  id: string,
  amount: number,
  date: string,
  createdAt: string = CREATED_AT
): Transaction {
  return {
    id,
    type: 'expense',
    amount,
    accountId: 'acct_main',
    categoryId: null,
    recurringId: null,
    occurrenceDate: null,
    date,
    note: null,
    createdAt,
  };
}

function income(id: string, amount: number, date: string): Transaction {
  return {
    id,
    type: 'income',
    amount,
    accountId: 'acct_main',
    categoryId: null,
    recurringId: null,
    occurrenceDate: null,
    jobId: null,
    periodKey: null,
    hourLogId: null,
    date,
    note: null,
    createdAt: CREATED_AT,
  };
}

function debtPayment(
  id: string,
  principal: number,
  interest: number,
  date: string,
  direction: 'payable' | 'receivable'
): Transaction {
  return {
    id,
    type: 'debt_payment',
    principal,
    interest,
    accountId: 'acct_main',
    recurringId: 'rule_debt',
    direction,
    categoryId: null,
    occurrenceDate: date,
    date,
    note: null,
    createdAt: CREATED_AT,
  };
}

function transferLeg(
  id: string,
  amount: number,
  date: string,
  direction: 'in' | 'out'
): Transaction {
  return {
    id,
    type: 'transfer',
    amount,
    accountId: 'acct_main',
    transferId: 'transfer_1',
    direction,
    date,
    note: null,
    createdAt: CREATED_AT,
  };
}

function adjustment(id: string, amount: number, date: string): Transaction {
  return {
    id,
    type: 'adjustment',
    amount,
    accountId: 'acct_main',
    date,
    note: null,
    createdAt: CREATED_AT,
  };
}

describe('getPeriodTotals (spec 08 AC-3 / DATA_MODEL aggregates)', () => {
  it('computes Gregorian day/week/month totals including debt interest only', () => {
    expect(
      getPeriodTotals(populatedLedgerData, 'month', '2026-01-15')
    ).toEqual({
      period: 'month',
      range: { start: '2026-01-01', end: '2026-01-31' },
      income: 805000,
      expense: 200000,
      net: 605000,
    });

    // Jan 5 holds only a payable debt payment: interest counts, principal does not.
    expect(
      getPeriodTotals(populatedLedgerData, 'day', '2026-01-05')
    ).toEqual({
      period: 'day',
      range: { start: '2026-01-05', end: '2026-01-05' },
      income: 0,
      expense: 15000,
      net: -15000,
    });

    // Jan 6 holds only a receivable debt payment: interest is income, principal excluded.
    expect(
      getPeriodTotals(populatedLedgerData, 'day', '2026-01-06')
    ).toEqual({
      period: 'day',
      range: { start: '2026-01-06', end: '2026-01-06' },
      income: 5000,
      expense: 0,
      net: 5000,
    });

    // Gregorian week containing Wed Jan 7 2026: Mon Jan 5 .. Sun Jan 11.
    expect(
      getPeriodTotals(populatedLedgerData, 'week', '2026-01-07')
    ).toEqual({
      period: 'week',
      range: { start: '2026-01-05', end: '2026-01-11' },
      income: 5000,
      expense: 80000,
      net: -75000,
    });

    expect(
      getPeriodTotals(populatedLedgerData, 'month', '2026-02-15')
    ).toEqual({
      period: 'month',
      range: { start: '2026-02-01', end: '2026-02-28' },
      income: 500000,
      expense: 0,
      net: 500000,
    });
  });

  it('computes Jalali day/week/month totals using the ledger calendar', () => {
    const data = cloneLedger(populatedLedgerData);
    data.ledger.calendar = 'jalali';

    // Bahman 1404: Jan 21 2026 .. Feb 19 2026 contains only the Feb 10 hourly income.
    expect(getPeriodTotals(data, 'month', '2026-01-25')).toEqual({
      period: 'month',
      range: { start: '2026-01-21', end: '2026-02-19' },
      income: 500000,
      expense: 0,
      net: 500000,
    });

    // Dey 1404: Dec 22 2025 .. Jan 20 2026 contains all January transactions.
    expect(getPeriodTotals(data, 'month', '2026-01-15')).toEqual({
      period: 'month',
      range: { start: '2025-12-22', end: '2026-01-20' },
      income: 805000,
      expense: 200000,
      net: 605000,
    });

    // Jalali week containing Wed Jan 7: Sat Jan 3 .. Fri Jan 9.
    expect(getPeriodTotals(data, 'week', '2026-01-07')).toEqual({
      period: 'week',
      range: { start: '2026-01-03', end: '2026-01-09' },
      income: 5000,
      expense: 175000,
      net: -170000,
    });

    // Day periods are calendar-independent.
    expect(getPeriodTotals(data, 'day', '2026-01-05')).toEqual({
      period: 'day',
      range: { start: '2026-01-05', end: '2026-01-05' },
      income: 0,
      expense: 15000,
      net: -15000,
    });
  });

  it('excludes transfers, adjustments, debt principal, and income/expense cross terms', () => {
    const data: LedgerData = {
      ...emptyLedgerData,
      transactions: [
        income('i1', 1000, '2026-03-10'),
        expense('e1', 400, '2026-03-10'),
        debtPayment('d_rec', 9999, 25, '2026-03-10', 'receivable'),
        debtPayment('d_pay', 8888, 125, '2026-03-10', 'payable'),
        transferLeg('t_out', 5000, '2026-03-10', 'out'),
        transferLeg('t_in', 5000, '2026-03-10', 'in'),
        adjustment('a_pos', 300, '2026-03-10'),
        adjustment('a_neg', -200, '2026-03-10'),
      ],
    };

    expect(getPeriodTotals(data, 'day', '2026-03-10')).toEqual({
      period: 'day',
      range: { start: '2026-03-10', end: '2026-03-10' },
      income: 1025,
      expense: 525,
      net: 500,
    });
  });

  it('reports negative net when expenses exceed income', () => {
    const summary = getPeriodTotals(
      negativeBalanceLedgerData,
      'month',
      '2026-01-15'
    );
    expect(summary).toEqual({
      period: 'month',
      range: { start: '2026-01-01', end: '2026-01-31' },
      income: 0,
      expense: 25000,
      net: -25000,
    });
  });
});

describe('getRecentTransactions (spec 08 AC-7)', () => {
  it('returns the last 5 transactions across all types sorted date desc then createdAt/id desc', () => {
    expect(
      getRecentTransactions(populatedLedgerData).map((item) => item.id)
    ).toEqual([
      'txn_hourly',
      'txn_old_category',
      'txn_old_expense',
      'txn_adj_neg',
      'txn_adj_pos',
    ]);
  });

  it('does not collapse transfer legs and honors custom counts', () => {
    expect(
      getRecentTransactions(populatedLedgerData, 9).map((item) => item.id)
    ).toEqual([
      'txn_hourly',
      'txn_old_category',
      'txn_old_expense',
      'txn_adj_neg',
      'txn_adj_pos',
      'txn_debt_rec',
      'txn_debt_pay',
      'txn_transfer_out',
      'txn_transfer_in',
    ]);

    const all = getRecentTransactions(populatedLedgerData, 100);
    expect(all).toHaveLength(populatedLedgerData.transactions.length);
    expect(new Set(all.map((item) => item.type))).toEqual(
      new Set(['expense', 'income', 'transfer', 'debt_payment', 'adjustment'])
    );

    expect(getRecentTransactions(populatedLedgerData, 0)).toEqual([]);
    expect(getRecentTransactions(populatedLedgerData, -3)).toEqual([]);
    expect(getRecentTransactions(emptyLedgerData)).toEqual([]);
  });

  it('tie-breaks same date by createdAt desc then id desc without mutating input', () => {
    const transactions: Transaction[] = [
      expense('txn_b', 100, '2026-01-02', '2026-01-01T10:00:00.000Z'),
      expense('txn_a', 100, '2026-01-02', '2026-01-02T10:00:00.000Z'),
      expense('txn_c', 100, '2026-01-02', '2026-01-02T10:00:00.000Z'),
      expense('txn_newest_date', 100, '2026-01-03', '2026-01-01T09:00:00.000Z'),
    ];
    const originalOrder = transactions.map((item) => item.id);
    const data: LedgerData = { ...emptyLedgerData, transactions };

    expect(getRecentTransactions(data, 4).map((item) => item.id)).toEqual([
      'txn_newest_date',
      'txn_c',
      'txn_a',
      'txn_b',
    ]);
    expect(transactions.map((item) => item.id)).toEqual(originalOrder);
  });
});

describe('getDashboardSummary (spec 08 selector composition)', () => {
  it('composes balances, period totals, budgets, dues, debts, and recent rows', () => {
    const summary = getDashboardSummary(populatedLedgerData, {
      period: 'month',
      today: '2026-02-10',
    });

    expect(summary.asOf).toBe('2026-02-10');
    expect(summary.calendar).toBe('gregorian');
    expect(summary.totalBalance).toBe(2365000);
    expect(
      summary.accounts.map((row) => ({ id: row.account.id, balance: row.balance }))
    ).toEqual([
      { id: 'acct_cash', balance: 560000 },
      { id: 'acct_bank', balance: 2055000 },
      { id: 'acct_card', balance: -250000 },
    ]);
    expect(summary.accounts.some((row) => row.account.id === 'acct_old')).toBe(
      false
    );

    expect(summary.period).toEqual({
      period: 'month',
      range: { start: '2026-02-01', end: '2026-02-28' },
      income: 500000,
      expense: 0,
      net: 500000,
    });

    expect(summary.budgets.hasAnyForPeriod).toBe(true);
    expect(summary.budgets.overall).toMatchObject({
      budget: { id: 'budget_overall' },
      spent: 0,
      remaining: 2000000,
      ratio: 0,
      status: 'ok',
    });
    expect(
      summary.budgets.categories.map((row) => ({
        id: row.budget.id,
        spent: row.spent,
        remaining: row.remaining,
        ratio: row.ratio,
        status: row.status,
      }))
    ).toEqual([
      {
        id: 'budget_food',
        spent: 0,
        remaining: 500000,
        ratio: 0,
        status: 'ok',
      },
      {
        id: 'budget_old_category',
        spent: 0,
        remaining: 100000,
        ratio: 0,
        status: 'ok',
      },
    ]);

    expect(
      summary.due.items.map((item) => ({
        id: item.rule.id,
        remainingPrincipal: item.remainingPrincipal,
      }))
    ).toEqual([
      { id: 'rule_debt_pay', remainingPrincipal: 200000 },
      { id: 'rule_debt_rec', remainingPrincipal: 50000 },
      { id: 'rule_bill_cash', remainingPrincipal: null },
    ]);
    expect(summary.due.hasActiveRecurringRules).toBe(true);

    expect(summary.debts).toEqual({
      payableRemaining: 200000,
      receivableRemaining: 50000,
      hasOutstanding: true,
    });

    expect(summary.recent.map((item) => item.id)).toEqual([
      'txn_hourly',
      'txn_old_category',
      'txn_old_expense',
      'txn_adj_neg',
      'txn_adj_pos',
    ]);
  });

  it('uses today for budget spending and can have no due items while active rules exist', () => {
    const summary = getDashboardSummary(populatedLedgerData, {
      period: 'month',
      today: '2026-01-15',
    });

    expect(summary.period).toEqual({
      period: 'month',
      range: { start: '2026-01-01', end: '2026-01-31' },
      income: 805000,
      expense: 200000,
      net: 605000,
    });
    expect(summary.budgets.overall).toMatchObject({
      budget: { id: 'budget_overall' },
      spent: 200000,
      remaining: 1800000,
      status: 'ok',
    });
    expect(summary.budgets.overall?.ratio).toBeCloseTo(0.1);
    expect(
      summary.budgets.categories.map((row) => ({
        id: row.budget.id,
        spent: row.spent,
        remaining: row.remaining,
        ratio: row.ratio,
        status: row.status,
      }))
    ).toEqual([
      {
        id: 'budget_food',
        spent: 120000,
        remaining: 380000,
        ratio: 0.24,
        status: 'ok',
      },
      {
        id: 'budget_old_category',
        spent: 25000,
        remaining: 75000,
        ratio: 0.25,
        status: 'ok',
      },
    ]);

    // Active rules all fall due in February, beyond Jan 15 + 7.
    expect(summary.due).toEqual({
      items: [],
      hasActiveRecurringRules: true,
    });
  });

  it('maps budget statuses ok/at-limit/over-budget into rows', () => {
    const atLimit = cloneLedger(populatedLedgerData);
    const atLimitOverall = atLimit.budgets.find(
      (budget) => budget.id === 'budget_overall'
    );
    if (!atLimitOverall) throw new Error('Missing fixture budget');
    atLimitOverall.amount = 200000;

    const atLimitSummary = getDashboardSummary(atLimit, {
      period: 'month',
      today: '2026-01-15',
    });
    expect(atLimitSummary.budgets.overall).toMatchObject({
      spent: 200000,
      remaining: 0,
      ratio: 1,
      status: 'at-limit',
    });

    const over = cloneLedger(populatedLedgerData);
    const overOverall = over.budgets.find(
      (budget) => budget.id === 'budget_overall'
    );
    if (!overOverall) throw new Error('Missing fixture budget');
    overOverall.amount = 100000;

    const overSummary = getDashboardSummary(over, {
      period: 'month',
      today: '2026-01-15',
    });
    expect(overSummary.budgets.overall).toMatchObject({
      spent: 200000,
      remaining: -100000,
      ratio: 2,
      status: 'over-budget',
    });
  });

  it('maps day/week/month to daily/weekly/monthly budgets', () => {
    const data = cloneLedger(populatedLedgerData);
    data.budgets.push(
      makeBudget({ id: 'budget_daily', period: 'daily', amount: 100000 }),
      makeBudget({ id: 'budget_weekly', period: 'weekly', amount: 50000 }),
      makeBudget({
        id: 'budget_weekly_bills',
        scope: 'category',
        categoryId: 'expense:bills',
        period: 'weekly',
        amount: 20000,
      }),
      makeBudget({
        id: 'budget_daily_food',
        scope: 'category',
        categoryId: 'expense:food',
        period: 'daily',
        amount: 100000,
      })
    );

    const day = getDashboardSummary(data, {
      period: 'day',
      today: '2026-01-05',
    });
    expect(day.period).toEqual({
      period: 'day',
      range: { start: '2026-01-05', end: '2026-01-05' },
      income: 0,
      expense: 15000,
      net: -15000,
    });
    expect(day.budgets.overall).toMatchObject({
      budget: { id: 'budget_daily' },
      spent: 15000,
      remaining: 85000,
      ratio: 0.15,
      status: 'ok',
    });
    expect(day.budgets.categories.map((row) => row.budget.id)).toEqual([
      'budget_daily_food',
    ]);
    expect(day.budgets.categories[0]).toMatchObject({
      spent: 0,
      remaining: 100000,
      ratio: 0,
      status: 'ok',
    });
    expect(day.budgets.hasAnyForPeriod).toBe(true);

    const week = getDashboardSummary(data, {
      period: 'week',
      today: '2026-01-07',
    });
    expect(week.period).toEqual({
      period: 'week',
      range: { start: '2026-01-05', end: '2026-01-11' },
      income: 5000,
      expense: 80000,
      net: -75000,
    });
    expect(week.budgets.overall).toMatchObject({
      budget: { id: 'budget_weekly' },
      spent: 80000,
      remaining: -30000,
      ratio: 1.6,
      status: 'over-budget',
    });
    expect(week.budgets.categories.map((row) => row.budget.id)).toEqual([
      'budget_weekly_bills',
    ]);
    expect(week.budgets.categories[0]).toMatchObject({
      spent: 15000,
      remaining: 5000,
      ratio: 0.75,
      status: 'ok',
    });

    const month = getDashboardSummary(data, {
      period: 'month',
      today: '2026-01-15',
    });
    expect(month.budgets.overall?.budget.id).toBe('budget_overall');
    expect(month.budgets.categories.map((row) => row.budget.id)).toEqual([
      'budget_food',
      'budget_old_category',
    ]);
  });

  it('reports no budgets when none match the selected period type', () => {
    const day = getDashboardSummary(populatedLedgerData, {
      period: 'day',
      today: '2026-01-05',
    });
    expect(day.budgets).toEqual({
      hasAnyForPeriod: false,
      overall: null,
      categories: [],
    });
    expect(day.period.expense).toBe(15000);

    const week = getDashboardSummary(populatedLedgerData, {
      period: 'week',
      today: '2026-01-07',
    });
    expect(week.budgets).toEqual({
      hasAnyForPeriod: false,
      overall: null,
      categories: [],
    });
  });

  it('composes an empty dashboard safely', () => {
    const summary = getDashboardSummary(emptyLedgerData, {
      period: 'month',
      today: '2026-01-15',
    });

    expect(summary).toEqual({
      asOf: '2026-01-15',
      calendar: 'gregorian',
      totalBalance: 0,
      accounts: [{ account: emptyLedgerData.accounts[0], balance: 0 }],
      period: {
        period: 'month',
        range: { start: '2026-01-01', end: '2026-01-31' },
        income: 0,
        expense: 0,
        net: 0,
      },
      budgets: { hasAnyForPeriod: false, overall: null, categories: [] },
      due: { items: [], hasActiveRecurringRules: false },
      debts: {
        payableRemaining: 0,
        receivableRemaining: 0,
        hasOutstanding: false,
      },
      recent: [],
    });
  });

  it('reports negative total balance and negative account balances', () => {
    const summary = getDashboardSummary(negativeBalanceLedgerData, {
      period: 'month',
      today: '2026-01-15',
    });
    expect(summary.totalBalance).toBe(-425000);
    expect(
      summary.accounts.map((row) => ({
        id: row.account.id,
        balance: row.balance,
      }))
    ).toEqual([
      { id: 'acct_neg', balance: -525000 },
      { id: 'acct_save', balance: 100000 },
    ]);
  });

  it('uses the ledger canonical calendar for ranges and totals', () => {
    const jalali = cloneLedger(populatedLedgerData);
    jalali.ledger.calendar = 'jalali';

    const summary = getDashboardSummary(jalali, {
      period: 'month',
      today: '2026-01-25',
    });
    expect(summary.calendar).toBe('jalali');
    expect(summary.period).toEqual({
      period: 'month',
      range: { start: '2026-01-21', end: '2026-02-19' },
      income: 500000,
      expense: 0,
      net: 500000,
    });
    expect(summary.budgets.overall).toMatchObject({
      spent: 0,
      status: 'ok',
    });
    expect(
      summary.budgets.categories.every((row) => row.spent === 0)
    ).toBe(true);
  });

  it('reports no active recurring rules or outstanding debts when only inactive rules exist', () => {
    const inactiveRules = populatedLedgerData.recurringRules.filter(
      (rule) => rule.id === 'rule_archived' || rule.id === 'rule_completed'
    );
    const pausedBill = populatedLedgerData.recurringRules.find(
      (rule) => rule.id === 'rule_bill_cash'
    );
    if (!pausedBill) throw new Error('Missing fixture rule');

    const data: LedgerData = {
      ...emptyLedgerData,
      recurringRules: [...inactiveRules, { ...pausedBill, paused: true }],
    };
    const summary = getDashboardSummary(data, {
      period: 'month',
      today: '2026-02-10',
    });
    expect(summary.due).toEqual({
      items: [],
      hasActiveRecurringRules: false,
    });
    expect(summary.debts).toEqual({
      payableRemaining: 0,
      receivableRemaining: 0,
      hasOutstanding: false,
    });
  });
});
