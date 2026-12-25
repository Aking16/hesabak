import { router } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { TransactionRow } from '@/components/ledger/transaction-row';
import { icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/states';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import type { LedgerData, Transaction } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

import { getDashboardTransactionDisplay } from '../helpers/dashboard-display';
import { DashboardSectionCard } from './dashboard-section-card';

export type DashboardRecentProps = {
  /** Full ledger slice for transfer-pair lookup, categories, jobs and accounts. */
  data: Pick<
    LedgerData,
    'accounts' | 'categories' | 'transactions' | 'jobs'
  >;
  recent: readonly Transaction[];
  /** Opens the quick-add sheet from the empty-state action. */
  onQuickAdd: () => void;
};

/**
 * Band 4 — the last 5 raw transactions of all types inside a glass section
 * card rendered through the shared `TransactionRow` and dashboard-owned display
 * mapper, plus two quiet links to the Expenses/Incomes tabs (no single "See
 * all") and the shared empty state with a quick-add action.
 */
export function DashboardRecent({
  data,
  recent,
  onQuickAdd,
}: DashboardRecentProps) {
  const { t, locale } = useI18n();
  const currencyDisplay =
    useOptionalAppearance()?.currencyDisplay ?? 'toman';

  return (
    <DashboardSectionCard
      testID="dashboard-recent"
      title={t('home.recent.title')}>
      {recent.length === 0 ? (
        <View testID="dashboard-recent-empty">
          <EmptyState
            compact
            icon={icon('tray', 'inbox')}
            tone="primary"
            title={t('home.recent.empty')}
            message={t('home.recent.emptyBody')}
            actionLabel={t('home.recent.emptyAction')}
            onAction={onQuickAdd}
          />
        </View>
      ) : (
        <View testID="dashboard-recent-rows" className="-mx-5">
          {recent.map((transaction, index) => {
            const display = getDashboardTransactionDisplay(
              data,
              transaction,
              locale,
              currencyDisplay,
              t
            );
            return (
              <Fragment key={transaction.id}>
                {index > 0 ? (
                  <View className="ms-4 h-px bg-hairline" />
                ) : null}
                <TransactionRow
                  id={transaction.id}
                  {...display}
                  onPress={() => {
                    router.push({
                      pathname: '/transactions/[id]',
                      params: { id: transaction.id },
                    });
                  }}
                />
              </Fragment>
            );
          })}
        </View>
      )}

      <View
        testID="dashboard-recent-links"
        className="flex-row flex-wrap items-center gap-4 border-t border-hairline pt-1">
        <Pressable
          testID="dashboard-recent-expenses"
          accessibilityRole="link"
          accessibilityLabel={t('home.recent.expenses')}
          onPress={() => {
            router.push('/expenses');
          }}
          className="min-h-11 min-w-11 items-center justify-center px-2 active:opacity-70">
          <AppText role="label" tone="primary">
            {t('home.recent.expenses')}
          </AppText>
        </Pressable>
        <Pressable
          testID="dashboard-recent-incomes"
          accessibilityRole="link"
          accessibilityLabel={t('home.recent.incomes')}
          onPress={() => {
            router.push('/incomes');
          }}
          className="min-h-11 min-w-11 items-center justify-center px-2 active:opacity-70">
          <AppText role="label" tone="primary">
            {t('home.recent.incomes')}
          </AppText>
        </Pressable>
      </View>
    </DashboardSectionCard>
  );
}
