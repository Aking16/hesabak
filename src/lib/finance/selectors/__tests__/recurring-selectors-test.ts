import { emptyLedgerData, populatedLedgerData } from '../../mock/fixtures';
import type {
  BillRule,
  DebtRule,
  LedgerData,
  RecurringRule,
  Transaction,
} from '../../types';
import {
  debtRemaining,
  debtsSummary,
  dueInNextDays,
  isDue,
  isOverdue,
} from '../index';

function billRule(overrides: Partial<BillRule> = {}): BillRule {
  return {
    id: 'rule_bill',
    kind: 'bill',
    title: 'Bill',
    counterparty: null,
    direction: 'payable',
    accountId: 'acct_main',
    categoryId: null,
    cadence: 'monthly',
    interval: 1,
    startDate: '2026-01-01',
    currentDueDate: '2026-01-01',
    endDate: null,
    paused: false,
    completedAt: null,
    archived: false,
    amount: 1000,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function debtRule(overrides: Partial<DebtRule> = {}): DebtRule {
  return {
    id: 'rule_debt',
    kind: 'debt',
    title: 'Debt',
    counterparty: null,
    direction: 'payable',
    accountId: 'acct_main',
    categoryId: null,
    cadence: 'monthly',
    interval: 1,
    startDate: '2026-01-01',
    currentDueDate: '2026-01-01',
    endDate: null,
    paused: false,
    completedAt: null,
    archived: false,
    principalTotal: 100000,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function fixtureDebt(id: string): DebtRule {
  const found = populatedLedgerData.recurringRules.find(
    (rule) => rule.id === id
  );
  if (!found || found.kind !== 'debt') {
    throw new Error(`Missing fixture debt rule: ${id}`);
  }
  return found;
}

function debtPayment(
  id: string,
  recurringId: string,
  principal: number,
  interest: number,
  direction: 'payable' | 'receivable' = 'payable'
): Transaction {
  return {
    id,
    type: 'debt_payment',
    principal,
    interest,
    accountId: 'acct_main',
    recurringId,
    direction,
    categoryId: null,
    occurrenceDate: '2026-01-05',
    date: '2026-01-05',
    note: null,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

function withTransactions(
  data: LedgerData,
  transactions: Transaction[]
): LedgerData {
  return { ...data, transactions };
}

describe('isDue and isOverdue (AC-3, AC-11)', () => {
  const today = '2026-01-15';

  it('isDue includes today and past due dates; isOverdue is strictly before today', () => {
    const dueToday = billRule({ currentDueDate: '2026-01-15' });
    expect(isDue(dueToday, today)).toBe(true);
    expect(isOverdue(dueToday, today)).toBe(false);

    const overdue = billRule({ currentDueDate: '2026-01-14' });
    expect(isDue(overdue, today)).toBe(true);
    expect(isOverdue(overdue, today)).toBe(true);

    const future = billRule({ currentDueDate: '2026-01-16' });
    expect(isDue(future, today)).toBe(false);
    expect(isOverdue(future, today)).toBe(false);
  });

  it('AC-3/AC-11: excludes paused, completed, and archived rules regardless of due date', () => {
    const past = '2026-01-10';
    const paused = billRule({ currentDueDate: past, paused: true });
    const completed = billRule({
      currentDueDate: past,
      completedAt: '2026-01-11T00:00:00.000Z',
    });
    const archived = billRule({ currentDueDate: past, archived: true });

    for (const rule of [paused, completed, archived]) {
      expect(isDue(rule, today)).toBe(false);
      expect(isOverdue(rule, today)).toBe(false);
    }
  });
});

describe('dueInNextDays (AC-3, AC-11)', () => {
  it('AC-3/AC-11: returns active rules due within today..today+7 including overdue from fixture', () => {
    const result = dueInNextDays(populatedLedgerData.recurringRules, '2026-02-10', 7);
    expect(result.map((rule) => rule.id)).toEqual([
      'rule_debt_pay',
      'rule_debt_rec',
      'rule_bill_cash',
    ]);
    // Excludes rule_sub_bank (Feb 20 > Feb 17), rule_archived, rule_completed.
    expect(new Set(result.map((rule) => rule.id)).size).toBe(result.length);
    expect(result.some((rule) => rule.id === 'rule_archived')).toBe(false);
    expect(result.some((rule) => rule.id === 'rule_completed')).toBe(false);

    expect(
      dueInNextDays(populatedLedgerData.recurringRules, '2026-02-10', 9).map(
        (rule) => rule.id
      )
    ).toEqual(['rule_debt_pay', 'rule_debt_rec', 'rule_bill_cash']);
    // today + 10 = Feb 20 includes rule_sub_bank exactly on the boundary.
    expect(
      dueInNextDays(populatedLedgerData.recurringRules, '2026-02-10', 10).map(
        (rule) => rule.id
      )
    ).toEqual([
      'rule_debt_pay',
      'rule_debt_rec',
      'rule_bill_cash',
      'rule_sub_bank',
    ]);
  });

  it('AC-3: includes overdue, boundary today and today+7, excludes today+8 and inactive rules', () => {
    const today = '2026-01-15';
    const rules: RecurringRule[] = [
      billRule({
        id: 'r_overdue',
        currentDueDate: '2026-01-12',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      billRule({
        id: 'r_today',
        currentDueDate: '2026-01-15',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      billRule({
        id: 'r_plus7',
        currentDueDate: '2026-01-22',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      billRule({
        id: 'r_plus8',
        currentDueDate: '2026-01-23',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      billRule({ id: 'r_paused', currentDueDate: '2026-01-10', paused: true }),
      billRule({ id: 'r_archived', currentDueDate: '2026-01-10', archived: true }),
      billRule({
        id: 'r_completed',
        currentDueDate: '2026-01-10',
        completedAt: '2026-01-11T00:00:00.000Z',
      }),
    ];

    expect(dueInNextDays(rules, today, 7).map((rule) => rule.id)).toEqual([
      'r_overdue',
      'r_today',
      'r_plus7',
    ]);

    // Day 0 still includes overdue and today.
    expect(dueInNextDays(rules, today, 0).map((rule) => rule.id)).toEqual([
      'r_overdue',
      'r_today',
    ]);
  });

  it('clamps invalid day counts sensibly (negative, fractional, non-finite)', () => {
    const today = '2026-01-15';
    const rules: RecurringRule[] = [
      billRule({ id: 'r_overdue', currentDueDate: '2026-01-12' }),
      billRule({ id: 'r_today', currentDueDate: '2026-01-15' }),
      billRule({ id: 'r_plus1', currentDueDate: '2026-01-16' }),
      billRule({ id: 'r_plus7', currentDueDate: '2026-01-22' }),
    ];

    expect(dueInNextDays(rules, today, -5).map((rule) => rule.id)).toEqual([
      'r_overdue',
      'r_today',
    ]);
    expect(dueInNextDays(rules, today, 7.9).map((rule) => rule.id)).toEqual([
      'r_overdue',
      'r_today',
      'r_plus1',
      'r_plus7',
    ]);
    expect(
      dueInNextDays(rules, today, Number.NaN).map((rule) => rule.id)
    ).toEqual(['r_overdue', 'r_today']);
  });

  it('sorts by currentDueDate asc, then createdAt asc, then id asc without mutating input', () => {
    const rules: RecurringRule[] = [
      billRule({
        id: 'rule_b',
        currentDueDate: '2026-01-20',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      billRule({
        id: 'rule_later_due',
        currentDueDate: '2026-01-25',
        createdAt: '2025-01-01T00:00:00.000Z',
      }),
      billRule({
        id: 'rule_a',
        currentDueDate: '2026-01-20',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      billRule({
        id: 'rule_early_created',
        currentDueDate: '2026-01-20',
        createdAt: '2025-12-01T00:00:00.000Z',
      }),
    ];
    const originalOrder = rules.map((rule) => rule.id);

    const result = dueInNextDays(rules, '2026-01-15', 20);
    expect(result.map((rule) => rule.id)).toEqual([
      'rule_early_created',
      'rule_a',
      'rule_b',
      'rule_later_due',
    ]);
    expect(rules.map((rule) => rule.id)).toEqual(originalOrder);
  });
});

describe('debtRemaining (AC-6)', () => {
  it('subtracts paid principal (not interest) for matching debt payments from fixtures', () => {
    expect(debtRemaining(populatedLedgerData, fixtureDebt('rule_debt_pay'))).toBe(200000);
    expect(debtRemaining(populatedLedgerData, fixtureDebt('rule_debt_rec'))).toBe(50000);
  });

  it('sums multiple partial payments, ignores unrelated transactions, and ignores interest', () => {
    const rule = debtRule({ id: 'rule_target', principalTotal: 100000 });
    const data = withTransactions(populatedLedgerData, [
      debtPayment('p1', 'rule_target', 30000, 1000, 'payable'),
      debtPayment('p2', 'rule_target', 25000, 2000, 'payable'),
      debtPayment('p_interest_only', 'rule_target', 0, 5000, 'payable'),
      debtPayment('p_other', 'rule_other', 999999, 0, 'payable'),
      {
        id: 'e_generated_bill',
        type: 'expense',
        amount: 5000,
        accountId: 'acct_cash',
        categoryId: null,
        recurringId: 'rule_target',
        occurrenceDate: '2026-01-05',
        date: '2026-01-05',
        note: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ] as Transaction[]);

    // 100000 - (30000 + 25000 + 0); interest and unrelated tx ignored.
    expect(debtRemaining(data, rule)).toBe(45000);
  });

  it('floors remaining principal at zero when payments exceed principalTotal', () => {
    const rule = debtRule({ id: 'rule_overpaid', principalTotal: 50000 });
    const data = withTransactions(populatedLedgerData, [
      debtPayment('p1', 'rule_overpaid', 40000, 0),
      debtPayment('p2', 'rule_overpaid', 30000, 500),
    ]);
    expect(debtRemaining(data, rule)).toBe(0);

    const noPayments = withTransactions(populatedLedgerData, []);
    expect(debtRemaining(noPayments, rule)).toBe(50000);
  });
});

describe('debtsSummary (spec 06 / DATA_MODEL)', () => {
  it('sums remaining principal by direction for fixture debts', () => {
    expect(debtsSummary(populatedLedgerData)).toEqual({
      payableRemaining: 200000,
      receivableRemaining: 50000,
    });
  });

  it('includes active debts only and includes zero-remaining active debts as zero', () => {
    const data: LedgerData = {
      ...emptyLedgerData,
      recurringRules: [
        debtRule({ id: 'pay_active', direction: 'payable', principalTotal: 100000 }),
        debtRule({ id: 'pay_active_2', direction: 'payable', principalTotal: 50000 }),
        debtRule({
          id: 'pay_paused',
          direction: 'payable',
          principalTotal: 700000,
          paused: true,
        }),
        debtRule({
          id: 'pay_archived',
          direction: 'payable',
          principalTotal: 700000,
          archived: true,
        }),
        debtRule({
          id: 'rec_paid_off',
          direction: 'receivable',
          principalTotal: 10000,
        }),
        debtRule({
          id: 'rec_active',
          direction: 'receivable',
          principalTotal: 40000,
        }),
        debtRule({
          id: 'rec_completed',
          direction: 'receivable',
          principalTotal: 90000,
          completedAt: '2026-01-10T00:00:00.000Z',
        }),
        billRule({ id: 'bill_payable', direction: 'payable', amount: 999999 }),
      ],
      transactions: [
        debtPayment('p_pay_1', 'pay_active', 20000, 1000, 'payable'),
        debtPayment('p_rec_1', 'rec_paid_off', 10000, 0, 'receivable'),
        debtPayment('p_rec_2', 'rec_active', 10000, 500, 'receivable'),
        debtPayment('p_paused', 'pay_paused', 1000, 0, 'payable'),
      ],
    };

    expect(debtsSummary(data)).toEqual({
      payableRemaining: 80000 + 50000,
      receivableRemaining: 0 + 30000,
    });
    expect(debtsSummary(emptyLedgerData)).toEqual({
      payableRemaining: 0,
      receivableRemaining: 0,
    });
  });
});
