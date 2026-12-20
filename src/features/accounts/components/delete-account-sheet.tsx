import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type {
  FinanceErrorCode,
  FinanceResult,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

export type AccountDeleteSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  onConfirm: () => Promise<FinanceResult<unknown>>;
  onDeleted: () => void;
};

export function AccountDeleteSheet({
  visible,
  onDismiss,
  onConfirm,
  onDeleted,
}: AccountDeleteSheetProps) {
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
      title={t('accounts.delete.confirmTitle')}
      testID="account-delete-sheet">
      {visible ? (
        <View className="gap-3">
        <AppText role="body" tone="muted">
          {t('accounts.delete.confirmMessage')}
        </AppText>

        {error ? (
          <AppText
            role="label"
            tone="expense"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID="account-delete-error">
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
            testID="account-delete-confirm"
            fullWidth>
            {t('accounts.delete.confirm')}
          </Button>
          <Button
            variant="secondary"
            onPress={handleDismiss}
            disabled={isSubmitting}
            testID="account-delete-cancel"
            fullWidth>
            {t('common.cancel')}
          </Button>
        </View>
        </View>
      ) : null}
    </AppBottomSheet>
  );
}
