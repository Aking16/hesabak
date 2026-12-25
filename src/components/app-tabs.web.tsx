import {
  Tabs,
  TabList,
  TabSlot,
  TabTrigger,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { TAB_DEFINITIONS } from '@/components/shell/tab-config';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { GradientFill } from '@/components/ui/gradient-fill';
import { MaxContentWidth } from '@/constants/theme';
import { useT } from '@/lib/i18n';

export default function AppTabs() {
  const t = useT();

  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <CustomTabList>
          {TAB_DEFINITIONS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.webIcon}>{t(tab.labelKey)}</TabButton>
            </TabTrigger>
          ))}
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: AppIconName;
  };

export function TabButton({ children, isFocused, icon: tabIcon, ...props }: TabButtonProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused ? styles.tabButtonFocused : null,
        pressed ? styles.pressed : null,
      ]}>
      {isFocused ? (
        <GradientFill
          tone="primary"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <AppIcon name={tabIcon} size={22} tone={isFocused ? 'onGradient' : 'muted'} />
      <AppText
        role="caption"
        tone={isFocused ? 'onGradient' : 'muted'}
        className={isFocused ? 'font-vazir-semibold' : 'font-vazir-medium'}>
        {children}
      </AppText>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <GlassSurface
        tier="chrome"
        radius="card"
        variant="raised"
        sheen={false}
        className="w-full flex-row items-stretch justify-around gap-1 p-1.5"
        style={styles.tabSurface}>
        {props.children}
      </GlassSurface>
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
  tabListContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },
  tabSurface: {
    maxWidth: MaxContentWidth,
  },
  tabButton: {
    position: 'relative',
    overflow: 'hidden',
    minHeight: 48,
    minWidth: 56,
    flex: 1,
    maxWidth: MaxContentWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  tabButtonFocused: {
    borderWidth: 0,
  },
  pressed: {
    opacity: 0.7,
  },
});
