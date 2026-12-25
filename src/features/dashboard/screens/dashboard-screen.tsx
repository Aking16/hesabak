import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { QuickAddFab } from '@/components/shell/quick-add-fab';
import { QuickAddSheet } from '@/components/shell/quick-add-sheet';
import { icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { ErrorState } from '@/components/ui/states';
import { useTheme } from '@/hooks/use-theme';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useI18n } from '@/lib/i18n';

import { DashboardBudgets } from '../components/dashboard-budgets';
import { DashboardDebts } from '../components/dashboard-debts';
import { DashboardDue } from '../components/dashboard-due';
import { DashboardHero } from '../components/dashboard-hero';
import { DashboardPeriodBand } from '../components/dashboard-period-band';
import { DashboardRecent } from '../components/dashboard-recent';
import { DashboardSkeleton } from '../components/dashboard-skeleton';
import {
  DASHBOARD_CONTENT_GAP,
  DASHBOARD_CONTENT_TOP_PADDING,
  getDashboardBottomScrollPadding,
  getDashboardFabBottomOffset,
} from '../helpers/dashboard-layout';
import { useDashboard } from '../hooks/use-dashboard';

/**
 * Home dashboard (spec 08): four bands in D22 order — hero total balance and
 * active accounts, period switcher and signed totals, plan & due (budgets,
 * dues next 7 days, debts), and the last 5 transactions — with pull-to-refresh
 * that preserves content on failure, inline retry banner, loading skeleton,
 * error state, and platform quick-add (iOS header `+`, Android extended FAB
 * floating above the tab bar).
 */
export function DashboardScreen() {
  const { t } = useI18n();
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const {
    data,
    status,
    error,
    reload,
    calendar,
    today,
    period,
    setPeriod,
    summary,
    refreshing,
    refresh,
  } = useDashboard();

  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const openQuickAdd = useCallback(() => {
    setQuickAddOpen(true);
  }, []);

  const closeQuickAdd = useCallback(() => {
    setQuickAddOpen(false);
  }, []);

  const handleSettled = useCallback(() => {
    void reload();
  }, [reload]);

  const isIos = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';
  const bottomScrollPadding = getDashboardBottomScrollPadding(insets.bottom);
  const fabBottomOffset = getDashboardFabBottomOffset(insets.bottom);

  let content: React.ReactNode;

  if (!data) {
    if (status === 'loading') {
      content = <DashboardSkeleton loadingLabel={t('common.loading')} />;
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
  } else if (!summary) {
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
  } else {
    const hasLoadError = status === 'error' || Boolean(error);

    content = (
      <ScrollView
        testID="dashboard-scroll"
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          gap: DASHBOARD_CONTENT_GAP,
          paddingTop: DASHBOARD_CONTENT_TOP_PADDING,
          paddingBottom: bottomScrollPadding,
        }}
        refreshControl={
          <RefreshControl
            testID="dashboard-refresh"
            refreshing={refreshing}
            onRefresh={() => {
              void refresh();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }>
        {hasLoadError ? (
          <View
            testID="dashboard-error-banner"
            accessibilityLiveRegion="polite"
            className="mx-4 gap-2 rounded-control border border-expense bg-expense-soft p-3">
            <AppText role="body" tone="expense" accessibilityRole="alert">
              {t(getFinanceErrorKey(error ?? 'read_failed'))}
            </AppText>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => {
                void reload();
              }}
              testID="dashboard-retry"
              className="self-start">
              {t('common.retry')}
            </Button>
          </View>
        ) : null}

        <DashboardHero
          totalBalance={summary.totalBalance}
          accounts={summary.accounts}
        />

        <DashboardPeriodBand
          period={period}
          totals={summary.period}
          onChange={setPeriod}
        />

        <View testID="dashboard-plan-due" className="gap-4">
          <Card
            size="plain"
            testID="dashboard-plan-due-header"
            className="mx-4 gap-0 px-5 py-3">
            <AppText role="heading" accessibilityRole="header">
              {t('home.planDue.title')}
            </AppText>
          </Card>
          <View className="gap-4">
            <DashboardBudgets
              budgets={summary.budgets}
              categories={data.categories}
            />
            <DashboardDue
              items={summary.due.items}
              accounts={data.accounts}
              today={today}
              calendar={calendar}
              onSettled={handleSettled}
            />
            <DashboardDebts debts={summary.debts} />
          </View>
        </View>

        <DashboardRecent
          data={data}
          recent={summary.recent}
          onQuickAdd={openQuickAdd}
        />
      </ScrollView>
    );
  }

  return (
    <>
      {isIos ? (
        <Stack.Screen
          options={{
            headerRight: () => (
              <IconButton
                icon={icon('plus', 'add')}
                accessibilityLabel={t('home.quickAdd.title')}
                iconTone="primary"
                onPress={openQuickAdd}
                testID="tab-add-header-button"
              />
            ),
          }}
        />
      ) : null}

      <GlassCanvas testID="dashboard-screen">
        {content}

        {isAndroid ? (
          <QuickAddFab
            label={t('home.quickAdd.title')}
            extended
            onPress={openQuickAdd}
            bottomOffset={fabBottomOffset}
            testID="tab-add-fab"
          />
        ) : null}

        <QuickAddSheet visible={quickAddOpen} onDismiss={closeQuickAdd} />
      </GlassCanvas>
    </>
  );
}
