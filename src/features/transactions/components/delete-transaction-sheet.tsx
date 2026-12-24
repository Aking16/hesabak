import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type {
  FinanceErrorCode,
  FinanceResult,
  Transaction,
} from '@/lib/finance/types';
import { useI18n, type TranslationKey } from '@/lib/i18n';

export type DeleteTransactionSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  transaction: Transaction;
  onConfirm: () => Promise<FinanceResult<unknown>>;
  onDeleted: () => void;
};

/**
 * Picks the confirmation copy that describes this transaction's side effects
 * (transfer pair, recurring rule revert, hourly income logs, salary memory).
 */
export function getTransactionDeleteMessageKey(
  transaction: Transaction
): TranslationKey {
  if (transaction.type === 'transfer') {
    return 'transactions.form.deleteConfirmTransfer';
  }
  if (transaction.type === 'expense' && transaction.recurringId !== null) {
    return 'transactions.form.deleteConfirmRecurring';
  }
  if (transaction.type === 'debt_payment') {
    return 'transactions.form.deleteConfirmRecurring';
  }
  if (transaction.type === 'income') {
    if (transaction.recurringId !== null) {
      return 'transactions.form.deleteConfirmRecurring';
    }
    if (transaction.hourLogId !== null) {
      return 'transactions.form.deleteConfirmHourly';
    }
    if (transaction.jobId !== null) {
      return 'transactions.form.deleteConfirmSalary';
    }
  }
  return 'transactions.form.deleteConfirmMessage';
}

export function DeleteTransactionSheet({
  visible,
  onDismiss,
  transaction,
  onConfirm,
  onDeleted,
}: DeleteTransactionSheetProps) {
  const { t } = useI18n();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<FinanceErrorCode | null>(null);
  const submittingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  function handleDismiss() {
    if (isSubmitting) return;
    setError(null);
    onDismiss();
  }

  async function handleConfirm() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await onConfirm();
      if (!mountedRef.current) return;
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onDeleted();
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) setIsSubmitting(false);
    }
  }

  return (
    <AppBottomSheet
      visible={visible}
      onDismiss={handleDismiss}
      title={t('transactions.form.deleteConfirmTitle')}
      testID="transaction-delete-sheet">
      {visible ? (
        <View className="gap-3">
          <AppText role="body" tone="muted">
            {t(getTransactionDeleteMessageKey(transaction))}
          </AppText>

          {error ? (
            <AppText
              role="label"
              tone="expense"
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              testID="transaction-delete-error">
              {t(getFinanceErrorKey(error))}
            </AppText>
          ) : null}

          <View className="gap-2 pt-1">
            <Button
              variant="destructive"
              onPress={() => {
                void handleConfirm();
              }}
              loading={isSubmitting}
              disabled={isSubmitting}
              accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
              testID="transaction-delete-confirm"
              fullWidth>
              {t('transactions.form.deleteConfirm')}
            </Button>
            <Button
              variant="secondary"
              onPress={handleDismiss}
              disabled={isSubmitting}
              testID="transaction-delete-cancel"
              fullWidth>
              {t('common.cancel')}
            </Button>
          </View>
        </View>
      ) : null}
    </AppBottomSheet>
  );
}
