import { useEffect, useRef, useState } from 'react';

import { getFinanceErrorKey } from '@/lib/finance/errors';
import {
  parseOpeningBalanceInput,
  validateAccountName,
  validateAccountType,
  validateOnboardingInput,
  validateProfileName,
} from '@/lib/finance/schemas';
import type {
  FinanceResult,
  LedgerData,
  OnboardingInput,
} from '@/lib/finance/types';
import type { TranslationKey } from '@/lib/i18n';

import type {
  OnboardingAccountType,
  OnboardingCalendar,
  OnboardingLanguage,
} from '../types';

export type OnboardingAccountFormValues = {
  profileName: string;
  accountName: string;
  accountType: OnboardingAccountType;
  openingBalance: string;
};

export type OnboardingAccountFormErrors = {
  profileName?: TranslationKey;
  accountName?: TranslationKey;
  accountType?: TranslationKey;
  openingBalance?: TranslationKey;
};

export type UseOnboardingAccountFormOptions = {
  initialValues: OnboardingAccountFormValues;
  language: OnboardingLanguage;
  calendar: OnboardingCalendar;
  onValuesChange?: (patch: Partial<OnboardingAccountFormValues>) => void;
  onSubmit: (input: OnboardingInput) => Promise<FinanceResult<LedgerData>>;
  onSuccess?: () => void | Promise<void>;
};

function profileNameError(value: string): TranslationKey | undefined {
  const result = validateProfileName(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

function accountNameError(value: string): TranslationKey | undefined {
  const result = validateAccountName(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

function accountTypeError(value: OnboardingAccountType): TranslationKey | undefined {
  const result = validateAccountType(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

function openingBalanceError(value: string): TranslationKey | undefined {
  const result = parseOpeningBalanceInput(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

/**
 * Local form state for the first-account step. Values stay as typed strings so
 * Persian/Arabic-Indic digits survive editing; normalisation happens only at
 * submit time through the finance validators. Errors appear after the first
 * submit attempt and then revalidate live on every change.
 */
export function useOnboardingAccountForm({
  initialValues,
  language,
  calendar,
  onValuesChange,
  onSubmit,
  onSuccess,
}: UseOnboardingAccountFormOptions) {
  const [profileName, setProfileName] = useState(initialValues.profileName);
  const [accountName, setAccountName] = useState(initialValues.accountName);
  const [accountType, setAccountType] = useState<OnboardingAccountType>(
    initialValues.accountType
  );
  const [openingBalance, setOpeningBalance] = useState(
    initialValues.openingBalance
  );
  const [errors, setErrors] = useState<OnboardingAccountFormErrors>({});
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

  function handleProfileNameChange(value: string) {
    setProfileName(value);
    setFormError(undefined);
    onValuesChange?.({ profileName: value });
    if (attemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        profileName: profileNameError(value),
      }));
    }
  }

  function handleAccountNameChange(value: string) {
    setAccountName(value);
    setFormError(undefined);
    onValuesChange?.({ accountName: value });
    if (attemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        accountName: accountNameError(value),
      }));
    }
  }

  function handleAccountTypeChange(value: OnboardingAccountType) {
    setAccountType(value);
    setFormError(undefined);
    onValuesChange?.({ accountType: value });
    if (attemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        accountType: accountTypeError(value),
      }));
    }
  }

  function handleOpeningBalanceChange(value: string) {
    setOpeningBalance(value);
    setFormError(undefined);
    onValuesChange?.({ openingBalance: value });
    if (attemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        openingBalance: openingBalanceError(value),
      }));
    }
  }

  async function handleSubmit(): Promise<void> {
    if (submittingRef.current) return;
    attemptedSubmitRef.current = true;

    const parsedProfile = validateProfileName(profileName);
    const parsedAccountName = validateAccountName(accountName);
    const parsedAccountType = validateAccountType(accountType);
    const parsedOpeningBalance = parseOpeningBalanceInput(openingBalance);

    const nextErrors: OnboardingAccountFormErrors = {
      profileName: parsedProfile.ok
        ? undefined
        : getFinanceErrorKey(parsedProfile.error),
      accountName: parsedAccountName.ok
        ? undefined
        : getFinanceErrorKey(parsedAccountName.error),
      accountType: parsedAccountType.ok
        ? undefined
        : getFinanceErrorKey(parsedAccountType.error),
      openingBalance: parsedOpeningBalance.ok
        ? undefined
        : getFinanceErrorKey(parsedOpeningBalance.error),
    };

    setErrors(nextErrors);
    setFormError(undefined);

    if (
      !parsedProfile.ok ||
      !parsedAccountName.ok ||
      !parsedAccountType.ok ||
      !parsedOpeningBalance.ok
    ) {
      return;
    }

    const rawInput: OnboardingInput = {
      language,
      calendar,
      profileName: parsedProfile.data,
      account: {
        name: parsedAccountName.data,
        type: parsedAccountType.data,
        openingBalance: parsedOpeningBalance.data,
      },
    };

    const validated = validateOnboardingInput(rawInput);
    if (!validated.ok) {
      setFormError(getFinanceErrorKey(validated.error));
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await onSubmit(validated.data);
      if (!isMountedRef.current) return;
      if (!result.ok) {
        setFormError(getFinanceErrorKey(result.error));
        return;
      }
      setFormError(undefined);
      await onSuccess?.();
    } finally {
      submittingRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  return {
    profileName,
    accountName,
    accountType,
    openingBalance,
    errors,
    formError,
    isSubmitting,
    handleProfileNameChange,
    handleAccountNameChange,
    handleAccountTypeChange,
    handleOpeningBalanceChange,
    handleSubmit,
  };
}
