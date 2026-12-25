/**
 * Recurring-rule and debt selectors (spec 06).
 *
 * Due computation uses the rule's single `currentDueDate` pointer. Day-string
 * arithmetic is calendar-agnostic: a `DateString` is always a Gregorian ISO
 * day, so adding days uses JDN whole-day math with no local timezone.
 */

import { dateStringToJdn, jdnToDateString } from '../calendar/jdn';
import type {
  DateString,
  DebtRule,
  LedgerData,
  RecurringRule,
} from '../types';
import { isActiveRecurringRule } from './accounts';

function compareAscending(first: string, second: string): number {
  if (first === second) return 0;
  return first < second ? -1 : 1;
}

function normalizeDays(days: number): number {
  if (!Number.isFinite(days) || days <= 0) return 0;
  return Math.floor(days);
}

export function isDue(rule: RecurringRule, today: DateString): boolean {
  return isActiveRecurringRule(rule) && rule.currentDueDate <= today;
}

export function isOverdue(rule: RecurringRule, today: DateString): boolean {
  return isActiveRecurringRule(rule) && rule.currentDueDate < today;
}

export function dueInNextDays(
  rules: readonly RecurringRule[],
  today: DateString,
  days: number
): RecurringRule[] {
  const cutoff = jdnToDateString(dateStringToJdn(today) + normalizeDays(days));

  return rules
    .filter(
      (rule) => isActiveRecurringRule(rule) && rule.currentDueDate <= cutoff
    )
    .sort(
      (first, second) =>
        compareAscending(first.currentDueDate, second.currentDueDate) ||
        compareAscending(first.createdAt, second.createdAt) ||
        compareAscending(first.id, second.id)
    );
}

export function debtRemaining(data: LedgerData, rule: DebtRule): number {
  let paidPrincipal = 0;
  for (const transaction of data.transactions) {
    if (
      transaction.type === 'debt_payment' &&
      transaction.recurringId === rule.id
    ) {
      paidPrincipal += transaction.principal;
    }
  }
  return Math.max(0, rule.principalTotal - paidPrincipal);
}

export function debtsSummary(data: LedgerData): {
  payableRemaining: number;
  receivableRemaining: number;
} {
  let payableRemaining = 0;
  let receivableRemaining = 0;
  for (const rule of data.recurringRules) {
    if (!isActiveRecurringRule(rule) || rule.kind !== 'debt') continue;
    const remaining = debtRemaining(data, rule);
    if (rule.direction === 'payable') {
      payableRemaining += remaining;
    } else {
      receivableRemaining += remaining;
    }
  }
  return { payableRemaining, receivableRemaining };
}
