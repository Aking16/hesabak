/**
 * Home dashboard selectors (spec 08).
 *
 * Pure composition over the account, transaction, budget, and recurring
 * selectors. All period boundaries follow `data.ledger.calendar`.
 */

import { endOfPeriod, startOfPeriod } from '../calendar';
import type {
  Account,
  Budget,
  BudgetPeriod,
  Calendar,
  DateString,
  LedgerData,
  RecurringRule,
  Transaction,
} from '../types';
import {
  getAccountBalance,
  getActiveAccounts,
  getTotalBalance,
  isActiveRecurringRule,
} from './accounts';
import {
  activeBudgetsForPeriod,
  budgetSpent,
  budgetStatus,
  topCategoryBudgets,
  type BudgetStatus,
} from './budgets';
import { debtRemaining, debtsSummary, dueInNextDays } from './recurring';

export type DashboardPeriod = 'day' | 'week' | 'month';

export type DashboardPeriodTotals = {
  period: DashboardPeriod;
  range: { start: DateString; end: DateString };
  income: number;
  expense: number;
  net: number;
};

export type DashboardAccountBalance = { account: Account; balance: number };

export type DashboardBudgetRow = {
  budget: Budget;
  spent: number;
  remaining: number;
  ratio: number;
  status: BudgetStatus;
};

export type DashboardDueItem = {
  rule: RecurringRule;
  remainingPrincipal: number | null;
};

export type DashboardSummary = {
  asOf: DateString;
  calendar: Calendar;
  totalBalance: number;
  accounts: DashboardAccountBalance[];
  period: DashboardPeriodTotals;
  budgets: {
    hasAnyForPeriod: boolean;
    overall: DashboardBudgetRow | null;
    categories: DashboardBudgetRow[];
  };
  due: { items: DashboardDueItem[]; hasActiveRecurringRules: boolean };
  debts: {
    payableRemaining: number;
    receivableRemaining: number;
    hasOutstanding: boolean;
  };
  recent: Transaction[];
};

const BUDGET_PERIOD_BY_DASHBOARD_PERIOD: Record<
  DashboardPeriod,
  BudgetPeriod
> = {
  day: 'daily',
  week: 'weekly',
  month: 'monthly',
};

function compareDescending(first: string, second: string): number {
  if (first === second) return 0;
  return first < second ? 1 : -1;
}

export function getPeriodTotals(
  data: LedgerData,
  period: DashboardPeriod,
  selectedDay: DateString
): DashboardPeriodTotals {
  const calendar = data.ledger.calendar;
  const start = startOfPeriod(selectedDay, period, calendar);
  const end = endOfPeriod(selectedDay, period, calendar);

  let income = 0;
  let expense = 0;

  for (const transaction of data.transactions) {
    if (transaction.date < start || transaction.date > end) continue;

    if (transaction.type === 'income') {
      income += transaction.amount;
    } else if (transaction.type === 'expense') {
      expense += transaction.amount;
    } else if (transaction.type === 'debt_payment') {
      if (transaction.direction === 'receivable') {
        income += transaction.interest;
      } else {
        expense += transaction.interest;
      }
    }
  }

  return {
    period,
    range: { start, end },
    income,
    expense,
    net: income - expense,
  };
}

export function getRecentTransactions(
  data: LedgerData,
  count = 5
): Transaction[] {
  if (!(count > 0)) return [];
  const limit = Math.floor(count);
  if (limit <= 0) return [];

  return [...data.transactions]
    .sort((first, second) => {
      const byDate = compareDescending(first.date, second.date);
      if (byDate !== 0) return byDate;
      const byCreatedAt = compareDescending(first.createdAt, second.createdAt);
      if (byCreatedAt !== 0) return byCreatedAt;
      return compareDescending(first.id, second.id);
    })
    .slice(0, limit);
}

function buildBudgetRow(
  data: LedgerData,
  budget: Budget,
  selectedDay: DateString
): DashboardBudgetRow {
  const spent = budgetSpent(data, budget, selectedDay);
  const { remaining, ratio, status } = budgetStatus(budget, spent);
  return { budget, spent, remaining, ratio, status };
}

export function getDashboardSummary(
  data: LedgerData,
  options: { period: DashboardPeriod; today: DateString }
): DashboardSummary {
  const { period: dashboardPeriod, today } = options;
  const budgetPeriod = BUDGET_PERIOD_BY_DASHBOARD_PERIOD[dashboardPeriod];

  const accounts = getActiveAccounts(data).map((account) => ({
    account,
    balance: getAccountBalance(data, account.id),
  }));

  const overallBudget =
    activeBudgetsForPeriod(data, budgetPeriod).find(
      (budget) => budget.scope === 'overall'
    ) ?? null;
  const overall =
    overallBudget === null
      ? null
      : buildBudgetRow(data, overallBudget, today);
  const categories = topCategoryBudgets(
    data,
    today,
    budgetPeriod,
    2
  ).map((budget) => buildBudgetRow(data, budget, today));

  const dueItems = dueInNextDays(data.recurringRules, today, 7).map((rule) => ({
    rule,
    remainingPrincipal:
      rule.kind === 'debt' ? debtRemaining(data, rule) : null,
  }));

  const debtTotals = debtsSummary(data);

  return {
    asOf: today,
    calendar: data.ledger.calendar,
    totalBalance: getTotalBalance(data),
    accounts,
    period: getPeriodTotals(data, dashboardPeriod, today),
    budgets: {
      hasAnyForPeriod: overall !== null || categories.length > 0,
      overall,
      categories,
    },
    due: {
      items: dueItems,
      hasActiveRecurringRules: data.recurringRules.some(isActiveRecurringRule),
    },
    debts: {
      payableRemaining: debtTotals.payableRemaining,
      receivableRemaining: debtTotals.receivableRemaining,
      hasOutstanding:
        debtTotals.payableRemaining > 0 || debtTotals.receivableRemaining > 0,
    },
    recent: getRecentTransactions(data, 5),
  };
}
