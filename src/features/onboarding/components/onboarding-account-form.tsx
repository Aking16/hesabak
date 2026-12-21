import { View } from 'react-native';

import { AmountInput } from '@/components/ui/amount-input';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import type {
  FinanceResult,
  LedgerData,
  OnboardingInput,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

import {
  useOnboardingAccountForm,
  type OnboardingAccountFormValues,
} from '../hooks/use-onboarding-account-form';
import type {
  OnboardingAccountType,
  OnboardingCalendar,
  OnboardingLanguage,
} from '../types';

export type OnboardingAccountFormProps = {
  initialValues: OnboardingAccountFormValues;
  language: OnboardingLanguage;
  calendar: OnboardingCalendar;
  onValuesChange?: (patch: Partial<OnboardingAccountFormValues>) => void;
  onSubmit: (input: OnboardingInput) => Promise<FinanceResult<LedgerData>>;
  onSuccess?: () => void | Promise<void>;
};

/**
 * First-account form for onboarding: optional display name, required account
 * name, account type segment and opening balance in Toman. Validation and
 * submit guarding live in `useOnboardingAccountForm`; this component only maps
 * the returned translation keys to localized inline messages.
 */
export function OnboardingAccountForm({
  initialValues,
  language,
  calendar,
  onValuesChange,
  onSubmit,
  onSuccess,
}: OnboardingAccountFormProps) {
  const { t } = useI18n();
  const {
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
  } = useOnboardingAccountForm({
    initialValues,
    language,
    calendar,
    onValuesChange,
    onSubmit,
    onSuccess,
  });

  const accountTypeOptions: readonly SegmentedOption<OnboardingAccountType>[] = [
    {
      value: 'cash',
      label: t('accounts.type.cash'),
      testID: 'onboarding-account-type-cash',
    },
    {
      value: 'bank',
      label: t('accounts.type.bank'),
      testID: 'onboarding-account-type-bank',
    },
    {
      value: 'card',
      label: t('accounts.type.card'),
      testID: 'onboarding-account-type-card',
    },
  ];

  return (
    <View className="gap-4">
      {formError ? (
        <AppText
          role="label"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="onboarding-account-error">
          {t(formError)}
        </AppText>
      ) : null}

      <TextField
        label={t('onboarding.profile.label')}
        placeholder={t('onboarding.profile.placeholder')}
        helper={t('onboarding.profile.helper')}
        value={profileName}
        onChangeText={handleProfileNameChange}
        error={errors.profileName ? t(errors.profileName) : undefined}
        testID="onboarding-profile-name-input"
        autoCapitalize="words"
        autoCorrect={false}
      />

      <TextField
        label={t('accounts.form.nameLabel')}
        placeholder={t('accounts.form.namePlaceholder')}
        value={accountName}
        onChangeText={handleAccountNameChange}
        error={errors.accountName ? t(errors.accountName) : undefined}
        testID="onboarding-account-name-input"
        autoCapitalize="words"
        autoCorrect={false}
      />

      <View className="gap-2">
        <AppText role="label">{t('accounts.form.typeLabel')}</AppText>
        <SegmentedControl<OnboardingAccountType>
          options={accountTypeOptions}
          value={accountType}
          onChange={handleAccountTypeChange}
          accessibilityLabel={t('accounts.form.typeLabel')}
          testID="onboarding-account-type-control"
        />
        {errors.accountType ? (
          <AppText
            role="caption"
            tone="expense"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID="onboarding-account-type-error">
            {t(errors.accountType)}
          </AppText>
        ) : null}
      </View>

      <AmountInput
        label={t('accounts.form.openingBalanceLabel')}
        placeholder={t('accounts.form.openingBalancePlaceholder')}
        helper={t('accounts.form.openingBalanceHint')}
        value={openingBalance}
        onChangeText={handleOpeningBalanceChange}
        error={errors.openingBalance ? t(errors.openingBalance) : undefined}
        testID="onboarding-opening-balance-input"
      />

      <Button
        size="lg"
        fullWidth
        testID="onboarding-submit-button"
        loading={isSubmitting}
        disabled={isSubmitting}
        accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
        onPress={() => {
          void handleSubmit();
        }}
        className="mt-2">
        {t('onboarding.account.submit')}
      </Button>
    </View>
  );
}
