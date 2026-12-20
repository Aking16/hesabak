import { useEffect, useRef, useState } from 'react';

import { getFinanceErrorKey } from '@/lib/finance/errors';
import {
  parseOpeningBalanceInput,
  validateAccountName,
  validateAccountType,
} from '@/lib/finance/schemas';
import type {
  Account,
  AccountType,
  FinanceResult,
} from '@/lib/finance/types';
import type { TranslationKey } from '@/lib/i18n';

export type AccountFormValues = {
  name: string;
  type: AccountType;
  openingBalance?: number;
};

export type AccountFormErrors = {
  name?: TranslationKey;
  type?: TranslationKey;
  openingBalance?: TranslationKey;
};

export type UseAccountFormOptions = {
  account?: Account | null;
  openingBalanceLocked?: boolean;
  onSubmit: (values: AccountFormValues) => Promise<FinanceResult<unknown>>;
  onSuccess?: () => void;
};

function nameError(value: string): TranslationKey | undefined {
  const result = validateAccountName(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

function typeError(value: AccountType): TranslationKey | undefined {
  const result = validateAccountType(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

function openingBalanceError(value: string): TranslationKey | undefined {
  const result = parseOpeningBalanceInput(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

export function useAccountForm({
  account = null,
  openingBalanceLocked = false,
  onSubmit,
  onSuccess,
}: UseAccountFormOptions) {
  const [name, setName] = useState(account?.name ?? '');
  const [type, setType] = useState<AccountType>(account?.type ?? 'cash');
  const [openingBalance, setOpeningBalance] = useState(
    account ? String(account.openingBalance) : ''
  );
  const [errors, setErrors] = useState<AccountFormErrors>({});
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

  function handleNameChange(value: string) {
    setName(value);
    setFormError(undefined);
    if (attemptedSubmitRef.current) {
      setErrors((current) => ({ ...current, name: nameError(value) }));
    }
  }

  function handleTypeChange(value: AccountType) {
    setType(value);
    setFormError(undefined);
    if (attemptedSubmitRef.current) {
      setErrors((current) => ({ ...current, type: typeError(value) }));
    }
  }

  function handleOpeningBalanceChange(value: string) {
    setOpeningBalance(value);
    setFormError(undefined);
    if (attemptedSubmitRef.current && !openingBalanceLocked) {
      setErrors((current) => ({
        ...current,
        openingBalance: openingBalanceError(value),
      }));
    }
  }

  async function handleSubmit(): Promise<void> {
    if (submittingRef.current) return;
    attemptedSubmitRef.current = true;

    const nextErrors: AccountFormErrors = {
      name: nameError(name),
      type: typeError(type),
      openingBalance: openingBalanceLocked
        ? undefined
        : openingBalanceError(openingBalance),
    };
    setErrors(nextErrors);
    setFormError(undefined);

    const parsedName = validateAccountName(name);
    const parsedType = validateAccountType(type);
    const parsedOpening = openingBalanceLocked
      ? null
      : parseOpeningBalanceInput(openingBalance);

    if (
      nextErrors.name ||
      nextErrors.type ||
      nextErrors.openingBalance ||
      !parsedName.ok ||
      !parsedType.ok ||
      (!openingBalanceLocked && (!parsedOpening || !parsedOpening.ok))
    ) {
      return;
    }

    const values: AccountFormValues = {
      name: parsedName.data,
      type: parsedType.data,
      ...(parsedOpening && parsedOpening.ok
        ? { openingBalance: parsedOpening.data }
        : {}),
    };

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await onSubmit(values);
      if (!isMountedRef.current) return;
      if (!result.ok) {
        setFormError(getFinanceErrorKey(result.error));
        return;
      }
      setFormError(undefined);
      onSuccess?.();
    } finally {
      submittingRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  return {
    name,
    type,
    openingBalance,
    openingBalanceLocked,
    errors,
    formError,
    isSubmitting,
    handleNameChange,
    handleTypeChange,
    handleOpeningBalanceChange,
    handleSubmit,
  };
}
