import { View } from 'react-native';

import { AppIcon, IconTile, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import {
  getCategoryDisplayName,
  getCategoryIconName,
} from '@/features/categories/components/category-meta';
import type { BudgetStatus } from '@/lib/finance/selectors';
import type { BudgetPeriod } from '@/lib/finance/types';
import { useI18n, type TranslationKey } from '@/lib/i18n';

const OVERALL_ICON = icon('chart.pie.fill', 'pie_chart');
const EDIT_ICON = icon('pencil', 'edit');
const ARCHIVE_ICON = icon('archivebox.fill', 'inventory_2');
const RESTORE_ICON = icon('arrow.counterclockwise', 'restore');
const DELETE_ICON = icon('trash.fill', 'delete');
const OK_ICON = icon('checkmark.circle.fill', 'check_circle');
const WARNING_ICON = icon('exclamationmark.triangle.fill', 'warning');

const PERIOD_KEYS: Record<BudgetPeriod, TranslationKey> = {
  daily: 'budgets.period.daily',
  weekly: 'budgets.period.weekly',
  monthly: 'budgets.period.monthly',
};

export type BudgetCardProps = {
  summary: BudgetStatus;
  archived?: boolean;
  onEdit?: (budgetId: string) => void;
  onArchive?: (budgetId: string) => void;
  onUnarchive?: (budgetId: string) => void;
  onDelete?: (budgetId: string) => void;
};

export function BudgetCard({
  summary,
  archived = false,
  onEdit,
  onArchive,
  onUnarchive,
  onDelete,
}: BudgetCardProps) {
  const { t, formatCurrency } = useI18n();
  const { budget, category, spent, remaining, progress, overBudget } = summary;
  const title = category ? getCategoryDisplayName(category, t) : t('budgets.overall');
  const periodLabel = t(PERIOD_KEYS[budget.period]);
  const subtitle = t('budgets.rowPeriod', { period: periodLabel, category: title });
  const tileIcon = category ? getCategoryIconName(category.icon) : OVERALL_ICON;
  const tileTone = archived ? 'neutral' : overBudget ? 'expense' : 'primary';
  const spentLimit = t('overview.spentOf', {
    spent: formatCurrency(spent),
    limit: formatCurrency(budget.amount),
  });
  const remainingTone = overBudget ? 'expense' : remaining === 0 ? 'warning' : 'income';
  const remainingText = overBudget
    ? `${t('budgets.over')} ${formatCurrency(Math.abs(remaining))}`
    : `${t('budgets.remaining')} ${formatCurrency(remaining)}`;

  return (
    <Card className="gap-3" testID={`budget-card-${budget.id}`}>
      <View className="flex-row items-center gap-3">
        <IconTile icon={tileIcon} tone={tileTone} size="md" />
        <View className="min-w-0 flex-1 gap-0.5">
          <AppText role="label" numberOfLines={1}>
            {title}
          </AppText>
          <AppText role="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
        {archived ? (
          <Badge label={t('budgets.archivedBadge')} tone="warning" />
        ) : null}
      </View>

      <ProgressBar
        progress={progress}
        tone={overBudget ? 'expense' : 'primary'}
        accessibilityLabel={title}
        accessibilityValueText={spentLimit}
      />

      <View className="gap-1">
        <AppText role="label" tabular testID={`budget-spent-${budget.id}`}>
          {spentLimit}
        </AppText>
        <View className="flex-row items-center gap-1">
          <AppIcon
            name={overBudget || remaining === 0 ? WARNING_ICON : OK_ICON}
            size={14}
            tone={remainingTone}
          />
          <AppText
            role="label"
            tone={remainingTone}
            tabular
            testID={`budget-remaining-${budget.id}`}>
            {remainingText}
          </AppText>
        </View>
      </View>

      <View className="flex-row items-center justify-end gap-1 border-t border-border pt-2">
        {!archived && onEdit ? (
          <IconButton
            icon={EDIT_ICON}
            accessibilityLabel={`${t('budgets.edit')}: ${title}`}
            onPress={() => onEdit(budget.id)}
            testID={`budget-edit-${budget.id}`}
          />
        ) : null}
        {!archived && onArchive ? (
          <IconButton
            icon={ARCHIVE_ICON}
            accessibilityLabel={`${t('budgets.archive')}: ${title}`}
            onPress={() => onArchive(budget.id)}
            testID={`budget-archive-${budget.id}`}
          />
        ) : null}
        {archived && onUnarchive ? (
          <IconButton
            icon={RESTORE_ICON}
            accessibilityLabel={`${t('budgets.unarchive')}: ${title}`}
            onPress={() => onUnarchive(budget.id)}
            testID={`budget-unarchive-${budget.id}`}
          />
        ) : null}
        {onDelete ? (
          <IconButton
            icon={DELETE_ICON}
            accessibilityLabel={`${t('budgets.delete')}: ${title}`}
            onPress={() => onDelete(budget.id)}
            testID={`budget-delete-${budget.id}`}
          />
        ) : null}
      </View>
    </Card>
  );
}
