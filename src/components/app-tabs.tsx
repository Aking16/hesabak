import {
  Tabs,
  TabList,
  TabSlot,
  TabTrigger,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { Children, useState, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuickAddSheet } from '@/components/shell/quick-add-sheet';
import { TAB_DEFINITIONS, type TabDefinition } from '@/components/shell/tab-config';
import { AppIcon, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { MaxContentWidth } from '@/constants/theme';
import { useT } from '@/lib/i18n';

/**
 * Shared headless tab shell for native and web: four mirrored bottom tabs, a
 * prominent centered quick-log FAB, and the in-sheet quick-log keypad.
 */
export default function AppTabs() {
  const t = useT();
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  return (
    <>
      <Tabs style={styles.root}>
        <TabSlot style={styles.slot} />
        <TabList asChild>
          <CustomTabBar onQuickAdd={() => setQuickAddVisible(true)}>
            {TAB_DEFINITIONS.map((tab) => (
              <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
                <TabButton icon={tab.webIcon} tabName={tab.name}>
                  {t(tab.labelKey)}
                </TabButton>
              </TabTrigger>
            ))}
          </CustomTabBar>
        </TabList>
      </Tabs>
      <QuickAddSheet
        visible={quickAddVisible}
        onDismiss={() => setQuickAddVisible(false)}
      />
    </>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: AppIconName;
    /** Stable tab identifier used for testID and analytics-style hooks. */
    tabName?: string;
  };

export function TabButton({
  children,
  isFocused,
  icon: tabIcon,
  tabName,
  ...props
}: TabButtonProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      testID={`tab-trigger-${tabName ?? (children as string) ?? ''}`}
      style={({ pressed }) => [styles.tabButton, pressed ? styles.pressed : null]}>
      <AppIcon name={tabIcon} size={22} tone={isFocused ? 'primary' : 'muted'} />
      <AppText role="caption" tone={isFocused ? 'primary' : 'muted'} numberOfLines={1}>
        {children}
      </AppText>
    </Pressable>
  );
}

const QUICK_ADD_ICON = icon('plus', 'add');

function QuickAddButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID="tab-quick-add"
      hitSlop={4}
      className="h-14 w-14 items-center justify-center rounded-full bg-primary shadow-raised active:opacity-90"
      style={styles.fab}>
      <AppIcon name={QUICK_ADD_ICON} size={26} tone="onPrimary" />
    </Pressable>
  );
}

type CustomTabBarProps = Omit<TabListProps, 'children'> & {
  children?: ReactNode;
  onQuickAdd: () => void;
};

/**
 * Tab bar body. Inserted between the two halves of `TAB_DEFINITIONS`: the list
 * is rendered in logical order, so RTL mirrors the whole bar automatically.
 */
export function CustomTabBar({ children, onQuickAdd, ...props }: CustomTabBarProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const items = Children.toArray(children);
  const midpoint = Math.ceil(items.length / 2);

  return (
    <View
      {...props}
      testID="tab-bar"
      style={[
        styles.barHost,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}>
      <View style={styles.barRow}>
        {items.slice(0, midpoint)}
        <View style={styles.fabSlot}>
          <QuickAddButton onPress={onQuickAdd} label={t('quickLog.title')} />
        </View>
        {items.slice(midpoint)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  barHost: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  barRow: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    gap: 4,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  tabButton: {
    minHeight: 52,
    minWidth: 56,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  fabSlot: {
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    marginTop: -22,
  },
});

export type { TabDefinition };
