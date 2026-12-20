import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type {
  FinanceErrorCode,
  FinanceResult,
  Job,
  RecurringRule,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

export type AccountArchiveSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  boundRules: readonly RecurringRule[];
  boundJobs: readonly Job[];
  onConfirm: () => Promise<FinanceResult<unknown>>;
  onArchived: () => void;
};

function joinNames(names: readonly string[], separator: string): string {
  return names.join(separator);
}

export function AccountArchiveSheet({
  visible,
  onDismiss,
  boundRules,
  boundJobs,
  onConfirm,
  onArchived,
}: AccountArchiveSheetProps) {
  const { t, locale } = useI18n();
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

  const separator = locale === 'fa' ? '، ' : ', ';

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
      onArchived();
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) setIsSubmitting(false);
    }
  }

  return (
    <AppBottomSheet
      visible={visible}
      onDismiss={handleDismiss}
      title={t('accounts.archive.confirmTitle')}
      testID="account-archive-sheet">
      {visible ? (
        <View className="gap-3">
        <AppText role="body" tone="muted">
          {t('accounts.archive.confirmMessage')}
        </AppText>

        {boundRules.length > 0 ? (
          <AppText role="body" tone="warning" testID="account-archive-bound-rules">
            {t('accounts.archive.boundRules', {
              items: joinNames(
                boundRules.map((rule) => rule.title),
                separator
              ),
            })}
          </AppText>
        ) : null}

        {boundJobs.length > 0 ? (
          <AppText role="body" tone="warning" testID="account-archive-bound-jobs">
            {t('accounts.archive.boundJobs', {
              items: joinNames(
                boundJobs.map((job) => job.title),
                separator
              ),
            })}
          </AppText>
        ) : null}

        {error ? (
          <AppText
            role="label"
            tone="expense"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID="account-archive-error">
            {t(getFinanceErrorKey(error))}
          </AppText>
        ) : null}

        <View className="gap-2 pt-1">
          <Button
            onPress={() => {
              void handleConfirm();
            }}
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            testID="account-archive-confirm"
            fullWidth>
            {t('accounts.archive.confirm')}
          </Button>
          <Button
            variant="secondary"
            onPress={handleDismiss}
            disabled={isSubmitting}
            testID="account-archive-cancel"
            fullWidth>
            {t('common.cancel')}
          </Button>
        </View>
        </View>
      ) : null}
    </AppBottomSheet>
  );
}
