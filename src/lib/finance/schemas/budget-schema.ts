import type {
  BudgetInput,
  BudgetPeriod,
  FinanceResult,
  LedgerData,
} from '../types';
import {
  BUDGET_PERIODS,
  isOneOf,
  isPositiveMoneyAmount,
  isRecord,
  isValidId,
} from './primitives';
import { fail, ok } from './result';

function validatePeriod(value: unknown): FinanceResult<BudgetPeriod> {
  if (!isOneOf(value, BUDGET_PERIODS)) return fail('budget_period_invalid');
  return ok(value);
}

/**
 * Validates an untrusted budget create/update input against the current
 * ledger. Category budgets must target an active expense category; overall
 * budgets never carry a category id.
 */
export function validateBudgetInput(
  raw: unknown,
  data: LedgerData
): FinanceResult<BudgetInput> {
  if (!isRecord(raw)) return fail('budget_scope_invalid');

  if (!isPositiveMoneyAmount(raw.amount)) {
    return fail('budget_amount_invalid');
  }
  const period = validatePeriod(raw.period);
  if (!period.ok) return period;

  if (raw.scope === 'overall') {
    if (raw.categoryId !== null && raw.categoryId !== undefined) {
      return fail('budget_scope_invalid');
    }
    return ok({
      scope: 'overall',
      categoryId: null,
      period: period.data,
      amount: raw.amount,
    });
  }

  if (raw.scope !== 'category') return fail('budget_scope_invalid');
  if (raw.categoryId === null || raw.categoryId === undefined || raw.categoryId === '') {
    return fail('budget_category_required');
  }
  if (!isValidId(raw.categoryId)) return fail('budget_category_not_found');

  const category = data.categories.find((item) => item.id === raw.categoryId);
  if (!category) return fail('budget_category_not_found');
  if (category.kind !== 'expense') return fail('budget_category_kind_mismatch');
  if (category.archived) return fail('budget_category_archived');

  return ok({
    scope: 'category',
    categoryId: category.id,
    period: period.data,
    amount: raw.amount,
  });
}
