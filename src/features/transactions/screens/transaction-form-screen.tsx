import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { DeleteTransactionSheet } from '@/features/transactions/components/delete-transaction-sheet';
import { TransactionForm } from '@/features/transactions/components/transaction-form';
import { useTransactionCommands } from '@/features/transactions/hooks/use-transaction-commands';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useLedger } from '@/lib/finance/ledger-context';
import type { TransactionInputType } from '@/lib/finance/schemas';
import type {
  CreateTransactionInput,
  FinanceResult,
  LedgerData,
  Transaction,
} from '@/lib/finance/types';
import { useI18n, type TranslationKey } from '@/lib/i18n';

export type TransactionFormScreenProps = {
  mode: 'create' | 'edit';
  /** Initial type for create mode; ignored on edit (the stored type wins). */
  kind?: TransactionInputType;
  /** Only the generic Quick add flow may switch type before saving. */
  allowTypeSwitch?: boolean;
  transactionId?: string;
};

const CREATE_TOAST_KEYS: Record<
  CreateTransactionInput['type'],
  TranslationKey
> = {
  expense: 'transactions.form.savedExpense',
  income: 'transactions.form.savedIncome',
  transfer: 'transactions.form.savedTransfer',
  adjustment: 'transactions.form.savedAdjustment',
};

function resolveTitleKey(
  mode: 'create' | 'edit',
  kind?: TransactionInputType
): TranslationKey {
  if (mode === 'edit') return 'transactions.form.titleEdit';
  if (kind) return `transactions.form.title${kind[0].toUpperCase()}${kind.slice(1)}` as TranslationKey;
  return 'transactions.form.titleNew';
}

export function TransactionFormScreen({
  mode,
  kind,
  allowTypeSwitch = false,
  transactionId,
}: TransactionFormScreenProps) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { data, status, error, reload } = useLedger();
  const { saveTransaction, updateTransaction, deleteTransaction } =
    useTransactionCommands();
  const { showToast } = useToast();
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [deleted, setDeleted] = useState(false);

  if (status === 'loading') {
    return (
      <View
        testID="transaction-form-loading"
        accessibilityLabel={t('common.loading')}
        className="flex-1 gap-4 bg-background p-4">
        <AppText role="label" tone="muted">
          {t('common.loading')}
        </AppText>
        <Skeleton height={56} radius="control" />
        <Skeleton height={44} radius="control" />
        <Skeleton height={44} radius="control" />
        <Skeleton height={44} radius="control" />
        <Skeleton height={88} radius="control" />
      </View>
    );
  }

  if (status === 'error' || (status === 'ready' && error) || !data) {
    return (
      <View
        testID="transaction-form-screen"
        className="flex-1 justify-center bg-background">
        <ErrorState
          message={t(getFinanceErrorKey(error ?? 'read_failed'))}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void reload();
          }}
        />
      </View>
    );
  }

  const existing =
    mode === 'edit' && transactionId
      ? (data.transactions.find((item) => item.id === transactionId) ?? null)
      : null;

  if (deleted) return null;

  // Keep the edit screen mounted with the captured target while deletion is
  // pending: the ledger removes the row before the sheet's await resumes.
  if (
    !deleteTarget &&
    mode === 'edit' &&
    (!existing || existing.type === 'debt_payment')
  ) {
    const errorKey: TranslationKey = existing
      ? 'finance.error.transaction_type_mismatch'
      : 'finance.error.transaction_not_found';
    return (
      <View
        testID="transaction-form-screen"
        className="flex-1 bg-background px-4"
        style={{
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: Math.max(insets.bottom, 16),
        }}>
        <View className="flex-1 items-center justify-center gap-4">
          <AppText
            role="heading"
            tone="expense"
            align="center"
            accessibilityRole="alert"
            testID="transaction-form-missing">
            {t(errorKey)}
          </AppText>
          <Button
            variant="secondary"
            onPress={() => router.back()}
            testID="transaction-form-back">
            {t('common.back')}
          </Button>
        </View>
      </View>
    );
  }

  async function handleSubmit(
    input: CreateTransactionInput
  ): Promise<FinanceResult<LedgerData>> {
    if (mode === 'edit') {
      if (!existing) {
        return { ok: false, error: 'transaction_not_found' };
      }
      return updateTransaction(existing.id, input);
    }
    return saveTransaction(input);
  }

  function handleSuccess(input: CreateTransactionInput) {
    if (mode === 'edit') {
      showToast(t('transactions.form.updated'), { tone: 'success' });
    } else {
      showToast(t(CREATE_TOAST_KEYS[input.type]), { tone: 'success' });
    }
    router.back();
  }

  async function handleDeleteConfirm(): Promise<FinanceResult<unknown>> {
    if (!deleteTarget) {
      return { ok: false, error: 'transaction_not_found' };
    }
    return deleteTransaction(deleteTarget.id);
  }

  function handleDeleted() {
    setDeleteVisible(false);
    setDeleteTarget(null);
    setDeleted(true);
    showToast(t('transactions.form.deleted'), { tone: 'success' });
    router.back();
  }

  function handleDeleteDismiss() {
    setDeleteVisible(false);
    setDeleteTarget(null);
  }

  function handleDeleteOpen() {
    if (!existing) return;
    setDeleteTarget(existing);
    setDeleteVisible(true);
  }

  const titleKey = resolveTitleKey(mode, kind);
  const isIos = Platform.OS === 'ios';

  return (
    <GlassCanvas
      testID="transaction-form-screen"
      style={isIos ? undefined : { paddingTop: Math.max(insets.top, 16) }}>
      {!isIos ? (
        <View className="flex-row items-center justify-between gap-3 px-4 pb-2">
          <AppText role="heading" accessibilityRole="header" className="flex-1">
            {t(titleKey)}
          </AppText>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => router.back()}
            testID="transaction-close-button">
            {t('common.close')}
          </Button>
        </View>
      ) : null}

      <TransactionForm
        mode={mode}
        initialType={kind}
        allowTypeSwitch={mode === 'create' && allowTypeSwitch}
        transaction={existing}
        data={data}
        onSubmit={handleSubmit}
        onSuccess={handleSuccess}
        onCancel={() => router.back()}
        onDelete={mode === 'edit' ? handleDeleteOpen : undefined}
      />

      {mode === 'edit' && deleteTarget ? (
        <DeleteTransactionSheet
          visible={deleteVisible}
          onDismiss={handleDeleteDismiss}
          transaction={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onDeleted={handleDeleted}
        />
      ) : null}
    </GlassCanvas>
  );
}
