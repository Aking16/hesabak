import { router } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { AppIcon, IconTile, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import type {
  DashboardBudgetRow,
  DashboardSummary,
} from '@/lib/finance/selectors';
import type { Category } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

import { getBudgetRowDisplay } from '../helpers/dashboard-display';
import { DashboardSectionCard } from './dashboard-section-card';

export type DashboardBudgetsProps = {
  budgets: DashboardSummary['budgets'];
  categories: readonly Category[];
};

/**
 * Budget progress subsection inside its own glass section card: overall budget
 * for the selected period type plus up to two top category budgets from the
 * selectors, with status text/icon, progress bar, remaining/overspent amount
 * and navigation to `/budgets`. When no budget matches the selected period
 * type, a primary-tinted 44-pt "Set a budget" action with a plus icon is shown
 * inside the same card.
 */
export function DashboardBudgets({
  budgets,
  categories,
}: DashboardBudgetsProps) {
  const { t, locale } = useI18n();
  const currencyDisplay =
    useOptionalAppearance()?.currencyDisplay ?? 'toman';

  const openBudgets = () => {
    router.push('/budgets');
  };

  const rows: DashboardBudgetRow[] = [
    ...(budgets.overall ? [budgets.overall] : []),
    ...budgets.categories,
  ];

  if (rows.length === 0) {
    return (
      <DashboardSectionCard
        testID="dashboard-budgets"
        title={t('home.budgets.title')}
        viewAllLabel={t('home.viewAll')}
        onViewAll={openBudgets}
        viewAllTestID="dashboard-budgets-view-all">
        <Pressable
          testID="dashboard-set-budget"
          accessibilityRole="button"
          accessibilityLabel={t('home.budgets.setBudget')}
          onPress={openBudgets}
          className="min-h-11 min-w-11 flex-row items-center gap-2 self-start rounded-control bg-primary-soft px-4 py-2.5 active:opacity-80 android:min-h-12">
          <AppIcon name={icon('plus', 'add')} size={18} tone="primary" />
          <AppText role="label" tone="primary" className="font-vazir-semibold">
            {t('home.budgets.setBudget')}
          </AppText>
        </Pressable>
      </DashboardSectionCard>
    );
  }

  return (
    <DashboardSectionCard
      testID="dashboard-budgets"
      title={t('home.budgets.title')}
      viewAllLabel={t('home.viewAll')}
      onViewAll={openBudgets}
      viewAllTestID="dashboard-budgets-view-all">
      <View className="gap-1">
        {rows.map((row, index) => {
          const display = getBudgetRowDisplay(
            row,
            categories,
            locale,
            currencyDisplay,
            t
          );
          return (
            <Fragment key={row.budget.id}>
              {index > 0 ? <View className="h-px bg-hairline" /> : null}
              <Pressable
                testID={`dashboard-budget-${row.budget.id}`}
                accessibilityRole="button"
                accessibilityLabel={display.accessibilityLabel}
                onPress={openBudgets}
                className="min-h-14 gap-2.5 py-3 active:bg-glass-raised">
                <View className="flex-row items-center gap-3">
                  <IconTile icon={display.icon} tone="primary" size="sm" />
                  <View className="min-w-0 flex-1 gap-0.5">
                    <AppText role="row-title">{display.label}</AppText>
                    <AppText role="meta" tone="muted">
                      {display.spentOfLimit}
                    </AppText>
                  </View>
                  <Badge
                    label={display.statusLabel}
                    tone={display.badgeTone}
                    icon={display.statusIcon}
                  />
                </View>
                <ProgressBar
                  progress={row.ratio}
                  tone={display.progressTone}
                  accessibilityLabel={display.progressAccessibilityLabel}
                />
                <AppText role="caption" tone={display.remainingTone}>
                  {display.remainingLabel}
                </AppText>
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    </DashboardSectionCard>
  );
}
