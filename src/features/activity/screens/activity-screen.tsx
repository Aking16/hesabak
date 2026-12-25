import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  SectionList,
  View,
} from 'react-native';

import { ScreenHeader } from '@/components/shell/screen-header';
import { icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PeriodSwitcher } from '@/components/ui/period-switcher';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { TransactionDayHeader } from '@/components/ui/transaction-day-header';
import { useTheme } from '@/hooks/use-theme';
import { getActivityRowDisplay } from '@/features/activity/activity-display';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import {
  addPeriods,
  startOfPeriod,
  todayDateString,
} from '@/lib/finance/calendar';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useLedger } from '@/lib/finance/ledger-context';
import {
  getActivityList,
  type ActivityEntry,
  type ActivityFilterKind,
} from '@/lib/finance/selectors';
import type { Calendar, DateString } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';
import type { DigitStyle } from '@/lib/settings/types';

type ActivityPeriod = 'day' | 'week' | 'month';

const EMPTY_ICON = icon('list.bullet.rectangle', 'receipt_long');

const INTL_LOCALE = { fa: 'fa-IR', en: 'en-US' } as const;
const CALENDAR_EXT = { jalali: 'persian', gregorian: 'gregory' } as const;
const DIGITS_EXT = { latin: 'latn', persian: 'arabext' } as const;

function toLocalNoon(date: DateString): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

/** Month + year label in the active locale, ledger calendar and digit style. */
function formatMonthYear(
  date: DateString,
  locale: 'en' | 'fa',
  calendar: Calendar,
  digits: DigitStyle
): string {
  const intlLocale = `${INTL_LOCALE[locale]}-u-ca-${CALENDAR_EXT[calendar]}-nu-${DIGITS_EXT[digits]}`;
  return new Intl.DateTimeFormat(intlLocale, {
    month: 'long',
    year: 'numeric',
  }).format(toLocalNoon(date));
}

export function ActivityScreen() {
  const { locale, digits, calendar, t, formatCurrency, formatDate } = useI18n();
  const { data, status, error, reload } = useLedger();
  const colors = useTheme();

  const today = todayDateString();
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<ActivityFilterKind>('all');
  const [period, setPeriod] = useState<ActivityPeriod>('month');
  const [anchor, setAnchor] = useState<DateString>(today);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  const activity = useMemo(
    () =>
      data
        ? getActivityList(data, { kind, period, date: anchor, search })
        : null,
    [data, kind, period, anchor, search]
  );

  const filterOptions = useMemo(
    () =>
      (
        [
          { value: 'all', label: t('activity.filters.all') },
          { value: 'expense', label: t('activity.filters.expense') },
          { value: 'income', label: t('activity.filters.income') },
          { value: 'transfer', label: t('activity.filters.transfer') },
        ] as const
      ).map((option) => ({
        ...option,
        testID: `activity-filter-${option.value}`,
      })),
    [t]
  );

  const periodOptions = useMemo(
    () =>
      (
        [
          { value: 'day', label: t('transactions.period.day') },
          { value: 'week', label: t('transactions.period.week') },
          { value: 'month', label: t('transactions.period.month') },
        ] as const
      ).map((option) => ({
        ...option,
        testID: `activity-period-${option.value}`,
      })),
    [t]
  );

  function handlePeriodChange(next: ActivityPeriod) {
    setPeriod(next);
    setAnchor(today);
  }

  const currentPeriodStart = startOfPeriod(today, period, calendar);
  const nextAnchorRaw = addPeriods(anchor, period, 1, calendar);
  const canGoNext =
    startOfPeriod(nextAnchorRaw, period, calendar) <= currentPeriodStart;
  const canGoPrevious = anchor > startOfPeriod('1900-01-01', period, calendar);

  function handleNext() {
    if (!canGoNext) return;
    setAnchor(nextAnchorRaw > today ? today : nextAnchorRaw);
  }

  function handlePrevious() {
    if (!canGoPrevious) return;
    setAnchor(addPeriods(anchor, period, -1, calendar));
  }

  const periodLabel = useMemo(() => {
    if (period === 'day') {
      if (anchor === today) return t('common.today');
      return formatDate(anchor, { dateStyle: 'long' });
    }
    if (period === 'week') {
      const start = startOfPeriod(anchor, 'week', calendar);
      const end = addPeriods(start, 'day', 6, calendar);
      return `${formatDate(start, { dateStyle: 'medium' })} – ${formatDate(end, {
        dateStyle: 'medium',
      })}`;
    }
    return formatMonthYear(anchor, locale, calendar, digits);
  }, [period, anchor, today, calendar, locale, digits, t, formatDate]);

  function dayLabel(date: DateString): string {
    if (date === today) return t('common.today');
    if (date === addPeriods(today, 'day', -1, calendar)) {
      return t('transactions.day.yesterday');
    }
    return formatDate(date, { dateStyle: 'medium' });
  }

  function clearFilters() {
    setSearch('');
    setKind('all');
    setPeriod('month');
    setAnchor(today);
  }

  if (status === 'loading') {
    return (
      <View testID="activity-screen" className="flex-1 bg-background">
        <ScreenHeader title={t('activity.title')} />
        <View testID="activity-loading" className="gap-4 px-4 py-2">
          <Skeleton height={44} radius="control" />
          <Skeleton height={44} radius="control" />
          <Skeleton height={80} radius="card" />
          {[0, 1, 2, 3].map((row) => (
            <View key={row} className="flex-row items-center gap-3 py-1">
              <Skeleton width={40} height={40} radius="chip" />
              <View className="flex-1 gap-2">
                <Skeleton width="55%" height={14} />
                <Skeleton width="35%" height={12} />
              </View>
              <Skeleton width={72} height={16} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (status === 'error' || !data) {
    return (
      <View testID="activity-screen" className="flex-1 bg-background">
        <ScreenHeader title={t('activity.title')} />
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

  const list = activity ?? getActivityList(data);
  const trimmedSearch = search.trim();
  const sections = list.sections.map((section) => ({
    ...section,
    data: section.items,
  }));
  const hasAnyFilter =
    trimmedSearch.length > 0 || kind !== 'all' || period !== 'month' || anchor !== today;

  return (
    <View testID="activity-screen" className="flex-1 bg-background">
      <ScreenHeader title={t('activity.title')} />

      <SectionList<ActivityEntry>
        testID="activity-list"
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        keyboardShouldPersistTaps="handled"
        className="flex-1"
        contentContainerClassName="pb-8"
        ListHeaderComponent={
          <View className="gap-3 px-4 pb-2 pt-1">
            <TextField
              label={t('activity.searchLabel')}
              placeholder={t('activity.searchPlaceholder')}
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              testID="activity-search-input"
            />

            <SegmentedControl
              options={filterOptions}
              value={kind}
              onChange={setKind}
              accessibilityLabel={t('activity.title')}
              testID="activity-kind-control"
            />

            <PeriodSwitcher
              options={periodOptions}
              value={period}
              onPeriodChange={handlePeriodChange}
              periodLabel={periodLabel}
              onPrevious={handlePrevious}
              onNext={handleNext}
              canGoPrevious={canGoPrevious}
              canGoNext={canGoNext}
              previousLabel={t('transactions.period.previous')}
              nextLabel={t('transactions.period.next')}
              accessibilityLabel={t('transactions.period.label')}
              testID="activity-period-switcher"
            />

            {list.count > 0 ? (
              <Card className="gap-3" testID="activity-totals-strip">
                <View className="flex-row gap-3">
                  <View className="flex-1 gap-0.5">
                    <AppText role="caption" tone="muted">
                      {t('activity.totalSpent')}
                    </AppText>
                    <AppText
                      role="label"
                      tone="expense"
                      tabular
                      testID="activity-total-spent">
                      {formatCurrency(list.spent)}
                    </AppText>
                  </View>
                  <View className="flex-1 gap-0.5">
                    <AppText role="caption" tone="muted">
                      {t('activity.totalReceived')}
                    </AppText>
                    <AppText
                      role="label"
                      tone="income"
                      tabular
                      testID="activity-total-received">
                      {formatCurrency(list.received)}
                    </AppText>
                  </View>
                </View>
                <View className="flex-row items-end justify-between gap-3 border-t border-border pt-2">
                  <View className="flex-1 gap-0.5">
                    <AppText role="caption" tone="muted">
                      {t('activity.totalActivity')}
                    </AppText>
                    <AppText
                      role="label"
                      tabular
                      testID="activity-total-activity">
                      {formatCurrency(list.total)}
                    </AppText>
                  </View>
                  <AppText role="caption" tone="muted" testID="activity-result-count">
                    {t(
                      list.count === 1
                        ? 'transactions.day.countOne'
                        : 'transactions.day.count',
                      { count: list.count }
                    )}
                  </AppText>
                </View>
              </Card>
            ) : null}
          </View>
        }
        renderSectionHeader={(info) => {
          const section = info.section;
          const label = dayLabel(section.date);
          const count = section.data.length;
          const hasTotal = section.total > 0;
          const helperText = t(
            count === 1 ? 'transactions.day.countOne' : 'transactions.day.count',
            { count }
          );
          const accessibilityLabel = hasTotal
            ? t(count === 1 ? 'transactions.day.a11yOne' : 'transactions.day.a11y', {
                date: label,
                count,
                total: formatCurrency(section.total),
              })
            : t(
                count === 1
                  ? 'transactions.day.a11yCountOne'
                  : 'transactions.day.a11yCount',
                { date: label, count }
              );
          return (
            <TransactionDayHeader
              label={label}
              total={hasTotal ? section.total : undefined}
              amountKind="neutral"
              helperText={helperText}
              accessibilityLabel={accessibilityLabel}
            />
          );
        }}
        renderItem={({ item }) => {
          const display = getActivityRowDisplay(data, item, t, formatCurrency, locale);
          return (
            <TransactionRow
              id={item.id}
              title={display.title}
              subtitle={display.subtitle}
              categoryIcon={display.categoryIcon}
              categoryTone={display.categoryTone}
              amount={display.amount}
              amountKind={display.amountKind}
              metaLabel={display.metaLabel}
              metaTone={display.metaTone}
              metaIcon={display.metaIcon}
              archived={display.archived}
              accessibilityLabel={display.accessibilityLabel}
              onPress={() =>
                router.push({
                  pathname: '/transactions/[id]',
                  params: { id: item.transaction.id },
                })
              }
              className="bg-surface"
            />
          );
        }}
        ItemSeparatorComponent={() => (
          <View className="h-px bg-border" style={{ marginStart: 64 }} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={EMPTY_ICON}
            title={t('activity.emptyTitle')}
            message={
              trimmedSearch.length > 0
                ? t('activity.searchEmpty', { query: trimmedSearch })
                : t('activity.emptyBody')
            }
            actionLabel={t('activity.emptyAction')}
            onAction={hasAnyFilter ? clearFilters : undefined}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </View>
  );
}

export default ActivityScreen;
