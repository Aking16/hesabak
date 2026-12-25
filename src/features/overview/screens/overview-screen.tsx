import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { ScreenHeader } from '@/components/shell/screen-header';
import { AmountText } from '@/components/ui/amount-text';
import { AppIcon, IconTile, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { IconButton } from '@/components/ui/icon-button';
import { ListGroup } from '@/components/ui/list';
import { ProgressBar } from '@/components/ui/progress-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { TransactionDayHeader } from '@/components/ui/transaction-day-header';
import { ACCOUNT_TYPE_ICONS } from '@/features/accounts/components/account-meta';
import {
  getCategoryColorClass,
  getCategoryDisplayName,
} from '@/features/categories/components/category-meta';
import { Sparkline } from '@/features/overview/components/sparkline';
import { getActivityRowDisplay } from '@/features/activity/activity-display';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppearance } from '@/lib/appearance/appearance-context';
import {
  addPeriods,
  endOfPeriod,
  startOfPeriod,
  todayDateString,
} from '@/lib/finance/calendar';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useLedger } from '@/lib/finance/ledger-context';
import {
  getAccountBalance,
  getActivityList,
  getActiveAccounts,
  getCashflowForRange,
  getCategorySpending,
  getDailyCashflow,
  getPrimaryBudget,
  getTotalBalance,
} from '@/lib/finance/selectors';
import type { BudgetPeriod, DateString } from '@/lib/finance/types';
import { useI18n, type TranslationKey } from '@/lib/i18n';

const SHIELD_ICON = icon('lock.shield.fill', 'verified_user');
const EYE_ICON = icon('eye.fill', 'visibility');
const EYE_OFF_ICON = icon('eye.slash.fill', 'visibility_off');
const SETTINGS_ICON = icon('gearshape.fill', 'settings');
const GLOBE_ICON = icon('globe', 'language');
const CALENDAR_ICON = icon('calendar', 'calendar_month');
const SUN_ICON = icon('sun.max.fill', 'light_mode');
const MOON_ICON = icon('moon.fill', 'dark_mode');
const INCOME_ICON = icon('arrow.up.right', 'north_east');
const EXPENSE_ICON = icon('arrow.down.left', 'south_west');
const CHEVRON_ICON = icon('chevron.forward', 'chevron_right');
const CHEVRON_MIRRORED: AppIconName = { ...CHEVRON_ICON, web: CHEVRON_ICON.web };
const RECENT_ICON = icon('clock', 'history');

const PERIOD_LABEL_KEYS: Record<BudgetPeriod, TranslationKey> = {
  daily: 'budgets.period.daily',
  weekly: 'budgets.period.weekly',
  monthly: 'budgets.period.monthly',
};

const THEME_LABEL_KEYS = {
  system: 'settings.appearance.theme.system',
  light: 'settings.appearance.theme.light',
  dark: 'settings.appearance.theme.dark',
} as const;

const LANGUAGE_LABEL_KEYS = {
  fa: 'settings.appearance.language.fa',
  en: 'settings.appearance.language.en',
} as const;

const CALENDAR_LABEL_KEYS = {
  jalali: 'settings.appearance.calendar.jalali',
  gregorian: 'settings.appearance.calendar.gregorian',
} as const;

const RECENT_LIMIT = 6;

export function OverviewScreen() {
  const { locale, t, calendar, formatCurrency, formatDate } = useI18n();
  const { data, status, error, reload } = useLedger();
  const { settings, updateAppearance } = useAppearance();
  const { showToast } = useToast();
  const scheme = useColorScheme();
  const [balanceHidden, setBalanceHidden] = useState(false);

  if (status === 'loading') {
    return (
      <View testID="overview-screen" className="flex-1 bg-background">
        <ScreenHeader title={t('tabs.overview')} />
        <View testID="overview-loading" className="gap-4 p-4">
          <Skeleton height={120} radius="card" />
          <Skeleton height={40} radius="control" />
          <View className="flex-row gap-3">
            <Skeleton height={104} radius="card" className="flex-1" />
            <Skeleton height={104} radius="card" className="flex-1" />
          </View>
          <Skeleton height={160} radius="card" />
        </View>
      </View>
    );
  }

  if (status === 'error' || !data) {
    return (
      <View testID="overview-screen" className="flex-1 bg-background">
        <ScreenHeader title={t('tabs.overview')} />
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

  const today = todayDateString();
  const profileName = data.ledger.profileName?.trim();
  const greeting = profileName
    ? t('home.greetingName', { name: profileName })
    : t('home.greetingAnon');

  const totalBalance = getTotalBalance(data);
  const activeAccounts = getActiveAccounts(data);
  const monthStart = startOfPeriod(today, 'month', calendar);
  const monthEnd = endOfPeriod(today, 'month', calendar);
  const monthCashflow = getCashflowForRange(data, monthStart, monthEnd);
  const dailyPoints = getDailyCashflow(data, today, 14);
  const primaryBudget = getPrimaryBudget(data, today);
  const topCategories = primaryBudget
    ? getCategorySpending(data, {
        start: primaryBudget.periodStart,
        end: primaryBudget.periodEnd,
        limit: 3,
      })
    : [];

  const activity = getActivityList(data);
  const recentSections: {
    date: DateString;
    total: number;
    items: typeof activity.sections[number]['items'];
  }[] = [];
  let remaining = RECENT_LIMIT;
  for (const section of activity.sections) {
    if (remaining <= 0) break;
    const items = section.items.slice(0, remaining);
    if (items.length === 0) break;
    recentSections.push({ date: section.date, total: section.total, items });
    remaining -= items.length;
  }

  const resolvedScheme = scheme === 'dark' ? 'dark' : 'light';

  async function handleUpdate(patch: Parameters<typeof updateAppearance>[0]) {
    const result = await updateAppearance(patch);
    if (!result.ok) {
      showToast(t('appearance.error.saveFailed'), { tone: 'error' });
    }
  }

  function dayLabel(date: DateString): string {
    if (date === today) return t('common.today');
    if (date === addPeriods(today, 'day', -1, calendar)) {
      return t('transactions.day.yesterday');
    }
    return formatDate(date, { dateStyle: 'medium' });
  }

  return (
    <View testID="overview-screen" className="flex-1 bg-background">
      <ScreenHeader
        title={greeting}
        actions={
          <>
            <IconButton
              icon={resolvedScheme === 'dark' ? SUN_ICON : MOON_ICON}
              accessibilityLabel={`${t('settings.appearance.theme.label')}: ${t(
                THEME_LABEL_KEYS[settings.theme]
              )}`}
              onPress={() => {
                void handleUpdate({ theme: resolvedScheme === 'dark' ? 'light' : 'dark' });
              }}
              testID="overview-theme-toggle"
            />
            <IconButton
              icon={GLOBE_ICON}
              accessibilityLabel={`${t('settings.appearance.language.label')}: ${t(
                LANGUAGE_LABEL_KEYS[settings.language]
              )}`}
              onPress={() => {
                void handleUpdate({ language: settings.language === 'fa' ? 'en' : 'fa' });
              }}
              testID="overview-language-toggle"
            />
            <IconButton
              icon={CALENDAR_ICON}
              accessibilityLabel={`${t('settings.appearance.calendar.label')}: ${t(
                CALENDAR_LABEL_KEYS[settings.calendar]
              )}`}
              onPress={() => {
                void handleUpdate({
                  calendar: settings.calendar === 'jalali' ? 'gregorian' : 'jalali',
                });
              }}
              testID="overview-calendar-toggle"
            />
            <IconButton
              icon={SETTINGS_ICON}
              accessibilityLabel={t('overview.settings')}
              onPress={() => router.push('/settings')}
              testID="overview-settings-button"
            />
          </>
        }
      />

      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-5 px-4 pb-8 pt-1"
        testID="overview-scroll">
        <View className="flex-row">
          <Badge
            label={t('overview.localOnly')}
            tone="primary"
            icon={SHIELD_ICON}
          />
        </View>

        <Card size="hero" className="gap-3" testID="overview-balance-card">
          <View className="flex-row items-center justify-between gap-2">
            <AppText role="label" tone="muted">
              {t('overview.netBalance')}
            </AppText>
            <IconButton
              icon={balanceHidden ? EYE_OFF_ICON : EYE_ICON}
              accessibilityLabel={t(
                balanceHidden ? 'overview.showBalance' : 'overview.hideBalance'
              )}
              accessibilityState={{ selected: balanceHidden }}
              onPress={() => setBalanceHidden((current) => !current)}
              testID="overview-balance-toggle"
            />
          </View>
          {balanceHidden ? (
            <View
              testID="overview-balance-hidden"
              accessible
              accessibilityLabel={t('overview.hideBalance')}
              className="py-1">
              <AppText role="display" tone="muted" tabular>
                ••••••
              </AppText>
            </View>
          ) : (
            <AmountText
              testID="overview-balance-amount"
              amount={totalBalance}
              kind="neutral"
              role="display"
              showUnit
            />
          )}
        </Card>

        <View className="gap-2" testID="overview-accounts">
          <AppText role="label" tone="muted">
            {t('overview.accounts')}
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 py-0.5">
            {activeAccounts.map((account) => (
              <Chip
                key={account.id}
                testID={`overview-account-${account.id}`}
                icon={ACCOUNT_TYPE_ICONS[account.type]}
                label={account.name}
                detail={formatCurrency(getAccountBalance(data, account.id))}
                onPress={() =>
                  router.push({ pathname: '/accounts/[id]', params: { id: account.id } })
                }
              />
            ))}
          </ScrollView>
        </View>

        <View className="gap-2">
          <AppText role="label" tone="muted">
            {t('overview.thisMonth')}
          </AppText>
          <View className="flex-row gap-3">
            <Card className="flex-1 gap-2" testID="overview-income-card">
              <View className="flex-row items-center gap-1.5">
                <AppIcon name={INCOME_ICON} size={14} tone="income" />
                <AppText role="label" tone="muted">
                  {t('overview.income')}
                </AppText>
              </View>
              <AppText
                role="heading"
                tone="income"
                tabular
                numberOfLines={1}
                adjustsFontSizeToFit
                testID="overview-income-total">
                {formatCurrency(monthCashflow.income)}
              </AppText>
              <Sparkline
                testID="overview-income-sparkline"
                values={dailyPoints.map((point) => point.income)}
                tone="income"
              />
            </Card>
            <Card className="flex-1 gap-2" testID="overview-expense-card">
              <View className="flex-row items-center gap-1.5">
                <AppIcon name={EXPENSE_ICON} size={14} tone="expense" />
                <AppText role="label" tone="muted">
                  {t('overview.expenses')}
                </AppText>
              </View>
              <AppText
                role="heading"
                tone="expense"
                tabular
                numberOfLines={1}
                adjustsFontSizeToFit
                testID="overview-expense-total">
                {formatCurrency(monthCashflow.expenses)}
              </AppText>
              <Sparkline
                testID="overview-expense-sparkline"
                values={dailyPoints.map((point) => point.expenses)}
                tone="expense"
              />
            </Card>
          </View>
        </View>

        <View className="gap-2">
          <SectionHeader
            title={t('overview.budgetPace')}
            action={
              primaryBudget ? (
                <Pressable
                  onPress={() => router.push('/budgets')}
                  accessibilityRole="button"
                  accessibilityLabel={t('tabs.budgets')}
                  className="min-h-11 flex-row items-center gap-1 rounded-chip px-2 active:opacity-70">
                  <AppText role="label" tone="primary">
                    {t('tabs.budgets')}
                  </AppText>
                  <AppIcon name={CHEVRON_MIRRORED} size={14} tone="primary" mirrorInRtl />
                </Pressable>
              ) : undefined
            }
          />
          {primaryBudget ? (
            <Card className="gap-3" testID="overview-budget-card">
              <View className="gap-0.5">
                <AppText role="label">
                  {primaryBudget.category
                    ? getCategoryDisplayName(primaryBudget.category, t)
                    : t('budgets.overall')}
                </AppText>
                <AppText role="caption" tone="muted">
                  {t('budgets.rowPeriod', {
                    period: t(PERIOD_LABEL_KEYS[primaryBudget.budget.period]),
                    category: primaryBudget.category
                      ? getCategoryDisplayName(primaryBudget.category, t)
                      : t('budgets.overall'),
                  })}
                </AppText>
              </View>

              <ProgressBar
                progress={primaryBudget.progress}
                tone={primaryBudget.overBudget ? 'expense' : 'primary'}
                accessibilityLabel={t('overview.budgetPace')}
                accessibilityValueText={t('overview.spentOf', {
                  spent: formatCurrency(primaryBudget.spent),
                  limit: formatCurrency(primaryBudget.budget.amount),
                })}
              />

              <View className="gap-1">
                <AppText role="label" testID="overview-budget-spent">
                  {t('overview.spentOf', {
                    spent: formatCurrency(primaryBudget.spent),
                    limit: formatCurrency(primaryBudget.budget.amount),
                  })}
                </AppText>
                <AppText
                  role="label"
                  tone={primaryBudget.overBudget ? 'expense' : 'income'}
                  tabular
                  testID="overview-budget-remaining">
                  {primaryBudget.overBudget
                    ? t('overview.overBy', {
                        amount: formatCurrency(Math.abs(primaryBudget.remaining)),
                      })
                    : t('overview.left', {
                        amount: formatCurrency(primaryBudget.remaining),
                      })}
                </AppText>
              </View>

              <View className="flex-row items-center justify-between gap-2 rounded-control bg-surface-sunken px-3 py-2">
                <View className="gap-0.5">
                  <AppText role="caption" tone="muted">
                    {t('overview.safeToSpend')}
                  </AppText>
                  <AppText role="label" tabular testID="overview-safe-to-spend">
                    {formatCurrency(primaryBudget.safeToSpendToday)}
                  </AppText>
                </View>
                <AppText role="caption" tone="muted" testID="overview-days-left">
                  {t(
                    primaryBudget.daysLeft === 1
                      ? 'overview.daysLeftOne'
                      : 'overview.daysLeft',
                    { count: primaryBudget.daysLeft }
                  )}
                </AppText>
              </View>

              {topCategories.length > 0 ? (
                <View className="gap-2" testID="overview-top-categories">
                  <AppText role="caption" tone="muted">
                    {t('overview.topCategories')}
                  </AppText>
                  {topCategories.map((row) => {
                    const name = row.category
                      ? getCategoryDisplayName(row.category, t)
                      : t('categories.expense.other');
                    const widthPercent = Math.max(4, Math.min(100, Math.round(row.share * 100)));
                    return (
                      <View key={row.categoryId ?? 'none'} className="gap-1">
                        <View className="flex-row items-center justify-between gap-2">
                          <AppText role="caption" className="flex-1" numberOfLines={1}>
                            {name}
                          </AppText>
                          <AppText role="caption" tone="muted" tabular>
                            {formatCurrency(row.amount)}
                          </AppText>
                        </View>
                        <View className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-sunken">
                          <View
                            className={getCategoryColorClass(row.category?.color ?? 'chart-1')}
                            style={{ width: `${widthPercent}%`, height: '100%', borderRadius: 999 }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </Card>
          ) : (
            <Card className="items-center gap-3 py-6" testID="overview-budget-empty">
              <IconTile icon={icon('chart.pie.fill', 'pie_chart')} tone="primary" size="lg" />
              <AppText role="heading" align="center">
                {t('overview.noBudgetTitle')}
              </AppText>
              <AppText role="body" tone="muted" align="center">
                {t('overview.noBudgetBody')}
              </AppText>
              <Button
                variant="secondary"
                onPress={() => router.push('/budgets')}
                testID="overview-set-budget-button">
                {t('overview.noBudgetAction')}
              </Button>
            </Card>
          )}
        </View>

        <View className="gap-2">
          <SectionHeader
            title={t('overview.recentActivity')}
            action={
              activity.count > 0 ? (
                <Pressable
                  onPress={() => router.push('/activity')}
                  accessibilityRole="button"
                  accessibilityLabel={t('overview.viewAll')}
                  className="min-h-11 flex-row items-center gap-1 rounded-chip px-2 active:opacity-70"
                  testID="overview-view-all">
                  <AppText role="label" tone="primary">
                    {t('overview.viewAll')}
                  </AppText>
                  <AppIcon name={CHEVRON_MIRRORED} size={14} tone="primary" mirrorInRtl />
                </Pressable>
              ) : undefined
            }
          />
          {recentSections.length === 0 ? (
            <EmptyState
              icon={RECENT_ICON}
              title={t('overview.noActivityTitle')}
              message={t('overview.noActivityBody')}
              actionLabel={t('home.addExpense')}
              onAction={() =>
                router.push({ pathname: '/transactions/new', params: { kind: 'expense' } })
              }
            />
          ) : (
            recentSections.map((section) => {
              const label = dayLabel(section.date);
              const count = section.items.length;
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
                <View key={section.date} className="gap-2" testID={`overview-day-${section.date}`}>
                  <TransactionDayHeader
                    label={label}
                    total={hasTotal ? section.total : undefined}
                    amountKind="neutral"
                    helperText={helperText}
                    accessibilityLabel={accessibilityLabel}
                  />
                  <ListGroup>
                    {section.items.map((entry) => {
                      const display = getActivityRowDisplay(
                        data,
                        entry,
                        t,
                        formatCurrency,
                        locale
                      );
                      return (
                        <TransactionRow
                          key={entry.id}
                          id={entry.id}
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
                              params: { id: entry.id },
                            })
                          }
                        />
                      );
                    })}
                  </ListGroup>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

export default OverviewScreen;
