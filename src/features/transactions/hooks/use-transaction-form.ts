import { useEffect, useRef, useState } from 'react';

import { todayDateString } from '@/lib/finance/calendar';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import {
  parseIntegerInput,
  validateTransactionAccountId,
  validateTransactionAmount,
  validateTransactionCategoryId,
  validateTransactionDate,
  validateTransactionInput,
  validateTransactionNote,
} from '@/lib/finance/schemas';
import type { TransactionInputType } from '@/lib/finance/schemas';
import type {
  CreateTransactionInput,
  DateString,
  FinanceErrorCode,
  FinanceResult,
  LedgerData,
  Transaction,
  TransferLegTransaction,
} from '@/lib/finance/types';
import type { TranslationKey } from '@/lib/i18n';

export type TransactionFormMode = 'create' | 'edit';

export type TransactionFormErrors = {
  amount?: TranslationKey;
  accountId?: TranslationKey;
  toAccountId?: TranslationKey;
  categoryId?: TranslationKey;
  date?: TranslationKey;
  note?: TranslationKey;
};

export type TransactionFormAllowances = {
  /** Existing single-account id (or transfer source) whose archive state may be kept. */
  accountId: string | null;
  /** Existing transfer destination account whose archive state may be kept. */
  toAccountId: string | null;
  /** Existing category id whose archive state may be kept. */
  categoryId: string | null;
};

export type UseTransactionFormOptions = {
  mode: TransactionFormMode;
  initialType?: TransactionInputType;
  transaction?: Transaction | null;
  data: LedgerData;
  onSubmit: (input: CreateTransactionInput) => Promise<FinanceResult<unknown>>;
  onSuccess?: (input: CreateTransactionInput) => void;
};

type FormSnapshot = {
  type: TransactionInputType;
  amountText: string;
  accountId: string;
  toAccountId: string;
  categoryId: string;
  date: DateString;
  note: string;
};

type ValidationOutcome = {
  errors: TransactionFormErrors;
  formError?: TranslationKey;
  input: CreateTransactionInput | null;
};

/**
 * Resolves which archived references an edit may retain. Create mode never
 * allows archived selections. Transfer legs resolve the shared pair so the
 * source comes from the `out` leg and the destination from the `in` leg.
 */
export function getTransactionEditAllowances(
  data: LedgerData,
  existing: Transaction | null
): TransactionFormAllowances {
  if (!existing) {
    return { accountId: null, toAccountId: null, categoryId: null };
  }

  if (existing.type === 'transfer') {
    const legs = data.transactions.filter(
      (item): item is TransferLegTransaction =>
        item.type === 'transfer' && item.transferId === existing.transferId
    );
    const outLeg = legs.find((leg) => leg.direction === 'out');
    const inLeg = legs.find((leg) => leg.direction === 'in');
    return {
      accountId:
        outLeg?.accountId ??
        (existing.direction === 'out' ? existing.accountId : null),
      toAccountId:
        inLeg?.accountId ??
        (existing.direction === 'in' ? existing.accountId : null),
      categoryId: null,
    };
  }

  return {
    accountId: existing.accountId,
    toAccountId: null,
    categoryId:
      existing.type === 'expense' || existing.type === 'income'
        ? existing.categoryId
        : null,
  };
}

function resolveInitialType(
  mode: TransactionFormMode,
  existing: Transaction | null,
  initialType?: TransactionInputType
): TransactionInputType {
  if (
    mode === 'edit' &&
    existing &&
    (existing.type === 'expense' ||
      existing.type === 'income' ||
      existing.type === 'transfer' ||
      existing.type === 'adjustment')
  ) {
    return existing.type;
  }
  return initialType ?? 'expense';
}

function mapErrorToField(
  code: FinanceErrorCode
): keyof TransactionFormErrors | null {
  if (
    code === 'transaction_amount_required' ||
    code === 'transaction_amount_invalid' ||
    code === 'transaction_amount_zero'
  ) {
    return 'amount';
  }
  if (code === 'transaction_date_invalid' || code === 'transaction_date_future') {
    return 'date';
  }
  if (code === 'transaction_note_invalid' || code === 'transaction_note_too_long') {
    return 'note';
  }
  if (
    code === 'transaction_category_not_found' ||
    code === 'transaction_category_kind_mismatch' ||
    code === 'transaction_category_archived'
  ) {
    return 'categoryId';
  }
  if (code === 'transaction_transfer_same_account') {
    return 'toAccountId';
  }
  if (
    code === 'transaction_account_not_found' ||
    code === 'transaction_account_archived'
  ) {
    return 'accountId';
  }
  return null;
}

function validateSnapshot(
  snapshot: FormSnapshot,
  data: LedgerData,
  existing: Transaction | null,
  allowances: TransactionFormAllowances
): ValidationOutcome {
  const errors: TransactionFormErrors = {};

  let resolvedAmount: number | null = null;
  let resolvedAccountId: string | null = null;
  let resolvedFromAccountId: string | null = null;
  let resolvedToAccountId: string | null = null;
  let resolvedCategoryId: string | null = null;
  let resolvedDate: DateString | null = null;
  let resolvedNote: string | null = null;
  const isTransfer = snapshot.type === 'transfer';
  const isCategoryType =
    snapshot.type === 'expense' || snapshot.type === 'income';

  // Amount: integer Toman; adjustments are signed, others must be positive.
  const parsedAmount = parseIntegerInput(snapshot.amountText, {
    allowNegative: snapshot.type === 'adjustment',
  });
  if (!parsedAmount.ok) {
    errors.amount =
      parsedAmount.error === 'required'
        ? 'finance.error.transaction_amount_required'
        : 'finance.error.transaction_amount_invalid';
  } else {
    const validAmount = validateTransactionAmount(parsedAmount.data, {
      signed: snapshot.type === 'adjustment',
    });
    if (validAmount.ok) {
      resolvedAmount = validAmount.data;
    } else {
      errors.amount = getFinanceErrorKey(validAmount.error);
    }
  }

  // Accounts.
  if (isTransfer) {
    const fromResult = validateTransactionAccountId(
      snapshot.accountId,
      data,
      { allowArchivedId: allowances.accountId }
    );
    if (fromResult.ok) {
      resolvedFromAccountId = fromResult.data;
    } else {
      errors.accountId = getFinanceErrorKey(fromResult.error);
    }

    const toResult = validateTransactionAccountId(snapshot.toAccountId, data, {
      allowArchivedId: allowances.toAccountId,
    });
    if (toResult.ok) {
      resolvedToAccountId = toResult.data;
    } else {
      errors.toAccountId = getFinanceErrorKey(toResult.error);
    }
    if (
      fromResult.ok &&
      toResult.ok &&
      fromResult.data === toResult.data
    ) {
      errors.toAccountId = 'finance.error.transaction_transfer_same_account';
    }
  } else {
    const accountResult = validateTransactionAccountId(
      snapshot.accountId,
      data,
      { allowArchivedId: allowances.accountId }
    );
    if (accountResult.ok) {
      resolvedAccountId = accountResult.data;
    } else {
      errors.accountId = getFinanceErrorKey(accountResult.error);
    }
  }

  // Category: optional, matching kind, archived retention only on edit.
  if (isCategoryType) {
    const rawCategory = snapshot.categoryId === '' ? null : snapshot.categoryId;
    const categoryResult = validateTransactionCategoryId(
      rawCategory,
      data,
      snapshot.type === 'income' ? 'income' : 'expense',
      { allowArchivedId: allowances.categoryId }
    );
    if (categoryResult.ok) {
      resolvedCategoryId = categoryResult.data;
    } else {
      errors.categoryId = getFinanceErrorKey(categoryResult.error);
    }
  }

  // Date: valid canonical day, never after today.
  const today = todayDateString();
  const dateResult = validateTransactionDate(snapshot.date, { today });
  if (dateResult.ok) {
    resolvedDate = dateResult.data;
  } else {
    errors.date = getFinanceErrorKey(dateResult.error);
  }

  // Note: optional, trimmed, capped at 280 chars.
  const noteResult = validateTransactionNote(snapshot.note);
  if (noteResult.ok) {
    resolvedNote = noteResult.data;
  } else {
    errors.note = getFinanceErrorKey(noteResult.error);
  }

  const hasFieldErrors = Object.values(errors).some(Boolean);
  if (
    hasFieldErrors ||
    resolvedAmount === null ||
    resolvedDate === null
  ) {
    return { errors, input: null };
  }

  let input: CreateTransactionInput;
  if (snapshot.type === 'transfer') {
    if (resolvedFromAccountId === null || resolvedToAccountId === null) {
      return { errors, input: null };
    }
    input = {
      type: 'transfer',
      fromAccountId: resolvedFromAccountId,
      toAccountId: resolvedToAccountId,
      amount: resolvedAmount,
      date: resolvedDate,
      note: resolvedNote,
    };
  } else if (snapshot.type === 'adjustment') {
    if (resolvedAccountId === null) {
      return { errors, input: null };
    }
    input = {
      type: 'adjustment',
      amount: resolvedAmount,
      accountId: resolvedAccountId,
      date: resolvedDate,
      note: resolvedNote,
    };
  } else {
    if (resolvedAccountId === null) {
      return { errors, input: null };
    }
    input = {
      type: snapshot.type,
      amount: resolvedAmount,
      accountId: resolvedAccountId,
      categoryId: resolvedCategoryId,
      date: resolvedDate,
      note: resolvedNote,
    };
  }

  // Final schema guard mirrors repository validation and edit type rules.
  const finalResult = validateTransactionInput(input, data, {
    today,
    ...(existing ? { existing } : {}),
  });
  if (!finalResult.ok) {
    const field = mapErrorToField(finalResult.error);
    if (field) {
      return {
        errors: { ...errors, [field]: getFinanceErrorKey(finalResult.error) },
        input: null,
      };
    }
    return {
      errors,
      formError: getFinanceErrorKey(finalResult.error),
      input: null,
    };
  }

  return { errors, input: finalResult.data };
}

export function useTransactionForm({
  mode,
  initialType,
  transaction = null,
  data,
  onSubmit,
  onSuccess,
}: UseTransactionFormOptions) {
  const existing = mode === 'edit' ? transaction : null;
  const allowances = getTransactionEditAllowances(data, existing);

  const isInitialTransfer = existing?.type === 'transfer';

  const [type, setType] = useState<TransactionInputType>(() =>
    resolveInitialType(mode, existing, initialType)
  );
  const [amountText, setAmountText] = useState(() =>
    existing && 'amount' in existing ? String(existing.amount) : ''
  );
  const [accountId, setAccountId] = useState(() => {
    if (!existing) return '';
    if (existing.type === 'transfer') return allowances.accountId ?? '';
    return existing.accountId;
  });
  const [toAccountId, setToAccountId] = useState(() =>
    isInitialTransfer ? (allowances.toAccountId ?? '') : ''
  );
  const [categoryId, setCategoryId] = useState(() => {
    if (!existing) return '';
    if (existing.type === 'expense' || existing.type === 'income') {
      return existing.categoryId ?? '';
    }
    return '';
  });
  const [date, setDate] = useState<DateString>(
    () => existing?.date ?? todayDateString()
  );
  const [note, setNote] = useState(() => existing?.note ?? '');

  const [errors, setErrors] = useState<TransactionFormErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const attemptedSubmitRef = useRef(false);
  const submittingRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function snapshot(overrides: Partial<FormSnapshot> = {}): FormSnapshot {
    return {
      type,
      amountText,
      accountId,
      toAccountId,
      categoryId,
      date,
      note,
      ...overrides,
    };
  }

  function revalidate(overrides?: Partial<FormSnapshot>) {
    if (!attemptedSubmitRef.current) return;
    const outcome = validateSnapshot(
      snapshot(overrides),
      data,
      existing,
      allowances
    );
    setErrors(outcome.errors);
  }

  function handleTypeChange(next: TransactionInputType) {
    if (mode === 'edit' || next === type) return;
    setType(next);
    setCategoryId('');
    setFormError(undefined);
    revalidate({ type: next, categoryId: '' });
  }

  function handleAmountChange(value: string) {
    setAmountText(value);
    setFormError(undefined);
    revalidate({ amountText: value });
  }

  function handleAccountChange(value: string) {
    setAccountId(value);
    setFormError(undefined);
    revalidate({ accountId: value });
  }

  function handleToAccountChange(value: string) {
    setToAccountId(value);
    setFormError(undefined);
    revalidate({ toAccountId: value });
  }

  function handleCategoryChange(value: string) {
    setCategoryId(value);
    setFormError(undefined);
    revalidate({ categoryId: value });
  }

  function handleDateChange(value: DateString) {
    setDate(value);
    setFormError(undefined);
    revalidate({ date: value });
  }

  function handleNoteChange(value: string) {
    setNote(value);
    setFormError(undefined);
    revalidate({ note: value });
  }

  async function handleSubmit(): Promise<void> {
    if (submittingRef.current) return;
    attemptedSubmitRef.current = true;

    const outcome = validateSnapshot(
      snapshot(),
      data,
      existing,
      allowances
    );
    setErrors(outcome.errors);
    setFormError(outcome.formError);
    if (!outcome.input) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await onSubmit(outcome.input);
      if (!isMountedRef.current) return;
      if (!result.ok) {
        setFormError(getFinanceErrorKey(result.error));
        return;
      }
      setFormError(undefined);
      onSuccess?.(outcome.input);
    } finally {
      submittingRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  return {
    type,
    amountText,
    accountId,
    toAccountId,
    categoryId,
    date,
    note,
    errors,
    formError,
    isSubmitting,
    allowArchivedAccountId: allowances.accountId,
    allowArchivedToAccountId: allowances.toAccountId,
    allowArchivedCategoryId: allowances.categoryId,
    handleTypeChange,
    handleAmountChange,
    handleAccountChange,
    handleToAccountChange,
    handleCategoryChange,
    handleDateChange,
    handleNoteChange,
    handleSubmit,
  };
}
