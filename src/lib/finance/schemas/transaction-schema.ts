/**
 * Untrusted transaction input validation (spec 04).
 *
 * Inputs arrive as unknown records from forms; every field is checked against
 * the ledger snapshot (accounts/categories) and the ledger's notion of today
 * before a transaction is constructed. Archived accounts/categories are
 * rejected on create and on newly chosen references, but may be kept unchanged
 * when editing an existing transaction.
 */

import type {
  AdjustmentInput,
  CategoryKind,
  CreateTransactionInput,
  DateString,
  ExpenseInput,
  FinanceResult,
  IncomeInput,
  LedgerData,
  Transaction,
  TransferInput,
  TransferLegTransaction,
} from '../types';
import { isValidDateString } from '../calendar';
import {
  MAX_MONEY_AMOUNT,
  NOTE_MAX_LENGTH,
  cleanText,
  isOneOf,
  isRecord,
  isSafeInteger,
} from './primitives';
import { fail, ok } from './result';

export const TRANSACTION_INPUT_TYPES = [
  'expense',
  'income',
  'transfer',
  'adjustment',
] as const;

export type TransactionInputType = (typeof TRANSACTION_INPUT_TYPES)[number];

export type TransactionValidationData = Pick<
  LedgerData,
  'accounts' | 'categories' | 'transactions'
>;

export type TransactionValidationOptions = {
  /** Today's Gregorian `DateString` in the ledger's local calendar. */
  today: DateString;
  /** Existing transaction when editing; enables archived keep rules. */
  existing?: Transaction;
};

export type TransactionAmountOptions = {
  /** Adjustment amounts are signed and non-zero. */
  signed?: boolean;
};

export type TransactionDateOptions = {
  today: DateString;
};

export type ArchivedAccountOptions = {
  /** Archived account id that may be retained from an existing value. */
  allowArchivedId?: string | null;
};

export type ArchivedCategoryOptions = {
  /** Archived category id that may be retained from an existing value. */
  allowArchivedId?: string | null;
};

export type TransferAccountOptions = {
  allowArchivedFrom?: string | null;
  allowArchivedTo?: string | null;
};

export function validateTransactionType(
  raw: unknown
): FinanceResult<TransactionInputType> {
  if (!isOneOf(raw, TRANSACTION_INPUT_TYPES)) {
    return fail('transaction_type_invalid');
  }
  return ok(raw);
}

export function validateTransactionAmount(
  raw: unknown,
  options: TransactionAmountOptions = {}
): FinanceResult<number> {
  if (raw === undefined || raw === null || raw === '') {
    return fail('transaction_amount_required');
  }
  if (!isSafeInteger(raw)) return fail('transaction_amount_invalid');
  if (Math.abs(raw) > MAX_MONEY_AMOUNT) {
    return fail('transaction_amount_invalid');
  }
  if (raw === 0) return fail('transaction_amount_zero');
  if (!options.signed && raw < 0) {
    return fail('transaction_amount_invalid');
  }
  return ok(raw);
}

export function validateTransactionDate(
  raw: unknown,
  options: TransactionDateOptions
): FinanceResult<DateString> {
  if (!isValidDateString(raw)) return fail('transaction_date_invalid');
  if (raw > options.today) return fail('transaction_date_future');
  return ok(raw);
}

/** Optional note: trimmed, unsafe bidi/control chars stripped, empty → null. */
export function validateTransactionNote(
  raw: unknown
): FinanceResult<string | null> {
  if (raw === undefined || raw === null) return ok(null);
  if (typeof raw !== 'string') return fail('transaction_note_invalid');
  const note = cleanText(raw);
  if (!note) return ok(null);
  if (note.length > NOTE_MAX_LENGTH) {
    return fail('transaction_note_too_long');
  }
  return ok(note);
}

export function validateTransactionAccountId(
  raw: unknown,
  data: TransactionValidationData,
  options: ArchivedAccountOptions = {}
): FinanceResult<string> {
  if (typeof raw !== 'string') {
    return fail('transaction_account_not_found');
  }
  const account = data.accounts.find((item) => item.id === raw);
  if (!account) return fail('transaction_account_not_found');
  if (account.archived && account.id !== (options.allowArchivedId ?? null)) {
    return fail('transaction_account_archived');
  }
  return ok(account.id);
}

export function validateTransactionCategoryId(
  raw: unknown,
  data: TransactionValidationData,
  kind: CategoryKind,
  options: ArchivedCategoryOptions = {}
): FinanceResult<string | null> {
  if (raw === undefined || raw === null || raw === '') return ok(null);
  if (typeof raw !== 'string') {
    return fail('transaction_category_not_found');
  }
  const category = data.categories.find((item) => item.id === raw);
  if (!category) return fail('transaction_category_not_found');
  if (category.kind !== kind) {
    return fail('transaction_category_kind_mismatch');
  }
  if (category.archived && category.id !== (options.allowArchivedId ?? null)) {
    return fail('transaction_category_archived');
  }
  return ok(category.id);
}

export function validateTransferAccounts(
  rawFrom: unknown,
  rawTo: unknown,
  data: TransactionValidationData,
  options: TransferAccountOptions = {}
): FinanceResult<{ fromAccountId: string; toAccountId: string }> {
  if (typeof rawFrom !== 'string' || typeof rawTo !== 'string') {
    return fail('transaction_account_not_found');
  }
  const from = data.accounts.find((item) => item.id === rawFrom);
  const to = data.accounts.find((item) => item.id === rawTo);
  if (!from || !to) return fail('transaction_account_not_found');
  if (from.id === to.id) {
    return fail('transaction_transfer_same_account');
  }
  if (
    from.archived &&
    from.id !== (options.allowArchivedFrom ?? null)
  ) {
    return fail('transaction_account_archived');
  }
  if (to.archived && to.id !== (options.allowArchivedTo ?? null)) {
    return fail('transaction_account_archived');
  }
  return ok({ fromAccountId: from.id, toAccountId: to.id });
}

function existingTransferLegs(
  data: TransactionValidationData,
  existing: Transaction | undefined
): TransferLegTransaction[] {
  if (!existing || existing.type !== 'transfer') return [];
  return data.transactions.filter(
    (item): item is TransferLegTransaction =>
      item.type === 'transfer' && item.transferId === existing.transferId
  );
}

function existingCategoryId(existing: Transaction | undefined): string | null {
  if (!existing) return null;
  if (existing.type === 'expense' || existing.type === 'income') {
    return existing.categoryId;
  }
  if (existing.type === 'debt_payment') return existing.categoryId;
  return null;
}

function existingAccountId(existing: Transaction | undefined): string | null {
  if (!existing) return null;
  if (existing.type === 'debt_payment' || existing.type === 'transfer') {
    return existing.accountId;
  }
  return existing.accountId;
}

/**
 * Validates a create/update input for expense, income, transfer, or adjustment.
 * When `options.existing` is supplied, archive-retention and type-match rules
 * for edits apply; original type must match the input type.
 */
export function validateTransactionInput(
  raw: unknown,
  data: TransactionValidationData,
  options: TransactionValidationOptions
): FinanceResult<CreateTransactionInput> {
  if (!isRecord(raw)) return fail('transaction_type_invalid');
  const parsedType = validateTransactionType(raw.type);
  if (!parsedType.ok) return parsedType;
  const inputType = parsedType.data;
  const existing = options.existing;

  if (existing && existing.type !== inputType) {
    return fail('transaction_type_mismatch');
  }

  if (inputType === 'transfer') {
    const existingLegs = existingTransferLegs(data, existing);
    const existingOut = existingLegs.find((leg) => leg.direction === 'out');
    const existingIn = existingLegs.find((leg) => leg.direction === 'in');

    const amount = validateTransactionAmount(raw.amount);
    if (!amount.ok) return amount;
    const accounts = validateTransferAccounts(
      raw.fromAccountId,
      raw.toAccountId,
      data,
      {
        allowArchivedFrom: existingOut?.accountId ?? null,
        allowArchivedTo: existingIn?.accountId ?? null,
      }
    );
    if (!accounts.ok) return accounts;
    const date = validateTransactionDate(raw.date, options);
    if (!date.ok) return date;
    const note = validateTransactionNote(raw.note);
    if (!note.ok) return note;

    const input: TransferInput = {
      type: 'transfer',
      fromAccountId: accounts.data.fromAccountId,
      toAccountId: accounts.data.toAccountId,
      amount: amount.data,
      date: date.data,
      note: note.data,
    };
    return ok(input);
  }

  if (inputType === 'adjustment') {
    const amount = validateTransactionAmount(raw.amount, { signed: true });
    if (!amount.ok) return amount;
    const accountId = validateTransactionAccountId(raw.accountId, data, {
      allowArchivedId: existingAccountId(existing),
    });
    if (!accountId.ok) return accountId;
    const date = validateTransactionDate(raw.date, options);
    if (!date.ok) return date;
    const note = validateTransactionNote(raw.note);
    if (!note.ok) return note;

    const input: AdjustmentInput = {
      type: 'adjustment',
      amount: amount.data,
      accountId: accountId.data,
      date: date.data,
      note: note.data,
    };
    return ok(input);
  }

  const amount = validateTransactionAmount(raw.amount);
  if (!amount.ok) return amount;
  const accountId = validateTransactionAccountId(raw.accountId, data, {
    allowArchivedId: existingAccountId(existing),
  });
  if (!accountId.ok) return accountId;
  const categoryId = validateTransactionCategoryId(
    raw.categoryId,
    data,
    inputType,
    { allowArchivedId: existingCategoryId(existing) }
  );
  if (!categoryId.ok) return categoryId;
  const date = validateTransactionDate(raw.date, options);
  if (!date.ok) return date;
  const note = validateTransactionNote(raw.note);
  if (!note.ok) return note;

  if (inputType === 'expense') {
    const input: ExpenseInput = {
      type: 'expense',
      amount: amount.data,
      accountId: accountId.data,
      categoryId: categoryId.data,
      date: date.data,
      note: note.data,
    };
    return ok(input);
  }

  const input: IncomeInput = {
    type: 'income',
    amount: amount.data,
    accountId: accountId.data,
    categoryId: categoryId.data,
    date: date.data,
    note: note.data,
  };
  return ok(input);
}

/** Convenience alias for update validation (edit archive rules apply). */
export function validateTransactionUpdateInput(
  raw: unknown,
  data: TransactionValidationData,
  existing: Transaction,
  options: Omit<TransactionValidationOptions, 'existing'>
): FinanceResult<CreateTransactionInput> {
  return validateTransactionInput(raw, data, { ...options, existing });
}
