import type {
  AccountInput,
  AccountType,
  AccountUpdateInput,
  FinanceResult,
} from '../types';
import {
  ACCOUNT_NAME_MAX_LENGTH,
  ACCOUNT_TYPES,
  cleanText,
  isOneOf,
  isRecord,
  isValidMoneyAmount,
} from './primitives';
import { fail, ok } from './result';

export function validateAccountName(raw: unknown): FinanceResult<string> {
  if (typeof raw !== 'string') return fail('account_name_required');
  const name = cleanText(raw);
  if (!name) return fail('account_name_required');
  if (name.length > ACCOUNT_NAME_MAX_LENGTH) return fail('account_name_too_long');
  return ok(name);
}

export function validateAccountType(raw: unknown): FinanceResult<AccountType> {
  if (!isOneOf(raw, ACCOUNT_TYPES)) return fail('account_type_invalid');
  return ok(raw);
}

export function validateOpeningBalance(raw: unknown): FinanceResult<number> {
  if (raw === undefined || raw === null || raw === '') {
    return fail('opening_balance_required');
  }
  if (!isValidMoneyAmount(raw)) {
    return fail('opening_balance_invalid');
  }
  return ok(raw);
}

export function validateAccountInput(raw: unknown): FinanceResult<AccountInput> {
  if (!isRecord(raw)) return fail('account_name_required');
  const name = validateAccountName(raw.name);
  if (!name.ok) return name;
  const type = validateAccountType(raw.type);
  if (!type.ok) return type;
  const openingBalance = validateOpeningBalance(raw.openingBalance);
  if (!openingBalance.ok) return openingBalance;

  return ok({
    name: name.data,
    type: type.data,
    openingBalance: openingBalance.data,
  });
}

export function validateAccountUpdateInput(raw: unknown): FinanceResult<AccountUpdateInput> {
  if (!isRecord(raw)) return fail('account_name_required');
  const name = validateAccountName(raw.name);
  if (!name.ok) return name;
  const type = validateAccountType(raw.type);
  if (!type.ok) return type;
  return ok({ name: name.data, type: type.data });
}
