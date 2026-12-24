import { populatedLedgerData } from '../../mock/fixtures';
import type { LedgerData, Transaction } from '../../types';
import { getTransactionFilterOptions, getTransactionList } from '../index';

const JANUARY = { date: '2026-01-15', period: 'month' as const };

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

describe('getTransactionList (AC-2, AC-4, AC-8)', () => {
  it('lists January expenses with payable debt payments and excludes transfers/adjustments', () => {
    const result = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      ...JANUARY,
    });

    expect(result.count).toBe(4);
    expect(result.total).toBe(300000);
    expect(
      result.sections.map((section) => ({
        date: section.date,
        total: section.total,
        items: section.items.map((item) => ({
          id: item.transaction.id,
          amount: item.amount,
        })),
      }))
    ).toEqual([
      {
        date: '2026-01-10',
        total: 25000,
        items: [{ id: 'txn_old_category', amount: 25000 }],
      },
      {
        date: '2026-01-09',
        total: 40000,
        items: [{ id: 'txn_old_expense', amount: 40000 }],
      },
      {
        date: '2026-01-05',
        total: 115000,
        items: [{ id: 'txn_debt_pay', amount: 115000 }],
      },
      {
        date: '2026-01-03',
        total: 120000,
        items: [{ id: 'txn_food', amount: 120000 }],
      },
    ]);

    const allItems = result.sections.flatMap((section) => section.items);
    expect(
      allItems.every(
        (item) =>
          item.transaction.type === 'expense' ||
          (item.transaction.type === 'debt_payment' &&
            item.transaction.direction === 'payable')
      )
    ).toBe(true);
    expect(
      allItems.some((item) => item.transaction.type === 'adjustment')
    ).toBe(false);
    const debtItem = allItems.find(
      (item) => item.transaction.id === 'txn_debt_pay'
    );
    expect(debtItem?.transaction).toMatchObject({
      principal: 100000,
      interest: 15000,
    });
  });

  it('lists income with receivable debt payments and excludes salary from other periods', () => {
    const result = getTransactionList(populatedLedgerData, {
      kind: 'income',
      ...JANUARY,
    });

    expect(result.count).toBe(2);
    expect(result.total).toBe(855000);
    expect(
      result.sections.map((section) => ({
        date: section.date,
        total: section.total,
        ids: section.items.map((item) => item.transaction.id),
      }))
    ).toEqual([
      {
        date: '2026-01-06',
        total: 55000,
        ids: ['txn_debt_rec'],
      },
      {
        date: '2026-01-02',
        total: 800000,
        ids: ['txn_salary'],
      },
    ]);

    const allTime = getTransactionList(populatedLedgerData, { kind: 'income' });
    expect(allTime.count).toBe(3);
    expect(allTime.total).toBe(1355000);
    expect(
      allTime.sections
        .flatMap((section) => section.items)
        .map((item) => item.transaction.id)
    ).toEqual(['txn_hourly', 'txn_debt_rec', 'txn_salary']);
    expect(
      allTime.sections
        .flatMap((section) => section.items)
        .every(
          (item) =>
            item.transaction.type === 'income' ||
            (item.transaction.type === 'debt_payment' &&
              item.transaction.direction === 'receivable')
        )
    ).toBe(true);
  });

  it('filters by day, Gregorian week, and Jalali week/month using the ledger calendar', () => {
    const day = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      period: 'day',
      date: '2026-01-03',
    });
    expect(day.count).toBe(1);
    expect(day.sections[0]).toMatchObject({
      date: '2026-01-03',
      total: 120000,
    });

    const gregorianWeek = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      period: 'week',
      date: '2026-01-03',
    });
    expect(gregorianWeek.count).toBe(1);
    expect(gregorianWeek.total).toBe(120000);

    const jalaliLedger = cloneLedger(populatedLedgerData);
    jalaliLedger.ledger.calendar = 'jalali';

    // Jan 3 2026 (Sat) starts a Jalali week containing Jan 3–9.
    const jalaliWeekExpense = getTransactionList(jalaliLedger, {
      kind: 'expense',
      period: 'week',
      date: '2026-01-03',
    });
    expect(jalaliWeekExpense.count).toBe(3);
    expect(jalaliWeekExpense.total).toBe(120000 + 115000 + 40000);
    expect(jalaliWeekExpense.sections.map((section) => section.date)).toEqual([
      '2026-01-09',
      '2026-01-05',
      '2026-01-03',
    ]);

    const jalaliWeekIncome = getTransactionList(jalaliLedger, {
      kind: 'income',
      period: 'week',
      date: '2026-01-03',
    });
    expect(jalaliWeekIncome.count).toBe(1);
    expect(jalaliWeekIncome.total).toBe(55000);

    // Jan 25 2026 is in Bahman (Jan 21–Feb 19), so the Feb 10 hourly income
    // belongs to the same Jalali month while January salaries do not.
    const jalaliMonth = getTransactionList(jalaliLedger, {
      kind: 'income',
      period: 'month',
      date: '2026-01-25',
    });
    expect(jalaliMonth.count).toBe(1);
    expect(jalaliMonth.total).toBe(500000);
    expect(jalaliMonth.sections[0]?.items[0]?.transaction.id).toBe(
      'txn_hourly'
    );

    const gregorianMonth = getTransactionList(populatedLedgerData, {
      kind: 'income',
      period: 'month',
      date: '2026-01-25',
    });
    expect(gregorianMonth.count).toBe(2);
    expect(gregorianMonth.total).toBe(855000);
  });

  it('filters by account and category', () => {
    const cashExpenses = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      ...JANUARY,
      accountId: 'acct_cash',
    });
    expect(cashExpenses.count).toBe(3);
    expect(cashExpenses.total).toBe(260000);
    expect(
      cashExpenses.sections.flatMap((section) =>
        section.items.map((item) => item.transaction.id)
      )
    ).toEqual(['txn_old_category', 'txn_debt_pay', 'txn_food']);

    const oldAccountExpenses = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      ...JANUARY,
      accountId: 'acct_old',
    });
    expect(oldAccountExpenses.count).toBe(1);
    expect(oldAccountExpenses.total).toBe(40000);

    const foodExpenses = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      ...JANUARY,
      categoryId: 'expense:food',
    });
    expect(foodExpenses.count).toBe(1);
    expect(foodExpenses.sections[0]?.items[0]?.transaction.id).toBe(
      'txn_food'
    );

    const debtExpenses = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      ...JANUARY,
      categoryId: 'expense:bills',
    });
    expect(debtExpenses.count).toBe(1);
    expect(debtExpenses.total).toBe(115000);

    const combined = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      ...JANUARY,
      accountId: 'acct_cash',
      categoryId: 'expense:bills',
    });
    expect(combined.count).toBe(1);
    expect(combined.total).toBe(115000);

    const bankIncome = getTransactionList(populatedLedgerData, {
      kind: 'income',
      ...JANUARY,
      accountId: 'acct_bank',
    });
    expect(bankIncome.count).toBe(2);
    expect(bankIncome.total).toBe(855000);

    const cashAllTimeIncome = getTransactionList(populatedLedgerData, {
      kind: 'income',
      accountId: 'acct_cash',
    });
    expect(cashAllTimeIncome.count).toBe(1);
    expect(cashAllTimeIncome.total).toBe(500000);
  });

  it('sorts same-day items by createdAt then id descending and totals each section', () => {
    const transactions: Transaction[] = [
      {
        id: 'txn_a',
        type: 'expense',
        amount: 100,
        accountId: 'acct_cash',
        categoryId: null,
        recurringId: null,
        occurrenceDate: null,
        date: '2026-01-15',
        note: null,
        createdAt: '2026-01-01T08:00:00.000Z',
      },
      {
        id: 'txn_b',
        type: 'expense',
        amount: 200,
        accountId: 'acct_cash',
        categoryId: null,
        recurringId: null,
        occurrenceDate: null,
        date: '2026-01-15',
        note: null,
        createdAt: '2026-01-02T08:00:00.000Z',
      },
      {
        id: 'txn_c',
        type: 'expense',
        amount: 300,
        accountId: 'acct_bank',
        categoryId: null,
        recurringId: null,
        occurrenceDate: null,
        date: '2026-01-15',
        note: null,
        createdAt: '2026-01-02T08:00:00.000Z',
      },
    ];
    const data: LedgerData = { ...populatedLedgerData, transactions };
    const result = getTransactionList(data, {
      kind: 'expense',
      period: 'day',
      date: '2026-01-15',
    });
    expect(result.count).toBe(3);
    expect(result.total).toBe(600);
    expect(result.sections).toHaveLength(1);
    expect(result.sections[0]?.total).toBe(600);
    expect(result.sections[0]?.items.map((item) => item.transaction.id)).toEqual([
      'txn_c',
      'txn_b',
      'txn_a',
    ]);
  });

  it('supports the anchorDate alias and empty results', () => {
    const viaAlias = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      period: 'month',
      anchorDate: '2026-01-15',
    });
    expect(viaAlias.count).toBe(4);

    const empty = getTransactionList(populatedLedgerData, {
      kind: 'expense',
      period: 'month',
      date: '2025-06-15',
    });
    expect(empty).toEqual({ sections: [], total: 0, count: 0 });
  });
});

describe('getTransactionFilterOptions', () => {
  it('returns active accounts/categories plus archived ones still referenced by the list kind', () => {
    const expenseOptions = getTransactionFilterOptions(
      populatedLedgerData,
      'expense'
    );
    expect(expenseOptions.accounts.map((account) => account.id)).toEqual([
      'acct_cash',
      'acct_bank',
      'acct_card',
      'acct_old',
    ]);
    expect(expenseOptions.categories.map((category) => category.id)).toEqual([
      'expense:food',
      'expense:transport',
      'expense:housing',
      'expense:bills',
      'expense:shopping',
      'expense:health',
      'expense:education',
      'expense:entertainment',
      'expense:gifts',
      'expense:other',
      'cat_books',
      'cat_old',
    ]);

    const incomeOptions = getTransactionFilterOptions(
      populatedLedgerData,
      'income'
    );
    expect(incomeOptions.accounts.map((account) => account.id)).toEqual([
      'acct_cash',
      'acct_bank',
      'acct_card',
    ]);
    expect(incomeOptions.categories.map((category) => category.id)).toEqual([
      'income:salary',
      'income:freelance',
      'income:business',
      'income:investment',
      'income:gift',
      'income:other',
      'cat_side',
    ]);

    const allOptions = getTransactionFilterOptions(populatedLedgerData);
    expect(allOptions.accounts.map((account) => account.id)).toEqual([
      'acct_cash',
      'acct_bank',
      'acct_card',
      'acct_old',
    ]);
    expect(allOptions.categories).toHaveLength(19);
    expect(
      allOptions.categories.some((category) => category.id === 'cat_old')
    ).toBe(true);
  });
});
