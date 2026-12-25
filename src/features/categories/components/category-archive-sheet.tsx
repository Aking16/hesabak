import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { getCategoryDisplayName } from '@/components/ledger/category-meta';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type { CategoryUsage } from '@/lib/finance/selectors';
import type {
  Category,
  FinanceErrorCode,
  FinanceResult,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

export type CategoryArchiveSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  category: Category | null;
  usage: CategoryUsage | null;
  onConfirm: () => Promise<FinanceResult<unknown>>;
  onArchived: () => void;
};

export function CategoryArchiveSheet({
  visible,
  onDismiss,
  category,
  usage,
  onConfirm,
  onArchived,
}: CategoryArchiveSheetProps) {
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
      onArchived();
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) setIsSubmitting(false);
    }
  }

  const displayName = category ? getCategoryDisplayName(category, t) : '';

  return (
    <AppBottomSheet
      visible={visible}
      onDismiss={handleDismiss}
      title={t('categories.archive.confirmTitle')}
      testID="category-archive-sheet">
      {visible ? (
        <View className="gap-3">
          {displayName ? (
            <AppText role="heading" testID="category-archive-name">
              {displayName}
            </AppText>
          ) : null}
          <AppText role="body" tone="muted">
            {t('categories.archive.confirmMessage')}
          </AppText>
          <AppText role="caption" tone="muted">
            {t('categories.archive.historyNote')}
          </AppText>

          {usage ? (
            <View className="gap-1 rounded-control bg-surface-sunken p-3">
              {usage.transactionCount > 0 ? (
                <AppText role="caption">
                  {t('categories.usage.transactionCount', {
                    count: usage.transactionCount,
                  })}
                </AppText>
              ) : null}
              {usage.activeBudgetCount > 0 ? (
                <AppText role="caption">
                  {t('categories.usage.activeBudgets', {
                    count: usage.activeBudgetCount,
                  })}
                </AppText>
              ) : null}
              {usage.activeRuleCount > 0 ? (
                <AppText role="caption">
                  {t('categories.usage.activeRules', {
                    count: usage.activeRuleCount,
                  })}
                </AppText>
              ) : null}
              {usage.activeJobCount > 0 ? (
                <AppText role="caption">
                  {t('categories.usage.activeJobs', {
                    count: usage.activeJobCount,
                  })}
                </AppText>
              ) : null}
            </View>
          ) : null}

          {error ? (
            <AppText
              role="label"
              tone="expense"
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              testID="category-archive-error">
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
              testID="category-archive-confirm"
              fullWidth>
              {t('categories.archive.confirm')}
            </Button>
            <Button
              variant="secondary"
              onPress={handleDismiss}
              disabled={isSubmitting}
              testID="category-archive-cancel"
              fullWidth>
              {t('common.cancel')}
            </Button>
          </View>
        </View>
      ) : null}
    </AppBottomSheet>
  );
}
