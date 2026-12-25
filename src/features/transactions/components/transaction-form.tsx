import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCategoryDisplayName } from '@/components/ledger/category-meta';
import { AmountInput } from '@/components/ui/amount-input';
import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { GlassSurface } from '@/components/ui/glass-surface';
import {
  PickerSheet,
  type PickerOption,
} from '@/components/ui/picker-sheet';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import {
  useTransactionForm,
  type TransactionFormMode,
} from '@/features/transactions/hooks/use-transaction-form';
import { todayDateString } from '@/lib/finance/calendar';
import type { TransactionInputType } from '@/lib/finance/schemas';
import type {
  Account,
  Category,
  CreateTransactionInput,
  FinanceResult,
  LedgerData,
  Transaction,
} from '@/lib/finance/types';
import { formatDate, useI18n } from '@/lib/i18n';

export const NO_CATEGORY_VALUE = 'none';

const CHEVRON_ICON = icon('chevron.forward', 'chevron_right');
const EMPTY_ACCOUNTS_ICON = icon('banknote.fill', 'payments');

const TYPE_OPTIONS: readonly {
  value: TransactionInputType;
  labelKey: 'common.expense' | 'common.income' | 'common.transfer';
}[] = [
  { value: 'expense', labelKey: 'common.expense' },
  { value: 'income', labelKey: 'common.income' },
  { value: 'transfer', labelKey: 'common.transfer' },
];

export type TransactionFormProps = {
  mode: TransactionFormMode;
  initialType?: TransactionInputType;
  /** Generic Quick add may switch expense/income/transfer before saving. */
  allowTypeSwitch?: boolean;
  transaction?: Transaction | null;
  data: LedgerData;
  onSubmit: (input: CreateTransactionInput) => Promise<FinanceResult<unknown>>;
  onSuccess?: (input: CreateTransactionInput) => void;
  onCancel?: () => void;
  onDelete?: () => void;
};

type PickerTriggerProps = {
  label: string;
  value?: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  onPress: () => void;
  testID: string;
};

function PickerTrigger({
  label,
  value,
  placeholder,
  error,
  hint,
  onPress,
  testID,
}: PickerTriggerProps) {
  const shown = value ?? placeholder ?? '';
  return (
    <View className="gap-2">
      <AppText role="label">{label}</AppText>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={shown ? `${label}: ${shown}` : label}
        className="min-h-11 flex-row items-center justify-between gap-2 rounded-control border border-border-strong bg-glass-sunken px-3 py-2 active:bg-glass-raised"
        testID={testID}>
        <AppText
          role="body"
          tone={value ? 'default' : 'muted'}
          className="flex-1">
          {shown}
        </AppText>
        <AppIcon name={CHEVRON_ICON} size={16} tone="muted" mirrorInRtl />
      </Pressable>
      {error ? (
        <AppText
          role="caption"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={`${testID}-error`}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText role="caption" tone="muted" testID={`${testID}-hint`}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

export function TransactionForm({
  mode,
  initialType,
  allowTypeSwitch = false,
  transaction = null,
  data,
  onSubmit,
  onSuccess,
  onCancel,
  onDelete,
}: TransactionFormProps) {
  const { t, locale } = useI18n();
  const insets = useSafeAreaInsets();
  const {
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
    allowArchivedAccountId,
    allowArchivedToAccountId,
    allowArchivedCategoryId,
    handleTypeChange,
    handleAmountChange,
    handleAccountChange,
    handleToAccountChange,
    handleCategoryChange,
    handleDateChange,
    handleNoteChange,
    handleSubmit,
  } = useTransactionForm({
    mode,
    initialType,
    transaction,
    data,
    onSubmit,
    onSuccess,
  });

  const [accountPickerOpen, setAccountPickerOpen] = useState(false);
  const [toAccountPickerOpen, setToAccountPickerOpen] = useState(false);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const activeAccounts = data.accounts.filter((account) => !account.archived);
  const isTransfer = type === 'transfer';
  const isCategoryType = type === 'expense' || type === 'income';
  const showTypeSwitch =
    mode === 'create' && allowTypeSwitch && type !== 'adjustment';

  function accountOptionLabel(account: Account): string {
    if (account.archived) {
      return `${account.name} · ${t('transactions.form.archivedAccount')}`;
    }
    return account.name;
  }

  function categoryOptionLabel(category: Category): string {
    const name = getCategoryDisplayName(category, t);
    if (category.archived) {
      return `${name} · ${t('transactions.form.archivedCategory')}`;
    }
    return name;
  }

  function buildAccountOptions(
    keepArchivedId: string | null
  ): PickerOption<string>[] {
    const options: PickerOption<string>[] = activeAccounts.map((account) => ({
      label: accountOptionLabel(account),
      value: account.id,
    }));
    if (
      keepArchivedId &&
      !activeAccounts.some((account) => account.id === keepArchivedId)
    ) {
      const archived = data.accounts.find(
        (account) => account.id === keepArchivedId
      );
      if (archived) {
        options.push({
          label: accountOptionLabel(archived),
          value: archived.id,
        });
      }
    }
    return options;
  }

  if (mode === 'create' && activeAccounts.length === 0) {
    return (
      <View
        testID="transaction-form-no-accounts"
        className="flex-1 justify-center gap-3 p-4">
        <EmptyState
          icon={EMPTY_ACCOUNTS_ICON}
          title={t('transactions.form.noAccountsTitle')}
          message={t('transactions.form.noAccountsBody')}
        />
        {onCancel ? (
          <Button
            variant="secondary"
            onPress={onCancel}
            testID="transaction-cancel-button"
            fullWidth>
            {t('common.cancel')}
          </Button>
        ) : null}
      </View>
    );
  }

  const accountOptions = buildAccountOptions(allowArchivedAccountId);
  const toAccountOptions = buildAccountOptions(allowArchivedToAccountId);

  const selectedAccount =
    data.accounts.find((account) => account.id === accountId) ?? null;
  const selectedToAccount =
    data.accounts.find((account) => account.id === toAccountId) ?? null;
  const selectedCategory =
    data.categories.find((category) => category.id === categoryId) ?? null;

  const accountPickerValue =
    accountId || accountOptions[0]?.value || '';
  const toAccountPickerValue =
    toAccountId ||
    toAccountOptions.find((option) => option.value !== accountId)?.value ||
    toAccountOptions[0]?.value ||
    '';

  const categoryOptions: PickerOption<string>[] = [
    { label: t('transactions.form.noCategory'), value: NO_CATEGORY_VALUE },
    ...data.categories
      .filter(
        (category) => !category.archived && category.kind === type
      )
      .slice()
      .sort((first, second) => first.sortOrder - second.sortOrder)
      .map((category) => ({
        label: categoryOptionLabel(category),
        value: category.id,
      })),
  ];
  if (
    allowArchivedCategoryId &&
    !categoryOptions.some(
      (option) => option.value === allowArchivedCategoryId
    )
  ) {
    const archivedCategory = data.categories.find(
      (category) => category.id === allowArchivedCategoryId
    );
    if (archivedCategory) {
      categoryOptions.push({
        label: categoryOptionLabel(archivedCategory),
        value: archivedCategory.id,
      });
    }
  }

  const formattedDate = formatDate(date, locale, data.ledger.calendar, {
    dateStyle: 'medium',
  });

  const typeOptions = TYPE_OPTIONS.map((option) => ({
    value: option.value,
    label: t(option.labelKey),
    testID: `transaction-type-${option.value}`,
  }));

  const accountTriggerLabel = t(
    isTransfer
      ? 'transactions.form.fromAccountLabel'
      : 'transactions.form.accountLabel'
  );
  const selectedAccountText = selectedAccount
    ? accountOptionLabel(selectedAccount)
    : undefined;
  const selectedToAccountText = selectedToAccount
    ? accountOptionLabel(selectedToAccount)
    : undefined;
  const selectedCategoryText = selectedCategory
    ? categoryOptionLabel(selectedCategory)
    : undefined;

  return (
    <View className="flex-1">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 p-4 pb-6"
          keyboardShouldPersistTaps="handled"
          testID="transaction-form-scroll">
          {formError ? (
            <AppText
              role="label"
              tone="expense"
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              testID="transaction-form-error">
              {t(formError)}
            </AppText>
          ) : null}

          <AmountInput
            label={t('transactions.form.amountLabel')}
            placeholder={t('transactions.form.amountPlaceholder')}
            value={amountText}
            onChangeText={handleAmountChange}
            error={errors.amount ? t(errors.amount) : undefined}
            autoFocus={mode === 'create'}
            testID="transaction-amount-input"
          />

          {showTypeSwitch ? (
            <View className="gap-2">
              <AppText role="label">
                {t('transactions.form.typeLabel')}
              </AppText>
              <SegmentedControl
                options={typeOptions}
                value={type}
                onChange={handleTypeChange}
                accessibilityLabel={t('transactions.form.typeLabel')}
                testID="transaction-type-control"
              />
            </View>
          ) : null}

          {isTransfer ? (
            <>
              <PickerTrigger
                label={accountTriggerLabel}
                value={selectedAccountText}
                placeholder={t('transactions.form.accountPlaceholder')}
                error={errors.accountId ? t(errors.accountId) : undefined}
                hint={
                  selectedAccount?.archived
                    ? t('transactions.form.archivedAccountHint')
                    : undefined
                }
                onPress={() => setAccountPickerOpen(true)}
                testID="transaction-from-account-trigger"
              />
              <PickerTrigger
                label={t('transactions.form.toAccountLabel')}
                value={selectedToAccountText}
                placeholder={t('transactions.form.accountPlaceholder')}
                error={errors.toAccountId ? t(errors.toAccountId) : undefined}
                hint={
                  selectedToAccount?.archived
                    ? t('transactions.form.archivedAccountHint')
                    : undefined
                }
                onPress={() => setToAccountPickerOpen(true)}
                testID="transaction-to-account-trigger"
              />
            </>
          ) : (
            <PickerTrigger
              label={accountTriggerLabel}
              value={selectedAccountText}
              placeholder={t('transactions.form.accountPlaceholder')}
              error={errors.accountId ? t(errors.accountId) : undefined}
              hint={
                selectedAccount?.archived
                  ? t('transactions.form.archivedAccountHint')
                  : undefined
              }
              onPress={() => setAccountPickerOpen(true)}
              testID="transaction-account-trigger"
            />
          )}

          {isCategoryType ? (
            <PickerTrigger
              label={t('transactions.form.categoryLabel')}
              value={selectedCategoryText}
              placeholder={t('transactions.form.categoryPlaceholder')}
              error={errors.categoryId ? t(errors.categoryId) : undefined}
              hint={
                selectedCategory?.archived
                  ? t('transactions.form.archivedCategoryHint')
                  : undefined
              }
              onPress={() => setCategoryPickerOpen(true)}
              testID="transaction-category-trigger"
            />
          ) : null}

          <PickerTrigger
            label={t('transactions.form.dateLabel')}
            value={formattedDate}
            error={errors.date ? t(errors.date) : undefined}
            onPress={() => setDatePickerOpen(true)}
            testID="transaction-date-trigger"
          />

          <TextField
            label={t('transactions.form.noteLabel')}
            placeholder={t('transactions.form.notePlaceholder')}
            value={note}
            onChangeText={handleNoteChange}
            error={errors.note ? t(errors.note) : undefined}
            helper={t('transactions.form.noteHelper')}
            multiline
            numberOfLines={4}
            autoCapitalize="sentences"
            inputClassName="min-h-20"
            testID="transaction-note-input"
          />
        </ScrollView>

        <GlassSurface
          tier="chrome"
          radius="none"
          variant="raised"
          sheen={false}
          className="gap-2 border-x-0 border-b-0 px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
          <Button
            onPress={() => {
              void handleSubmit();
            }}
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            testID="transaction-save-button"
            fullWidth>
            {t(
              mode === 'edit'
                ? 'transactions.form.saveChanges'
                : 'transactions.form.save'
            )}
          </Button>
          {mode === 'edit' && onDelete ? (
            <Button
              variant="destructive"
              onPress={onDelete}
              disabled={isSubmitting}
              testID="transaction-delete-button"
              fullWidth>
              {t('transactions.form.delete')}
            </Button>
          ) : null}
          {onCancel ? (
            <Button
              variant="secondary"
              onPress={onCancel}
              disabled={isSubmitting}
              testID="transaction-cancel-button"
              fullWidth>
              {t('common.cancel')}
            </Button>
          ) : null}
        </GlassSurface>
      </KeyboardAvoidingView>

      <PickerSheet
        visible={accountPickerOpen}
        onDismiss={() => setAccountPickerOpen(false)}
        title={t('transactions.form.pickAccountTitle')}
        options={accountOptions}
        selectedValue={accountPickerValue}
        onConfirm={handleAccountChange}
        testID="transaction-account-picker-sheet"
      />

      {isTransfer ? (
        <PickerSheet
          visible={toAccountPickerOpen}
          onDismiss={() => setToAccountPickerOpen(false)}
          title={t('transactions.form.pickAccountTitle')}
          options={toAccountOptions}
          selectedValue={toAccountPickerValue}
          onConfirm={handleToAccountChange}
          testID="transaction-to-account-picker-sheet"
        />
      ) : null}

      {isCategoryType ? (
        <PickerSheet
          visible={categoryPickerOpen}
          onDismiss={() => setCategoryPickerOpen(false)}
          title={t('transactions.form.pickCategoryTitle')}
          options={categoryOptions}
          selectedValue={categoryId || NO_CATEGORY_VALUE}
          onConfirm={(value) =>
            handleCategoryChange(value === NO_CATEGORY_VALUE ? '' : value)
          }
          testID="transaction-category-picker-sheet"
        />
      ) : null}

      <DatePickerSheet
        visible={datePickerOpen}
        onDismiss={() => setDatePickerOpen(false)}
        value={date}
        calendar={data.ledger.calendar}
        onConfirm={handleDateChange}
        title={t('transactions.form.datePickerTitle')}
        maximumDate={todayDateString()}
        testID="transaction-date-picker-sheet"
      />
    </View>
  );
}
