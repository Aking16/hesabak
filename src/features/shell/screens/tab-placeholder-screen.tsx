import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { QuickAddFab } from '@/components/shell/quick-add-fab';
import { QuickAddSheet } from '@/components/shell/quick-add-sheet';
import { icon, type AppIconName } from '@/components/ui/app-icon';
import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import { EmptyState } from '@/components/ui/states';
import { useT, type TranslationKey } from '@/lib/i18n';

export type TabQuickAdd =
  | { mode: 'sheet' }
  | { mode: 'direct'; kind: 'expense' | 'income' };

export type TabPlaceholderScreenProps = {
  bodyKey: TranslationKey;
  iconName: AppIconName;
  quickAdd?: TabQuickAdd;
};

/**
 * Phase 0 tab shell placeholder. Wires the quick-add triggers defined in
 * DESIGN_SYSTEM.md §5: iOS header `+` (or Android FAB — extended on Home).
 */
export function TabPlaceholderScreen({ bodyKey, iconName, quickAdd }: TabPlaceholderScreenProps) {
  const t = useT();
  const [sheetVisible, setSheetVisible] = useState(false);

  const addLabel = quickAdd
    ? quickAdd.mode === 'direct'
      ? t(quickAdd.kind === 'expense' ? 'home.addExpense' : 'home.addIncome')
      : t('home.quickAdd.title')
    : '';

  const openAdd = () => {
    if (!quickAdd) return;
    if (quickAdd.mode === 'sheet') {
      setSheetVisible(true);
      return;
    }
    router.push({ pathname: '/transactions/new', params: { kind: quickAdd.kind } });
  };

  const showIosHeaderButton = Boolean(quickAdd) && Platform.OS === 'ios';
  const showAndroidFab = Boolean(quickAdd) && Platform.OS === 'android';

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
                onPress={openAdd}
                testID="tab-add-header-button"
              />
            ),
          }}
        />
      ) : null}

      <GlassCanvas>
        <ScrollView
          className="flex-1"
          contentContainerClassName={
            quickAdd ? 'flex-grow gap-4 p-4 pb-28' : 'flex-grow gap-4 p-4'
          }>
          <Badge label={t('placeholder.comingSoon')} tone="primary" />
          <EmptyState icon={iconName} message={t(bodyKey)} />
        </ScrollView>

        {showAndroidFab && quickAdd ? (
          <QuickAddFab
            label={addLabel}
            extended={quickAdd.mode === 'sheet'}
            onPress={openAdd}
            testID="tab-add-fab"
          />
        ) : null}

        {quickAdd?.mode === 'sheet' ? (
          <QuickAddSheet visible={sheetVisible} onDismiss={() => setSheetVisible(false)} />
        ) : null}
      </GlassCanvas>
    </>
  );
}
