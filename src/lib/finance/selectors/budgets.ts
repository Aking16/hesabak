/**
 * Budget selectors (spec 07).
 *
 * Reads are pure over `LedgerData`: spending counts only expense transactions
 * and payable debt interest in the canonical-calendar period containing the
 * selected day. Category-scoped budgets attribute payable debt interest by the
 * payment's `categoryId`; `null` never matches.
 */

import { endOfPeriod, startOfPeriod, type Period } from '../calendar';
import type {
  Budget,
  BudgetPeriod,
  DateString,
  LedgerData,
} from '../types';

export type BudgetStatus = 'ok' | 'at-limit' | 'over-budget';

export type BudgetStatusResult = {
  status: BudgetStatus;
  remaining: number;
  ratio: number;
};

const PERIOD_BY_BUDGET_PERIOD: Record<BudgetPeriod, Period> = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
};

function compareAscending(first: string, second: string): number {
  if (first === second) return 0;
  return first < second ? -1 : 1;
}

export function budgetSpent(
  data: LedgerData,
  budget: Budget,
  selectedDay: DateString
): number {
  const calendar = data.ledger.calendar;
  const period = PERIOD_BY_BUDGET_PERIOD[budget.period];
  const start = startOfPeriod(selectedDay, period, calendar);
  const end = endOfPeriod(selectedDay, period, calendar);
  const categoryId = budget.scope === 'category' ? budget.categoryId : null;

  let spent = 0;
  for (const transaction of data.transactions) {
    if (transaction.date < start || transaction.date > end) continue;

    let amount: number;
    let transactionCategoryId: string | null;

    if (transaction.type === 'expense') {
      amount = transaction.amount;
      transactionCategoryId = transaction.categoryId;
    } else if (
      transaction.type === 'debt_payment' &&
      transaction.direction === 'payable'
    ) {
      amount = transaction.interest;
      transactionCategoryId = transaction.categoryId;
    } else {
      continue;
    }

    if (budget.scope === 'category') {
      if (categoryId === null || transactionCategoryId !== categoryId) {
        continue;
      }
    }
    spent += amount;
  }
  return spent;
}

export function budgetStatus(
  budget: Budget,
  spent: number
): BudgetStatusResult {
  let status: BudgetStatus = 'ok';
  if (spent > budget.amount) {
    status = 'over-budget';
  } else if (spent === budget.amount) {
    status = 'at-limit';
  }
  return {
    status,
    remaining: budget.amount - spent,
    ratio: spent / budget.amount,
  };
}

export function activeBudgetsForPeriod(
  data: LedgerData,
  period: BudgetPeriod
): Budget[] {
  return data.budgets
    .filter((budget) => !budget.archived && budget.period === period)
    .sort(
      (first, second) =>
        compareAscending(first.createdAt, second.createdAt) ||
        compareAscending(first.id, second.id)
    );
}

export function topCategoryBudgets(
  data: LedgerData,
  selectedDay: DateString,
  period: BudgetPeriod,
  count = 2
): Budget[] {
  if (!(count > 0)) return [];
  const limit = Math.floor(count);
  if (limit <= 0) return [];

  const ranked = activeBudgetsForPeriod(data, period)
    .filter((budget) => budget.scope === 'category')
    .map((budget) => {
      const spent = budgetSpent(data, budget, selectedDay);
      const { ratio } = budgetStatus(budget, spent);
      return { budget, spent, ratio };
    });

  ranked.sort(
    (first, second) =>
      second.spent - first.spent ||
      second.ratio - first.ratio ||
      compareAscending(first.budget.createdAt, second.budget.createdAt) ||
      compareAscending(first.budget.id, second.budget.id)
  );

  return ranked.slice(0, limit).map((item) => item.budget);
}
