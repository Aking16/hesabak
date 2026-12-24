import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppIcon, IconTile, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { useT } from '@/lib/i18n';

export type QuickAddKind = 'expense' | 'income' | 'transfer';

type QuickAddRow = {
  kind: QuickAddKind;
  labelKey:
    | 'home.quickAdd.expense'
    | 'home.quickAdd.income'
    | 'home.quickAdd.transfer';
  tone: 'expense' | 'income' | 'primary';
  icon: AppIconName;
};

const ROWS: readonly QuickAddRow[] = [
  {
    kind: 'expense',
    labelKey: 'home.quickAdd.expense',
    tone: 'expense',
    icon: icon('arrow.down.left', 'south_west'),
  },
  {
    kind: 'income',
    labelKey: 'home.quickAdd.income',
    tone: 'income',
    icon: icon('arrow.up.right', 'north_east'),
  },
  {
    kind: 'transfer',
    labelKey: 'home.quickAdd.transfer',
    tone: 'primary',
    icon: icon('arrow.left.arrow.right', 'swap_horiz'),
  },
];

export type QuickAddSheetProps = {
  visible: boolean;
  onDismiss: () => void;
};

/** Three-row Quick add sheet: Expense (default/first), Income, Transfer. */
export function QuickAddSheet({ visible, onDismiss }: QuickAddSheetProps) {
  const t = useT();

  return (
    <AppBottomSheet visible={visible} onDismiss={onDismiss} title={t('home.quickAdd.title')}>
      <View className="gap-2">
        {ROWS.map((row) => (
          <Pressable
            key={row.kind}
            onPress={() => {
              onDismiss();
              router.push({
                pathname: '/transactions/new',
                params: { kind: row.kind, from: 'quick-add' },
              });
            }}
            accessibilityRole="button"
            accessibilityLabel={t(row.labelKey)}
            testID={`quick-add-${row.kind}`}
            className="min-h-16 flex-row items-center gap-3 rounded-control px-2 active:bg-surface-sunken">
            <IconTile icon={row.icon} tone={row.tone} size="lg" mirrorInRtl />
            <AppText role="heading" className="flex-1">
              {t(row.labelKey)}
            </AppText>
            <AppIcon
              name={icon('chevron.forward', 'chevron_right')}
              size={18}
              tone="muted"
              mirrorInRtl
            />
          </Pressable>
        ))}
      </View>
    </AppBottomSheet>
  );
}
