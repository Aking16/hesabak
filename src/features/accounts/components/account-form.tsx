import { View } from 'react-native';

import { AmountInput } from '@/components/ui/amount-input';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import type {
  AccountFormValues,
} from '@/features/accounts/hooks/use-account-form';
import { useAccountForm } from '@/features/accounts/hooks/use-account-form';
import type {
  Account,
  FinanceResult,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

import {
  ACCOUNT_TYPE_LABEL_KEYS,
  ACCOUNT_TYPE_OPTIONS,
} from './account-meta';

export type AccountFormProps = {
  account?: Account | null;
  openingBalanceLocked?: boolean;
  onSubmit: (values: AccountFormValues) => Promise<FinanceResult<unknown>>;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function AccountForm({
  account = null,
  openingBalanceLocked = false,
  onSubmit,
  onSuccess,
  onCancel,
}: AccountFormProps) {
  const { t } = useI18n();
  const {
    name,
    type,
    openingBalance,
    errors,
    formError,
    isSubmitting,
    handleNameChange,
    handleTypeChange,
    handleOpeningBalanceChange,
    handleSubmit,
  } = useAccountForm({
    account,
    openingBalanceLocked,
    onSubmit,
    onSuccess,
  });

  const typeOptions = ACCOUNT_TYPE_OPTIONS.map((option) => ({
    value: option,
    label: t(ACCOUNT_TYPE_LABEL_KEYS[option]),
    testID: `account-type-${option}`,
  }));

  return (
    <View className="gap-4">
      {formError ? (
        <AppText
          role="label"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="account-form-error">
          {t(formError)}
        </AppText>
      ) : null}

      <TextField
        label={t('accounts.form.nameLabel')}
        placeholder={t('accounts.form.namePlaceholder')}
        value={name}
        onChangeText={handleNameChange}
        error={errors.name ? t(errors.name) : undefined}
        testID="account-name-input"
        autoCapitalize="words"
        autoCorrect={false}
      />

      <View className="gap-2">
        <AppText role="label">{t('accounts.form.typeLabel')}</AppText>
        <SegmentedControl
          options={typeOptions}
          value={type}
          onChange={handleTypeChange}
          accessibilityLabel={t('accounts.form.typeLabel')}
          testID="account-type-control"
        />
      </View>

      <AmountInput
        label={t('accounts.form.openingBalanceLabel')}
        placeholder={t('accounts.form.openingBalancePlaceholder')}
        value={openingBalance}
        onChangeText={handleOpeningBalanceChange}
        error={errors.openingBalance ? t(errors.openingBalance) : undefined}
        helper={
          openingBalanceLocked
            ? t('accounts.form.openingBalanceLocked')
            : t('accounts.form.openingBalanceHint')
        }
        editable={!openingBalanceLocked}
        testID="account-opening-balance-input"
      />

      <View className="gap-2">
        <Button
          onPress={() => {
            void handleSubmit();
          }}
          loading={isSubmitting}
          disabled={isSubmitting}
          accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
          testID="account-save-button"
          fullWidth>
          {t('common.save')}
        </Button>
        {onCancel ? (
          <Button
            variant="secondary"
            onPress={onCancel}
            disabled={isSubmitting}
            testID="account-cancel-button"
            fullWidth>
            {t('common.cancel')}
          </Button>
        ) : null}
      </View>
    </View>
  );
}
