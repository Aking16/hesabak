import { View } from 'react-native';

import {
  getCategoryColorClass,
  getCategoryDisplayName,
  getCategoryIconName,
  isSeededCategory,
} from '@/components/ledger/category-meta';
import { IconTile, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { CategoryUsage } from '@/lib/finance/selectors';
import type { Category } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

const ARCHIVED_BADGE_ICON = icon('archivebox.fill', 'inventory_2');

export type CategoryRowProps = {
  category: Category;
  usage: CategoryUsage;
  onEdit?: (categoryId: string) => void;
  onArchive?: (categoryId: string) => void;
  onUnarchive?: (categoryId: string) => void;
};

export function CategoryRow({
  category,
  usage,
  onEdit,
  onArchive,
  onUnarchive,
}: CategoryRowProps) {
  const { t } = useI18n();
  const label = getCategoryDisplayName(category, t);
  const seeded = isSeededCategory(category);
  const iconName = getCategoryIconName(category.icon);
  const swatchClass = getCategoryColorClass(category.color);
  const usageCount = usage.transactionCount;

  return (
    <View
      testID={`category-row-${category.id}`}
      className="gap-3 px-4 py-3">
      <View className="flex-row items-center gap-3">
        <View className="relative">
          <IconTile
            icon={iconName}
            tone={category.archived ? 'neutral' : 'primary'}
          />
          <View
            testID={`category-swatch-${category.id}`}
            className={[
              'absolute -bottom-1 -end-1 h-4 w-4 rounded-full border-2 border-surface',
              swatchClass,
            ].join(' ')}
          />
        </View>
        <View className="flex-1 gap-1">
          <AppText role="label" testID={`category-name-${category.id}`}>
            {label}
          </AppText>
          {usageCount > 0 ? (
            <AppText role="caption" tone="muted">
              {t('categories.usage.transactionCount', { count: usageCount })}
            </AppText>
          ) : null}
          {category.archived ? (
            <Badge
              label={t('categories.archivedBadge')}
              tone="warning"
              icon={ARCHIVED_BADGE_ICON}
            />
          ) : null}
        </View>
      </View>

      <View className="flex-row flex-wrap gap-2">
        {!seeded && onEdit ? (
          <Button
            variant="ghost"
            size="sm"
            onPress={() => onEdit(category.id)}
            accessibilityLabel={`${t('categories.actions.edit')} ${label}`}
            testID={`category-edit-${category.id}`}>
            {t('categories.actions.edit')}
          </Button>
        ) : null}

        {category.archived
          ? onUnarchive
            ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => onUnarchive(category.id)}
                  accessibilityLabel={`${t('categories.actions.unarchive')} ${label}`}
                  testID={`category-unarchive-${category.id}`}>
                  {t('categories.actions.unarchive')}
                </Button>
              )
            : null
          : onArchive
            ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => onArchive(category.id)}
                  accessibilityLabel={`${t('categories.actions.archive')} ${label}`}
                  testID={`category-archive-${category.id}`}>
                  {t('categories.actions.archive')}
                </Button>
              )
            : null}
      </View>
    </View>
  );
}
