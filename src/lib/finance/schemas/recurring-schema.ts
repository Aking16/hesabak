/**
 * Untrusted recurring-settlement input validation (spec 06).
 *
 * Settlement records one occurrence of a recurring rule exactly once against
 * its current due-date pointer. The bound account is fixed, the settlement
 * date cannot be in the future, bill amounts may be overridden without editing
 * the rule, and debt splits are checked against the remaining principal.
 */

import { isValidDateString } from '../calendar';
import type {
  DateString,
  FinanceResult,
  LedgerData,
  RecurringRule,
  SettleRecurringInput,
} from '../types';
import {
  MAX_MONEY_AMOUNT,
  isPositiveMoneyAmount,
  isRecord,
  isSafeInteger,
} from './primitives';
import { fail, ok } from './result';
import { validateTransactionNote } from './transaction-schema';

export type SettlementValidationData = Pick<
  LedgerData,
  'accounts' | 'transactions'
>;

export type SettlementValidationOptions = {
  /** Today's Gregorian `DateString` in the ledger's local calendar. */
  today: DateString;
};

function remainingPrincipal(
  data: SettlementValidationData,
  ruleId: string,
  principalTotal: number
): number {
  let paid = 0;
  for (const transaction of data.transactions) {
    if (
      transaction.type === 'debt_payment' &&
      transaction.recurringId === ruleId
    ) {
      paid += transaction.principal;
    }
  }
  return Math.max(0, principalTotal - paid);
}

export function validateSettlementAccount(
  raw: unknown,
  data: SettlementValidationData,
  rule: RecurringRule
): FinanceResult<string> {
  if (typeof raw !== 'string' || raw !== rule.accountId) {
    return fail('recurring_account_mismatch');
  }
  const account = data.accounts.find((item) => item.id === rule.accountId);
  if (!account) return fail('recurring_account_mismatch');
  if (account.archived) return fail('recurring_account_archived');
  return ok(account.id);
}

/**
 * Validates a settlement input against the rule's pointer and the ledger
 * snapshot. Returns a canonical input with defaults resolved (`amount` for
 * bills, `principal`/`interest` for debts, trimmed note or `null`).
 */
export function validateSettleRecurringInput(
  raw: unknown,
  data: SettlementValidationData,
  rule: RecurringRule,
  options: SettlementValidationOptions
): FinanceResult<SettleRecurringInput> {
  if (!isRecord(raw)) return fail('recurring_date_invalid');

  if (!isValidDateString(raw.occurrenceDate)) {
    return fail('recurring_date_invalid');
  }
  if (raw.occurrenceDate !== rule.currentDueDate) {
    return fail('recurring_occurrence_mismatch');
  }

  if (!isValidDateString(raw.settledDate)) {
    return fail('recurring_date_invalid');
  }
  if (raw.settledDate > options.today) {
    return fail('recurring_date_future');
  }

  const accountId = validateSettlementAccount(raw.accountId, data, rule);
  if (!accountId.ok) return accountId;

  const note = validateTransactionNote(raw.note);
  if (!note.ok) return note;

  if (rule.kind === 'debt') {
    const remaining = remainingPrincipal(data, rule.id, rule.principalTotal);

    let principal: number;
    if (raw.principal === undefined || raw.principal === null) {
      principal = remaining;
    } else if (
      !isSafeInteger(raw.principal) ||
      raw.principal < 0 ||
      raw.principal > MAX_MONEY_AMOUNT ||
      raw.principal > remaining
    ) {
      return fail('recurring_principal_invalid');
    } else {
      principal = raw.principal;
    }

    let interest: number;
    if (raw.interest === undefined || raw.interest === null) {
      interest = 0;
    } else if (
      !isSafeInteger(raw.interest) ||
      raw.interest < 0 ||
      raw.interest > MAX_MONEY_AMOUNT
    ) {
      return fail('recurring_interest_invalid');
    } else {
      interest = raw.interest;
    }

    if (principal === 0 && interest === 0) {
      return fail('recurring_payment_zero');
    }
    if (principal + interest > MAX_MONEY_AMOUNT) {
      return fail('recurring_interest_invalid');
    }

    return ok({
      occurrenceDate: rule.currentDueDate,
      settledDate: raw.settledDate,
      principal,
      interest,
      accountId: accountId.data,
      note: note.data,
    });
  }

  let amount: number;
  if (raw.amount === undefined || raw.amount === null) {
    amount = rule.amount;
  } else if (!isPositiveMoneyAmount(raw.amount)) {
    return fail('recurring_amount_invalid');
  } else {
    amount = raw.amount;
  }

  return ok({
    occurrenceDate: rule.currentDueDate,
    settledDate: raw.settledDate,
    amount,
    accountId: accountId.data,
    note: note.data,
  });
}
