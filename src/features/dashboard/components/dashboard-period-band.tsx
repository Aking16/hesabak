import { useMemo } from 'react';
import { View } from 'react-native';

import { AmountText, type AmountKind } from '@/components/ui/amount-text';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import type {
  DashboardPeriod,
  DashboardPeriodTotals,
} from '@/lib/finance/selectors';
import { useI18n } from '@/lib/i18n';

export type DashboardPeriodBandProps = {
  period: DashboardPeriod;
  totals: DashboardPeriodTotals;
  onChange: (period: DashboardPeriod) => void;
};

/**
 * Band 2 — Day | Week | Month switcher (screen-local state, default Month)
 * and the signed income / expense / net totals for that period. Income and
 * expense sit side by side with 12-pt muted labels above LTR-isolated amounts;
 * net spans a full-width sunken hairline tile.
 */
export function DashboardPeriodBand({
  period,
  totals,
  onChange,
}: DashboardPeriodBandProps) {
  const { t } = useI18n();

  const options = useMemo<
    readonly SegmentedOption<DashboardPeriod>[]
  >(
    () => [
      {
        value: 'day',
        label: t('transactions.period.day'),
        testID: 'dashboard-period-day',
      },
      {
        value: 'week',
        label: t('transactions.period.week'),
        testID: 'dashboard-period-week',
      },
      {
        value: 'month',
        label: t('transactions.period.month'),
        testID: 'dashboard-period-month',
      },
    ],
    [t]
  );

  const netKind: AmountKind =
    totals.net > 0 ? 'income' : totals.net < 0 ? 'expense' : 'neutral';

  return (
    <View testID="dashboard-period" className="gap-3 px-4">
      <SegmentedControl<DashboardPeriod>
        options={options}
        value={period}
        onChange={onChange}
        accessibilityLabel={t('transactions.period.label')}
        testID="dashboard-period-switcher"
      />

      <Card className="gap-3">
        <View className="flex-row flex-wrap items-stretch gap-3">
          <View
            testID="dashboard-period-income"
            className="min-w-24 flex-1 gap-1">
            <AppText role="caption" tone="muted">
              {t('common.income')}
            </AppText>
            <AmountText amount={totals.income} kind="income" />
          </View>

          <View
            testID="dashboard-period-expense"
            className="min-w-24 flex-1 gap-1">
            <AppText role="caption" tone="muted">
              {t('common.expense')}
            </AppText>
            <AmountText amount={totals.expense} kind="expense" />
          </View>
        </View>

        <View
          testID="dashboard-period-net"
          className="min-w-24 gap-1 rounded-control border border-hairline bg-glass-sunken px-3.5 py-3">
          <AppText role="caption" tone="muted">
            {t('home.period.net')}
          </AppText>
          <AmountText amount={totals.net} kind={netKind} role="heading" />
        </View>
      </Card>
    </View>
  );
}
