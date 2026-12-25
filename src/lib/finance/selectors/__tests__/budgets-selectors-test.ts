import { emptyLedgerData, populatedLedgerData } from '../../mock/fixtures';
import type {
  Budget,
  Calendar,
  LedgerData,
  Transaction,
} from '../../types';
import {
  activeBudgetsForPeriod,
  budgetSpent,
  budgetStatus,
  topCategoryBudgets,
} from '../index';

function fixtureBudget(id: string): Budget {
  const found = populatedLedgerData.budgets.find((budget) => budget.id === id);
  if (!found) throw new Error(`Missing fixture budget: ${id}`);
  return found;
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

const CREATED_AT = '2026-01-01T00:00:00.000Z';

function makeDataWithTransactions(
  transactions: Transaction[],
  calendar: Calendar = 'gregorian'
): LedgerData {
  return {
    ...emptyLedgerData,
    ledger: { ...emptyLedgerData.ledger, calendar },
    transactions,
    budgets: [],
  };
}

function expense(
  id: string,
  amount: number,
  date: string,
  categoryId: string | null = null
): Transaction {
  return {
    id,
    type: 'expense',
    amount,
    accountId: 'acct_main',
    categoryId,
    recurringId: null,
    occurrenceDate: null,
    date,
    note: null,
    createdAt: CREATED_AT,
  };
}

function income(
  id: string,
  amount: number,
  date: string,
  categoryId: string | null = null
): Transaction {
  return {
    id,
    type: 'income',
    amount,
    accountId: 'acct_main',
    categoryId,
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
  direction: 'payable' | 'receivable',
  categoryId: string | null
): Transaction {
  return {
    id,
    type: 'debt_payment',
    principal,
    interest,
    accountId: 'acct_main',
    recurringId: 'rule_debt',
    direction,
    categoryId,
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

describe('budgetSpent (AC-2, AC-3)', () => {
  it('AC-2: counts expense transactions and payable debt interest for overall and category budgets', () => {
    const overall = fixtureBudget('budget_overall');
    expect(budgetSpent(populatedLedgerData, overall, '2026-01-15')).toBe(
      200000
    );

    const food = fixtureBudget('budget_food');
    expect(budgetSpent(populatedLedgerData, food, '2026-01-15')).toBe(120000);

    // Payable debt interest is attributed to the payment category.
    const bills = makeBudget({ scope: 'category', categoryId: 'expense:bills' });
    expect(budgetSpent(populatedLedgerData, bills, '2026-01-15')).toBe(15000);

    // Archived account's expense still counts; budgets are not per-account.
    const shopping = makeBudget({
      scope: 'category',
      categoryId: 'expense:shopping',
    });
    expect(budgetSpent(populatedLedgerData, shopping, '2026-01-15')).toBe(
      40000
    );

    // Active budget on an archived category keeps computing (AC-6).
    const oldCategory = fixtureBudget('budget_old_category');
    expect(budgetSpent(populatedLedgerData, oldCategory, '2026-01-15')).toBe(
      25000
    );

    const missing = makeBudget({
      scope: 'category',
      categoryId: 'expense:missing',
    });
    expect(budgetSpent(populatedLedgerData, missing, '2026-01-15')).toBe(0);
  });

  it('AC-2: excludes receivable interest, debt principal, income, transfers, and adjustments', () => {
    const data = makeDataWithTransactions([
      expense('e_food', 1000, '2026-01-15', 'expense:food'),
      expense('e_uncat', 2000, '2026-01-15', null),
      debtPayment('d_pay_1', 5000, 300, '2026-01-15', 'payable', 'expense:bills'),
      debtPayment('d_pay_zero', 400, 0, '2026-01-15', 'payable', 'expense:bills'),
      debtPayment('d_pay_uncat', 1000, 700, '2026-01-15', 'payable', null),
      debtPayment(
        'd_rec',
        9000,
        800,
        '2026-01-15',
        'receivable',
        'expense:food'
      ),
      income('i_food', 50000, '2026-01-15', 'expense:food'),
      transferLeg('t_out', 7000, '2026-01-15', 'out'),
      transferLeg('t_in', 7000, '2026-01-15', 'in'),
      adjustment('a_pos', 1234, '2026-01-15'),
      adjustment('a_neg', -567, '2026-01-15'),
    ]);

    // Overall: 1000 + 2000 + payable interest 300 + 0 + 700 = 4000.
    expect(budgetSpent(data, makeBudget(), '2026-01-15')).toBe(4000);

    const food = makeBudget({ scope: 'category', categoryId: 'expense:food' });
    expect(budgetSpent(data, food, '2026-01-15')).toBe(1000);

    const bills = makeBudget({ scope: 'category', categoryId: 'expense:bills' });
    expect(budgetSpent(data, bills, '2026-01-15')).toBe(300);

    // Null categoryId never matches, including payable interest with no category.
    const nullCategory = makeBudget({
      scope: 'category',
      categoryId: null,
    });
    expect(budgetSpent(data, nullCategory, '2026-01-15')).toBe(0);
  });

  it('AC-3: uses Gregorian daily/weekly/monthly boundaries (week starts Monday)', () => {
    const transactions: Transaction[] = [
      expense('e_jan02', 1, '2026-01-02'),
      expense('e_jan03', 10, '2026-01-03'),
      expense('e_jan07', 100, '2026-01-07'),
      expense('e_jan09', 1000, '2026-01-09'),
      expense('e_jan10', 10000, '2026-01-10'),
      expense('e_jan20', 100000, '2026-01-20'),
      expense('e_jan21', 1000000, '2026-01-21'),
      expense('e_feb19', 10000000, '2026-02-19'),
      expense('e_feb20', 100000000, '2026-02-20'),
    ];
    const data = makeDataWithTransactions(transactions, 'gregorian');

    const daily = makeBudget({ period: 'daily', amount: 1000000 });
    expect(budgetSpent(data, daily, '2026-01-07')).toBe(100);
    expect(budgetSpent(data, daily, '2026-01-08')).toBe(0);

    // Week containing Wed Jan 7 2026: Mon Jan 5 .. Sun Jan 11.
    const weekly = makeBudget({ period: 'weekly', amount: 1000000 });
    expect(budgetSpent(data, weekly, '2026-01-07')).toBe(100 + 1000 + 10000);

    // January 2026: Jan 1 .. Jan 31.
    const monthly = makeBudget({ period: 'monthly', amount: 5000000 });
    expect(budgetSpent(data, monthly, '2026-01-15')).toBe(1111111);
    expect(budgetSpent(data, monthly, '2026-02-15')).toBe(110000000);
  });

  it('AC-3: uses Jalali daily/weekly/monthly boundaries (week starts Saturday)', () => {
    const transactions: Transaction[] = [
      expense('e_jan02', 1, '2026-01-02'),
      expense('e_jan03', 10, '2026-01-03'),
      expense('e_jan07', 100, '2026-01-07'),
      expense('e_jan09', 1000, '2026-01-09'),
      expense('e_jan10', 10000, '2026-01-10'),
      expense('e_jan20', 100000, '2026-01-20'),
      expense('e_jan21', 1000000, '2026-01-21'),
      expense('e_feb19', 10000000, '2026-02-19'),
      expense('e_feb20', 100000000, '2026-02-20'),
    ];
    const data = makeDataWithTransactions(transactions, 'jalali');

    // Day arithmetic is calendar-independent.
    const daily = makeBudget({ period: 'daily', amount: 1000000 });
    expect(budgetSpent(data, daily, '2026-01-03')).toBe(10);

    // Jalali week containing Wed Jan 7 2026: Sat Jan 3 .. Fri Jan 9.
    const weekly = makeBudget({ period: 'weekly', amount: 1000000 });
    expect(budgetSpent(data, weekly, '2026-01-07')).toBe(10 + 100 + 1000);

    // Dey 1404: Dec 22 2025 .. Jan 20 2026 (Jan 15 selected).
    const monthly = makeBudget({ period: 'monthly', amount: 5000000 });
    expect(budgetSpent(data, monthly, '2026-01-15')).toBe(111111);

    // Bahman 1404: Jan 21 2026 .. Feb 19 2026 (Feb 1 selected).
    expect(budgetSpent(data, monthly, '2026-02-01')).toBe(11000000);
    // Esfand starts Feb 20 2026.
    expect(budgetSpent(data, monthly, '2026-02-20')).toBe(100000000);
  });

  it('AC-4: spent resets each period with no rollover from previous periods', () => {
    const data = makeDataWithTransactions([
      expense('e_day1', 300, '2026-01-07', 'expense:food'),
      expense('e_month', 800, '2026-01-20', 'expense:food'),
    ]);

    const daily = makeBudget({ period: 'daily', amount: 500 });
    const dailySpent = budgetSpent(data, daily, '2026-01-07');
    expect(dailySpent).toBe(300);
    expect(budgetStatus(daily, dailySpent)).toEqual({
      status: 'ok',
      remaining: 200,
      ratio: 0.6,
    });
    expect(budgetSpent(data, daily, '2026-01-08')).toBe(0);
    expect(
      budgetStatus(daily, budgetSpent(data, daily, '2026-01-08'))
    ).toEqual({ status: 'ok', remaining: 500, ratio: 0 });

    const monthly = makeBudget({ period: 'monthly', amount: 1000 });
    expect(budgetSpent(data, monthly, '2026-01-25')).toBe(1100);
    expect(
      budgetStatus(monthly, budgetSpent(data, monthly, '2026-01-25'))
    ).toEqual({ status: 'over-budget', remaining: -100, ratio: 1.1 });
    // February spent starts at zero; unspent/overspent January never carries.
    expect(budgetSpent(data, monthly, '2026-02-01')).toBe(0);
    expect(
      budgetStatus(monthly, budgetSpent(data, monthly, '2026-02-01'))
    ).toEqual({ status: 'ok', remaining: 1000, ratio: 0 });
  });

  it('AC-6: keeps computing spent for a budget whose category is archived', () => {
    const oldCategory = fixtureBudget('budget_old_category');
    const spent = budgetSpent(populatedLedgerData, oldCategory, '2026-01-15');
    expect(spent).toBe(25000);
    expect(budgetStatus(oldCategory, spent)).toEqual({
      status: 'ok',
      remaining: 75000,
      ratio: 0.25,
    });
  });
});

describe('budgetStatus (AC-4)', () => {
  it('returns ok/at-limit/over-budget with remaining and raw ratio', () => {
    const budget = makeBudget({ amount: 200000 });
    expect(budgetStatus(budget, 0)).toEqual({
      status: 'ok',
      remaining: 200000,
      ratio: 0,
    });
    expect(budgetStatus(budget, 50000)).toEqual({
      status: 'ok',
      remaining: 150000,
      ratio: 0.25,
    });
    expect(budgetStatus(budget, 199999)).toEqual({
      status: 'ok',
      remaining: 1,
      ratio: 199999 / 200000,
    });
    expect(budgetStatus(budget, 200000)).toEqual({
      status: 'at-limit',
      remaining: 0,
      ratio: 1,
    });
    expect(budgetStatus(budget, 200001)).toEqual({
      status: 'over-budget',
      remaining: -1,
      ratio: 200001 / 200000,
    });
    // Ratio is raw (not clamped), remaining stays negative.
    expect(budgetStatus(budget, 400000)).toEqual({
      status: 'over-budget',
      remaining: -200000,
      ratio: 2,
    });
  });
});

describe('activeBudgetsForPeriod (spec 07)', () => {
  it('returns non-archived budgets of the period sorted by createdAt then id', () => {
    expect(
      activeBudgetsForPeriod(populatedLedgerData, 'monthly').map(
        (budget) => budget.id
      )
    ).toEqual(['budget_food', 'budget_old_category', 'budget_overall']);
    expect(activeBudgetsForPeriod(populatedLedgerData, 'weekly')).toEqual([]);
    expect(activeBudgetsForPeriod(populatedLedgerData, 'daily')).toEqual([]);

    const data: LedgerData = {
      ...emptyLedgerData,
      budgets: [
        makeBudget({
          id: 'b_late',
          period: 'monthly',
          createdAt: '2026-02-01T00:00:00.000Z',
        }),
        makeBudget({
          id: 'b_b',
          scope: 'category',
          categoryId: 'cat_b',
          period: 'monthly',
          createdAt: '2026-01-01T00:00:00.000Z',
        }),
        makeBudget({
          id: 'b_a',
          scope: 'category',
          categoryId: 'cat_a',
          period: 'monthly',
          createdAt: '2026-01-01T00:00:00.000Z',
        }),
        makeBudget({
          id: 'b_archived',
          period: 'monthly',
          archived: true,
          createdAt: '2025-12-01T00:00:00.000Z',
        }),
        makeBudget({
          id: 'b_daily',
          period: 'daily',
          createdAt: '2025-11-01T00:00:00.000Z',
        }),
      ],
    };

    expect(
      activeBudgetsForPeriod(data, 'monthly').map((budget) => budget.id)
    ).toEqual(['b_a', 'b_b', 'b_late']);
  });
});

describe('topCategoryBudgets (AC-7)', () => {
  it('AC-7: returns at most two monthly category budgets ordered by spent then ratio', () => {
    expect(
      topCategoryBudgets(populatedLedgerData, '2026-01-15', 'monthly').map(
        (budget) => budget.id
      )
    ).toEqual(['budget_food', 'budget_old_category']);

    expect(
      topCategoryBudgets(populatedLedgerData, '2026-01-15', 'monthly', 1).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_food']);

    expect(
      topCategoryBudgets(populatedLedgerData, '2026-01-15', 'monthly', 5).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_food', 'budget_old_category']);

    expect(
      topCategoryBudgets(populatedLedgerData, '2026-01-15', 'monthly', 0)
    ).toEqual([]);

    expect(
      topCategoryBudgets(populatedLedgerData, '2026-01-15', 'weekly')
    ).toEqual([]);

    // February: both category budgets spent 0; createdAt ties, id asc breaks it.
    expect(
      topCategoryBudgets(populatedLedgerData, '2026-02-10', 'monthly').map(
        (budget) => budget.id
      )
    ).toEqual(['budget_food', 'budget_old_category']);
  });

  it('AC-7: tie-breaks by ratio desc, createdAt asc, then id asc and filters archived/overall/other periods', () => {
    const data: LedgerData = {
      ...emptyLedgerData,
      transactions: [
        expense('e_a', 500, '2026-01-15', 'cat_a'),
        expense('e_b', 500, '2026-01-15', 'cat_b'),
        expense('e_c', 500, '2026-01-15', 'cat_c'),
        expense('e_d', 500, '2026-01-15', 'cat_d'),
        expense('e_arch', 9999, '2026-01-15', 'cat_arch'),
        expense('e_week', 8888, '2026-01-15', 'cat_week'),
        expense('e_othermonth', 7777, '2026-02-10', 'cat_a'),
      ],
      budgets: [
        makeBudget({
          id: 'budget_a',
          scope: 'category',
          categoryId: 'cat_a',
          period: 'monthly',
          amount: 1000,
          createdAt: '2026-01-01T00:00:00.000Z',
        }),
        makeBudget({
          id: 'budget_b',
          scope: 'category',
          categoryId: 'cat_b',
          period: 'monthly',
          amount: 100,
          createdAt: '2026-01-01T00:00:00.000Z',
        }),
        makeBudget({
          id: 'budget_c',
          scope: 'category',
          categoryId: 'cat_c',
          period: 'monthly',
          amount: 100,
          createdAt: '2026-01-02T00:00:00.000Z',
        }),
        makeBudget({
          id: 'budget_d',
          scope: 'category',
          categoryId: 'cat_d',
          period: 'monthly',
          amount: 100,
          createdAt: '2026-01-02T00:00:00.000Z',
        }),
        makeBudget({
          id: 'budget_archived',
          scope: 'category',
          categoryId: 'cat_arch',
          period: 'monthly',
          amount: 100,
          archived: true,
        }),
        makeBudget({
          id: 'budget_week',
          scope: 'category',
          categoryId: 'cat_week',
          period: 'weekly',
          amount: 100,
        }),
        makeBudget({
          id: 'budget_overall',
          scope: 'overall',
          period: 'monthly',
          amount: 1,
        }),
      ],
    };

    // All spent 500; budget_b/c/d have ratio 5 vs budget_a ratio 0.5.
    // budget_b earliest createdAt; c/d same createdAt -> id asc; a last.
    expect(
      topCategoryBudgets(data, '2026-01-15', 'monthly', 10).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_b', 'budget_c', 'budget_d', 'budget_a']);

    expect(
      topCategoryBudgets(data, '2026-01-15', 'monthly', 2).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_b', 'budget_c']);

    expect(
      topCategoryBudgets(data, '2026-01-15', 'weekly', 10).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_week']);
  });

  it('computes spent in the period containing selectedDay for the requested period', () => {
    const data: LedgerData = {
      ...emptyLedgerData,
      transactions: [
        expense('e_week1_a', 100, '2026-01-06', 'cat_a'),
        expense('e_week1_b', 200, '2026-01-06', 'cat_b'),
        expense('e_week2_b', 900, '2026-01-13', 'cat_b'),
      ],
      budgets: [
        makeBudget({
          id: 'budget_a_week',
          scope: 'category',
          categoryId: 'cat_a',
          period: 'weekly',
          amount: 1000,
        }),
        makeBudget({
          id: 'budget_b_week',
          scope: 'category',
          categoryId: 'cat_b',
          period: 'weekly',
          amount: 1000,
        }),
      ],
    };

    expect(
      topCategoryBudgets(data, '2026-01-07', 'weekly', 10).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_b_week', 'budget_a_week']);

    expect(
      topCategoryBudgets(data, '2026-01-14', 'weekly', 10).map(
        (budget) => budget.id
      )
    ).toEqual(['budget_b_week', 'budget_a_week']);
  });
});
