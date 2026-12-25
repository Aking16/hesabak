import { endOfPeriod, startOfPeriod, type Period } from '../calendar';
import { dateStringToJdn } from '../calendar/jdn';
import type {
  Budget,
  BudgetPeriod,
  Category,
  DateString,
  LedgerData,
} from '../types';

export type BudgetStatus = {
  budget: Budget;
  category: Category | null;
  periodStart: DateString;
  periodEnd: DateString;
  spent: number;
  remaining: number;
  progress: number;
  overBudget: boolean;
  daysLeft: number;
  safeToSpendToday: number;
};

export type CategorySpending = {
  category: Category | null;
  categoryId: string | null;
  amount: number;
  share: number;
};

export function budgetPeriodUnit(period: BudgetPeriod): Period {
  switch (period) {
    case 'daily':
      return 'day';
    case 'weekly':
      return 'week';
    case 'monthly':
      return 'month';
  }
}

function expenseTotalForRange(
  data: LedgerData,
  start: DateString,
  end: DateString,
  categoryId: string | null
): number {
  let total = 0;
  for (const transaction of data.transactions) {
    if (transaction.type !== 'expense') continue;
    if (transaction.date < start || transaction.date > end) continue;
    if (categoryId !== null && transaction.categoryId !== categoryId) continue;
    total += transaction.amount;
  }
  return total;
}

export function getBudgetStatus(
  data: LedgerData,
  budget: Budget,
  anchorDate: DateString
): BudgetStatus {
  const calendar = data.ledger.calendar;
  const unit = budgetPeriodUnit(budget.period);
  const periodStart = startOfPeriod(anchorDate, unit, calendar);
  const periodEnd = endOfPeriod(anchorDate, unit, calendar);
  const categoryId = budget.scope === 'category' ? budget.categoryId : null;
  const spent = expenseTotalForRange(data, periodStart, periodEnd, categoryId);
  const remaining = budget.amount - spent;
  const progress = budget.amount > 0 ? spent / budget.amount : 0;
  const daysLeft = Math.max(
    1,
    dateStringToJdn(periodEnd) - dateStringToJdn(anchorDate) + 1
  );
  const safeToSpendToday = Math.floor(Math.max(0, remaining) / daysLeft);
  const category =
    budget.categoryId === null
      ? null
      : data.categories.find((item) => item.id === budget.categoryId) ?? null;

  return {
    budget,
    category,
    periodStart,
    periodEnd,
    spent,
    remaining,
    progress,
    overBudget: spent > budget.amount,
    daysLeft,
    safeToSpendToday,
  };
}

export function getBudgets(data: LedgerData, archived: boolean): Budget[] {
  return data.budgets
    .filter((budget) => budget.archived === archived)
    .sort((first, second) => {
      if (first.scope !== second.scope) {
        return first.scope === 'overall' ? -1 : 1;
      }
      if (first.categoryId !== second.categoryId) {
        return (first.categoryId ?? '').localeCompare(second.categoryId ?? '');
      }
      return first.period.localeCompare(second.period);
    });
}

export function getActiveBudgets(data: LedgerData): Budget[] {
  return getBudgets(data, false);
}

export function getArchivedBudgets(data: LedgerData): Budget[] {
  return getBudgets(data, true);
}

export function getBudgetSummaries(
  data: LedgerData,
  anchorDate: DateString
): BudgetStatus[] {
  return getActiveBudgets(data).map((budget) =>
    getBudgetStatus(data, budget, anchorDate)
  );
}

/** Primary budget for the overview: first active overall budget, else first active. */
export function getPrimaryBudget(
  data: LedgerData,
  anchorDate: DateString
): BudgetStatus | null {
  const summaries = getBudgetSummaries(data, anchorDate);
  return (
    summaries.find((item) => item.budget.scope === 'overall') ??
    summaries[0] ??
    null
  );
}

export function getCategorySpending(
  data: LedgerData,
  options: { start: DateString; end: DateString; limit?: number }
): CategorySpending[] {
  const totals = new Map<string | null, number>();
  let grandTotal = 0;

  for (const transaction of data.transactions) {
    if (transaction.type !== 'expense') continue;
    if (transaction.date < options.start || transaction.date > options.end) continue;
    const key = transaction.categoryId;
    totals.set(key, (totals.get(key) ?? 0) + transaction.amount);
    grandTotal += transaction.amount;
  }

  const rows: CategorySpending[] = [];
  for (const [categoryId, amount] of totals.entries()) {
    rows.push({
      categoryId,
      category:
        categoryId === null
          ? null
          : data.categories.find((item) => item.id === categoryId) ?? null,
      amount,
      share: grandTotal > 0 ? amount / grandTotal : 0,
    });
  }

  rows.sort((first, second) => second.amount - first.amount);
  return options.limit ? rows.slice(0, options.limit) : rows;
}
