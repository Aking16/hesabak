import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppIcon, IconTile, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { useToast } from '@/components/ui/toast';
import {
  getCategoryDisplayName,
  getCategoryIconName,
} from '@/features/categories/components/category-meta';
import { useTransactionForm } from '@/features/transactions/hooks/use-transaction-form';
import { useLedger } from '@/lib/finance/ledger-context';
import type { TransactionInputType } from '@/lib/finance/schemas';
import type {
  Account,
  CreateTransactionInput,
  LedgerData,
} from '@/lib/finance/types';
import { useI18n, useT, type TranslationKey } from '@/lib/i18n';

export type QuickAddKind = 'expense' | 'income' | 'transfer';

export type QuickAddSheetProps = {
  visible: boolean;
  onDismiss: () => void;
};

const BACKSPACE_ICON = icon('delete.left', 'backspace');
const EMPTY_ACCOUNTS_ICON = icon('banknote.fill', 'payments');

type KeypadKey =
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '00'
  | '0'
  | 'backspace';

const KEYPAD_ROWS: readonly (readonly KeypadKey[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', 'backspace'],
];

/** Amount cap in digits; the repository still owns authoritative validation. */
const KEYPAD_MAX_DIGITS = 12;

const QUICK_LOG_TYPES: readonly TransactionInputType[] = [
  'expense',
  'income',
  'transfer',
];

const QUICK_LOG_TYPE_LABEL_KEYS: Record<
  QuickAddKind,
  TranslationKey
> = {
  expense: 'common.expense',
  income: 'common.income',
  transfer: 'common.transfer',
};

type LocalErrors = {
  amount?: TranslationKey;
  account?: TranslationKey;
  toAccount?: TranslationKey;
  category?: TranslationKey;
};

function isQuickLogKind(type: TransactionInputType): type is QuickAddKind {
  return type === 'expense' || type === 'income' || type === 'transfer';
}

function sortAccounts(accounts: Account[]): Account[] {
  return accounts.slice().sort((first, second) => first.sortOrder - second.sortOrder);
}

/**
 * In-sheet quick-log keypad. The form body mounts only while the sheet is
 * visible so reopening always starts from a clean draft.
 */
export function QuickAddSheet({ visible, onDismiss }: QuickAddSheetProps) {
  const t = useT();

  return (
    <AppBottomSheet
      visible={visible}
      onDismiss={onDismiss}
      title={t('quickLog.title')}
      contentPadding={{ top: 12, bottom: 24, left: 0, right: 0 }}
      testID="quick-add-sheet">
      {visible ? <QuickAddSheetContent onDismiss={onDismiss} /> : null}
    </AppBottomSheet>
  );
}

function QuickAddSheetContent({ onDismiss }: { onDismiss: () => void }) {
  const { data } = useLedger();
  const { t } = useI18n();

  if (!data) {
    return (
      <EmptyState
        icon={EMPTY_ACCOUNTS_ICON}
        message={t('transactions.form.noAccountsBody')}
      />
    );
  }

  return <QuickLogForm data={data} onDismiss={onDismiss} />;
}

function QuickLogForm({
  data,
  onDismiss,
}: {
  data: LedgerData;
  onDismiss: () => void;
}) {
  const { t, formatCurrency, formatNumber } = useI18n();
  const { saveTransaction } = useLedger();
  const { showToast } = useToast();
  const [localErrors, setLocalErrors] = useState<LocalErrors>({});

  const {
    type,
    amountText,
    accountId,
    toAccountId,
    categoryId,
    note,
    errors,
    formError,
    isSubmitting,
    handleTypeChange,
    handleAmountChange,
    handleAccountChange,
    handleToAccountChange,
    handleCategoryChange,
    handleNoteChange,
    handleSubmit,
  } = useTransactionForm({
    mode: 'create',
    initialType: 'expense',
    data,
    onSubmit: (input) => saveTransaction(input),
    onSuccess: (input) => {
      showToast(t(savedToastKey(input)), { tone: 'success' });
      onDismiss();
    },
  });

  const isTransfer = type === 'transfer';
  const isCategoryType = type === 'expense' || type === 'income';
  const activeAccounts = sortAccounts(data.accounts.filter((account) => !account.archived));
  const categories = isCategoryType
    ? data.categories
        .filter((category) => !category.archived && category.kind === type)
        .slice()
        .sort((first, second) => first.sortOrder - second.sortOrder)
    : [];

  const typeOptions = QUICK_LOG_TYPES.map((value) => ({
    value,
    label: t(QUICK_LOG_TYPE_LABEL_KEYS[value as QuickAddKind]),
    testID: `quick-log-type-${value}`,
  }));

  const parsedAmount = amountText === '' ? 0 : Number(amountText);
  const displayAmount = formatCurrency(
    Number.isFinite(parsedAmount) ? parsedAmount : 0
  );

  const amountError = localErrors.amount ?? errors.amount;
  const accountError = localErrors.account ?? errors.accountId;
  const toAccountError = localErrors.toAccount ?? errors.toAccountId;
  const categoryError = localErrors.category ?? errors.categoryId;

  function clearLocalError(field: keyof LocalErrors) {
    setLocalErrors((current) => ({ ...current, [field]: undefined }));
  }

  function keypadLabel(key: KeypadKey): string {
    if (key === 'backspace') return t('quickLog.keypad.backspace');
    if (key === '00') return `${formatNumber(0)}${formatNumber(0)}`;
    return formatNumber(Number(key));
  }

  function handleTypePress(next: TransactionInputType) {
    if (next === type) return;
    setLocalErrors({});
    handleTypeChange(next);
  }

  function handleAccountPress(nextAccountId: string, target: 'from' | 'to') {
    if (target === 'from') {
      clearLocalError('account');
      handleAccountChange(nextAccountId);
    } else {
      clearLocalError('toAccount');
      handleToAccountChange(nextAccountId);
    }
  }

  function handleCategoryPress(nextCategoryId: string) {
    clearLocalError('category');
    handleCategoryChange(nextCategoryId);
  }

  function handleKeypadPress(key: KeypadKey) {
    if (isSubmitting) return;
    clearLocalError('amount');

    if (key === 'backspace') {
      handleAmountChange(amountText.slice(0, -1));
      return;
    }

    if (amountText === '' && (key === '0' || key === '00')) return;
    const next = `${amountText}${key}`;
    if (next.length > KEYPAD_MAX_DIGITS) return;
    handleAmountChange(next);
  }

  function handleClearAmount() {
    if (isSubmitting) return;
    clearLocalError('amount');
    handleAmountChange('');
  }

  function handleSave() {
    if (isSubmitting) return;
    const nextErrors: LocalErrors = {};

    if (amountText.trim() === '') {
      nextErrors.amount = 'quickLog.amountRequired';
    }

    if (isTransfer) {
      if (accountId === '') nextErrors.account = 'quickLog.accountRequired';
      if (toAccountId === '') nextErrors.toAccount = 'quickLog.toAccountRequired';
    } else if (accountId === '') {
      nextErrors.account = 'quickLog.accountRequired';
    }

    if (isCategoryType && categoryId === '') {
      nextErrors.category = 'quickLog.categoryRequired';
    }

    setLocalErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    void handleSubmit();
  }

  if (activeAccounts.length === 0) {
    return (
      <EmptyState
        icon={EMPTY_ACCOUNTS_ICON}
        title={t('transactions.form.noAccountsTitle')}
        message={t('transactions.form.noAccountsBody')}
      />
    );
  }

  return (
    <ScrollView
      className="max-h-[640px]"
      contentContainerClassName="gap-4 pb-2"
      keyboardShouldPersistTaps="handled"
      testID="quick-log-scroll">
      {formError ? (
        <AppText
          role="label"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="quick-log-form-error">
          {t(formError)}
        </AppText>
      ) : null}

      <SegmentedControl
        options={typeOptions}
        value={isQuickLogKind(type) ? type : 'expense'}
        onChange={handleTypePress}
        accessibilityLabel={t('transactions.form.typeLabel')}
        testID="quick-log-type-control"
      />

      <View className="gap-1">
        <View className="flex-row items-center justify-between gap-2">
          <AppText role="label" tone="muted">
            {t('quickLog.amount')}
          </AppText>
          <Pressable
            onPress={handleClearAmount}
            accessibilityRole="button"
            accessibilityLabel={t('quickLog.keypad.clear')}
            disabled={isSubmitting}
            testID="quick-log-clear-button"
            className="min-h-11 items-center justify-center rounded-chip px-3 active:bg-surface-sunken">
            <AppText role="label" tone="muted">
              {t('quickLog.keypad.clear')}
            </AppText>
          </Pressable>
        </View>
        <View className="min-h-14 items-center justify-center rounded-control border border-border-strong bg-surface-sunken px-3 py-2">
          <AppText
            role="title"
            tabular
            numberOfLines={1}
            adjustsFontSizeToFit
            testID="quick-log-amount-display">
            {displayAmount}
          </AppText>
        </View>
        {amountError ? (
          <AppText
            role="caption"
            tone="expense"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID="quick-log-amount-error">
            {t(amountError)}
          </AppText>
        ) : null}
      </View>

      <View className="gap-2" testID="quick-log-keypad">
        {KEYPAD_ROWS.map((row) => (
          <View key={row.join('-')} className="flex-row gap-2">
            {row.map((key) => (
              <Pressable
                key={key}
                onPress={() => handleKeypadPress(key)}
                accessibilityRole="button"
                accessibilityLabel={keypadLabel(key)}
                disabled={isSubmitting}
                testID={`quick-log-key-${key}`}
                className="min-h-12 flex-1 items-center justify-center rounded-control border border-border bg-surface active:bg-surface-sunken">
                {key === 'backspace' ? (
                  <AppIcon
                    name={BACKSPACE_ICON}
                    size={20}
                    tone="muted"
                    mirrorInRtl
                  />
                ) : (
                  <AppText role="heading" tabular>
                    {keypadLabel(key)}
                  </AppText>
                )}
              </Pressable>
            ))}
          </View>
        ))}
      </View>

      <View className="gap-2">
        <AppText role="label">
          {t(isTransfer ? 'quickLog.fromAccount' : 'quickLog.account')}
        </AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2"
          testID="quick-log-account-chips">
          {activeAccounts.map((account) => (
            <Chip
              key={account.id}
              label={account.name}
              selected={accountId === account.id}
              onPress={() => handleAccountPress(account.id, 'from')}
              testID={`quick-log-account-${account.id}`}
            />
          ))}
        </ScrollView>
        {accountError ? (
          <AppText
            role="caption"
            tone="expense"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID="quick-log-account-error">
            {t(accountError)}
          </AppText>
        ) : null}
      </View>

      {isTransfer ? (
        <View className="gap-2">
          <AppText role="label">{t('quickLog.toAccount')}</AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
            testID="quick-log-to-account-chips">
            {activeAccounts.map((account) => (
              <Chip
                key={account.id}
                label={account.name}
                selected={toAccountId === account.id}
                onPress={() => handleAccountPress(account.id, 'to')}
                testID={`quick-log-to-account-${account.id}`}
              />
            ))}
          </ScrollView>
          {toAccountError ? (
            <AppText
              role="caption"
              tone="expense"
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              testID="quick-log-to-account-error">
              {t(toAccountError)}
            </AppText>
          ) : null}
        </View>
      ) : null}

      {isCategoryType ? (
        <View className="gap-2" testID="quick-log-category-grid">
          <AppText role="label">{t('quickLog.category')}</AppText>
          {categories.length === 0 ? (
            <AppText role="caption" tone="muted">
              {t('quickLog.noCategories')}
            </AppText>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {categories.map((category) => {
                const name = getCategoryDisplayName(category, t);
                const selected = categoryId === category.id;
                return (
                  <Pressable
                    key={category.id}
                    onPress={() => handleCategoryPress(category.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={name}
                    disabled={isSubmitting}
                    testID={`quick-log-category-${category.id}`}
                    className={[
                      'min-h-20 w-[23%] items-center justify-center gap-1 rounded-control border p-2',
                      selected
                        ? 'border-primary bg-primary-soft'
                        : 'border-border-strong bg-surface',
                    ].join(' ')}>
                    <IconTile
                      icon={getCategoryIconName(category.icon)}
                      tone={selected ? 'primary' : 'neutral'}
                      size="sm"
                    />
                    <AppText
                      role="caption"
                      tone={selected ? 'primary' : 'default'}
                      numberOfLines={1}>
                      {name}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
          {categoryError ? (
            <AppText
              role="caption"
              tone="expense"
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              testID="quick-log-category-error">
              {t(categoryError)}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <TextField
        label={t('quickLog.note')}
        placeholder={t('quickLog.notePlaceholder')}
        value={note}
        onChangeText={handleNoteChange}
        error={errors.note ? t(errors.note) : undefined}
        autoCapitalize="sentences"
        maxLength={280}
        testID="quick-log-note-input"
      />

      <Button
        onPress={handleSave}
        loading={isSubmitting}
        disabled={isSubmitting}
        testID="quick-log-save-button"
        fullWidth>
        {t('common.save')}
      </Button>
    </ScrollView>
  );
}

function savedToastKey(input: CreateTransactionInput): TranslationKey {
  if (input.type === 'income') return 'transactions.form.savedIncome';
  if (input.type === 'transfer') return 'transactions.form.savedTransfer';
  if (input.type === 'adjustment') return 'transactions.form.savedAdjustment';
  return 'transactions.form.savedExpense';
}
