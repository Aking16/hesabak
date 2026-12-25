import { router, Stack } from 'expo-router';
import { useMemo } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  SectionList,
  View,
} from 'react-native';

import { QuickAddFab } from '@/components/shell/quick-add-fab';
import { AmountText } from '@/components/ui/amount-text';
import { icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { IconButton } from '@/components/ui/icon-button';
import { PeriodSwitcher } from '@/components/ui/period-switcher';
import {
  EmptyState,
  ErrorState,
  Skeleton,
} from '@/components/ui/states';
import { TransactionDayHeader } from '@/components/ui/transaction-day-header';
import {
  getCategoryDisplayName,
} from '@/features/categories/components/category-meta';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type {
  TransactionListItem,
  TransactionListKind,
} from '@/lib/finance/selectors';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

import { FilterSheet, type FilterSheetOption } from '../components/filter-sheet';
import { TransactionRow } from '../components/transaction-row';
import { useTransactionList } from '../hooks/use-transaction-list';
import {
  formatDayHeaderAccessibilityLabel,
  formatDayLabel,
  formatPeriodLabel,
  getTransactionRowDisplay,
  type TransactionListPeriod,
} from '../transaction-display';

export type TransactionListScreenProps = {
  kind: TransactionListKind;
};

type TransactionListSectionData = {
  date: string;
  total: number;
  data: TransactionListItem[];
};

const EMPTY_LIST = { sections: [], total: 0, count: 0 };

function LoadingSkeleton({ loadingLabel }: { loadingLabel: string }) {
  return (
    <ScrollView
      testID="transaction-list-loading"
      accessibilityLabel={loadingLabel}
      className="flex-1"
      contentContainerClassName="gap-4 p-4">
      <Skeleton height={44} radius="control" />
      <Skeleton height={48} radius="control" />
      <View className="gap-3">
        <View className="flex-row items-center justify-between gap-3 py-1">
          <Skeleton width="38%" height={18} />
          <Skeleton width={76} height={18} />
        </View>
        {[0, 1, 2].map((row) => (
          <View key={row} className="flex-row items-center gap-3 py-2">
            <Skeleton width={40} height={40} radius="chip" />
            <View className="flex-1 gap-2">
              <Skeleton width="55%" height={14} />
              <Skeleton width="35%" height={12} />
            </View>
            <Skeleton width={72} height={16} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/**
 * Shared Expenses / Incomes tab list: period switcher with prev/next,
 * account/category filter sheet with removable chips, filtered total band,
 * day-grouped sticky headers and shared rows, empty/loading/error states,
 * pull-to-refresh, and platform quick-add (iOS header +, Android FAB).
 */
export function TransactionListScreen({ kind }: TransactionListScreenProps) {
  const { locale, digits, t, formatNumber } = useI18n();
  const currencyDisplay = useOptionalAppearance()?.currencyDisplay ?? 'toman';
  const colors = useTheme();
  const ledger = useTransactionList({ kind });

  const {
    data,
    status,
    error,
    reload,
    calendar,
    today,
    period,
    list,
    hasAnyKindTransactions,
    filterOptions,
    filters,
    activeFilterCount,
    hasActiveFilters,
    filterOpen,
    openFilters,
    closeFilters,
    applyFilters,
    clearFilters,
    removeAccountFilter,
    removeCategoryFilter,
    refreshing,
    refresh,
  } = ledger;

  const addLabel = t(
    kind === 'expense' ? 'transactions.addExpense' : 'transactions.addIncome'
  );
  const amountKind = kind === 'income' ? 'income' : ('expense' as const);

  const handleAdd = useMemo(
    () => () => {
      router.push({
        pathname: '/transactions/new',
        params: { kind: kind === 'expense' ? 'expense' : 'income' },
      });
    },
    [kind]
  );

  const periodOptions = useMemo(
    () =>
      [
        {
          value: 'day' as const,
          label: t('transactions.period.day'),
          testID: 'transaction-period-day',
        },
        {
          value: 'week' as const,
          label: t('transactions.period.week'),
          testID: 'transaction-period-week',
        },
        {
          value: 'month' as const,
          label: t('transactions.period.month'),
          testID: 'transaction-period-month',
        },
      ] satisfies readonly {
        value: TransactionListPeriod;
        label: string;
        testID: string;
      }[],
    [t]
  );

  const accountOptions = useMemo<FilterSheetOption[]>(() => {
    const options = filterOptions?.accounts ?? [];
    return [
      { id: null, label: t('transactions.filters.allAccounts') },
      ...options.map((account) => ({
        id: account.id,
        label: account.name,
        archived: account.archived,
      })),
    ];
  }, [filterOptions, t]);

  const categoryOptions = useMemo<FilterSheetOption[]>(() => {
    const options = filterOptions?.categories ?? [];
    return [
      { id: null, label: t('transactions.filters.allCategories') },
      ...options.map((category) => ({
        id: category.id,
        label: getCategoryDisplayName(category, t),
        archived: category.archived,
      })),
    ];
  }, [filterOptions, t]);

  const accountFilterLabel = useMemo(() => {
    if (filters.accountId === null) return null;
    return (
      data?.accounts.find((account) => account.id === filters.accountId)?.name ??
      filters.accountId
    );
  }, [data, filters.accountId]);

  const categoryFilterLabel = useMemo(() => {
    if (filters.categoryId === null) return null;
    const category = data?.categories.find(
      (item) => item.id === filters.categoryId
    );
    return category
      ? getCategoryDisplayName(category, t)
      : filters.categoryId;
  }, [data, filters.categoryId, t]);

  const sections = useMemo<TransactionListSectionData[]>(() => {
    if (!list) return [];
    return list.sections.map((section) => ({
      date: section.date,
      total: section.total,
      data: section.items,
    }));
  }, [list]);

  const periodLabel = formatPeriodLabel(
    ledger.anchorDate,
    period,
    calendar,
    locale,
    t,
    today,
    digits
  );

  const filterButtonLabel =
    activeFilterCount > 0
      ? t('transactions.filters.openActive', {
          count: formatNumber(activeFilterCount),
        })
      : t('transactions.filters.open');

  const showIosHeaderButton = Platform.OS === 'ios';
  const showAndroidFab = Platform.OS === 'android';

  let content: React.ReactNode;

  if (!data) {
    if (status === 'loading') {
      content = <LoadingSkeleton loadingLabel={t('common.loading')} />;
    } else {
      content = (
        <View className="flex-1 justify-center">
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
  } else {
    const hasLoadError = status === 'error' || Boolean(error);
    const safeList = list ?? EMPTY_LIST;
    const neverRecorded = !hasAnyKindTransactions;
    const emptyTitle = neverRecorded
      ? t(
          kind === 'expense'
            ? 'transactions.empty.expenseTitle'
            : 'transactions.empty.incomeTitle'
        )
      : t(
          kind === 'expense'
            ? 'transactions.empty.filteredExpenseTitle'
            : 'transactions.empty.filteredIncomeTitle'
        );
    const emptyBody = neverRecorded
      ? t(
          kind === 'expense'
            ? 'transactions.empty.expenseBody'
            : 'transactions.empty.incomeBody'
        )
      : t(
          kind === 'expense'
            ? 'transactions.empty.filteredExpenseBody'
            : 'transactions.empty.filteredIncomeBody'
        );
    const emptyAction = neverRecorded
      ? { actionLabel: addLabel, onAction: handleAdd }
      : hasActiveFilters
        ? {
            actionLabel: t('transactions.empty.clearFilters'),
            onAction: clearFilters,
          }
        : {};

    const totalLabel =
      activeFilterCount > 0
        ? t('transactions.total.filtered')
        : kind === 'expense'
          ? t('transactions.total.expense')
          : t('transactions.total.income');

    const header = (
      <View className="gap-4 px-4 pb-4 pt-4">
        {hasLoadError ? (
          <View
            testID="transaction-list-error-banner"
            accessibilityLiveRegion="polite"
            className="gap-2 rounded-control border border-expense bg-expense-soft p-3">
            <AppText role="body" tone="expense" accessibilityRole="alert">
              {t(getFinanceErrorKey(error ?? 'read_failed'))}
            </AppText>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => {
                void reload();
              }}
              testID="transaction-list-retry">
              {t('common.retry')}
            </Button>
          </View>
        ) : null}

        <PeriodSwitcher<TransactionListPeriod>
          options={periodOptions}
          value={period}
          onPeriodChange={ledger.setPeriod}
          periodLabel={periodLabel}
          onPrevious={ledger.goPrevious}
          onNext={ledger.goNext}
          canGoNext={ledger.canGoNext}
          previousLabel={t('transactions.period.previous')}
          nextLabel={t('transactions.period.next')}
          accessibilityLabel={t('transactions.period.label')}
          testID="transaction-period-switcher"
          trailing={
            <View className="flex-row items-center gap-1">
              <IconButton
                icon={icon('line.3.horizontal.decrease', 'filter_list')}
                accessibilityLabel={filterButtonLabel}
                variant={activeFilterCount > 0 ? 'secondary' : 'ghost'}
                onPress={openFilters}
                testID="transaction-filter-button"
              />
              {activeFilterCount > 0 ? (
                <View testID="transaction-filter-count">
                  <Badge
                    label={formatNumber(activeFilterCount)}
                    tone="primary"
                  />
                </View>
              ) : null}
            </View>
          }
        />

        {activeFilterCount > 0 ? (
          <View className="gap-2" testID="transaction-active-filters">
            <AppText role="caption" tone="muted">
              {t('transactions.filters.activeLabel')}
            </AppText>
            <View className="flex-row flex-wrap items-center gap-2">
              {accountFilterLabel !== null ? (
                <Chip
                  testID="filter-chip-account"
                  label={accountFilterLabel}
                  onRemove={removeAccountFilter}
                  removeAccessibilityLabel={t('transactions.filters.remove', {
                    label: accountFilterLabel,
                  })}
                />
              ) : null}
              {categoryFilterLabel !== null ? (
                <Chip
                  testID="filter-chip-category"
                  label={categoryFilterLabel}
                  onRemove={removeCategoryFilter}
                  removeAccessibilityLabel={t('transactions.filters.remove', {
                    label: categoryFilterLabel,
                  })}
                />
              ) : null}
            </View>
          </View>
        ) : null}

        {safeList.count > 0 ? (
          <View
            testID="transaction-list-total"
            className="flex-row items-center justify-between gap-3 rounded-control bg-surface-sunken px-4 py-3">
            <AppText role="label" tone="muted">
              {totalLabel}
            </AppText>
            <AmountText amount={safeList.total} kind={amountKind} />
          </View>
        ) : null}
      </View>
    );

    content = (
      <SectionList<TransactionListItem, TransactionListSectionData>
        testID="transaction-list"
        className="flex-1"
        sections={sections}
        keyExtractor={(item) => item.transaction.id}
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListFooterComponent={<View className="h-28" />}
        ItemSeparatorComponent={() => (
          <View className="ms-4 h-px bg-border" />
        )}
        ListEmptyComponent={
          <View className="px-4 pb-6">
            <EmptyState
              icon={icon('tray', 'inbox')}
              tone={kind === 'income' ? 'income' : 'expense'}
              title={emptyTitle}
              message={emptyBody}
              {...emptyAction}
            />
          </View>
        }
        refreshControl={
          <RefreshControl
            testID="transaction-list-refresh"
            refreshing={refreshing}
            onRefresh={() => {
              void refresh();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        renderSectionHeader={({ section }) => {
          const dayLabel = formatDayLabel(
            section.date,
            calendar,
            locale,
            t,
            today,
            digits
          );
          const countLabel = t(
            section.data.length === 1
              ? 'transactions.day.countOne'
              : 'transactions.day.count',
            {
              count: formatNumber(section.data.length),
            }
          );
          const accessibilityLabel = formatDayHeaderAccessibilityLabel(
            dayLabel,
            section.data.length,
            section.total,
            kind,
            locale,
            currencyDisplay,
            t,
            digits
          );

          return (
            <TransactionDayHeader
              label={dayLabel}
              total={section.total}
              amountKind={amountKind}
              helperText={countLabel}
              accessibilityLabel={accessibilityLabel}
              testID={`transaction-day-${section.date}`}
            />
          );
        }}
        renderItem={({ item }) => {
          const display = getTransactionRowDisplay(
            data,
            item,
            kind,
            t,
            locale,
            currencyDisplay,
            digits
          );
          return (
            <TransactionRow
              id={item.transaction.id}
              {...display}
              onPress={() => {
                router.push({
                  pathname: '/transactions/[id]',
                  params: { id: item.transaction.id },
                });
              }}
            />
          );
        }}
      />
    );
  }

  return (
    <>
      {showIosHeaderButton ? (
        <Stack.Screen
          options={{
            headerRight: () => (
              <IconButton
                icon={icon('plus', 'add')}
                accessibilityLabel={addLabel}
                iconTone="primary"
                onPress={handleAdd}
                testID="tab-add-header-button"
              />
            ),
          }}
        />
      ) : null}

      <View testID="transaction-list-screen" className="flex-1 bg-background">
        {content}

        {showAndroidFab ? (
          <QuickAddFab
            label={addLabel}
            onPress={handleAdd}
            testID="tab-add-fab"
          />
        ) : null}

        {data && filterOptions ? (
          <FilterSheet
            visible={filterOpen}
            onDismiss={closeFilters}
            title={t('transactions.filters.title')}
            accountSectionLabel={t('transactions.filters.accounts')}
            accountOptions={accountOptions}
            selectedAccountId={filters.accountId}
            categorySectionLabel={t('transactions.filters.categories')}
            categoryOptions={categoryOptions}
            selectedCategoryId={filters.categoryId}
            allLabel={t('transactions.filters.all')}
            archivedLabel={t('categories.archivedBadge')}
            clearLabel={t('transactions.filters.clear')}
            applyLabel={t('transactions.filters.apply')}
            onClear={clearFilters}
            onApply={applyFilters}
            testID="transaction-filter-sheet"
          />
        ) : null}
      </View>
    </>
  );
}
