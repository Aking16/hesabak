import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';

export type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  testID?: string;
};

/**
 * Top-of-tab header with safe-area padding (the headless tab shell has no
 * native navigation header). Mirrors automatically with the app direction.
 */
export function ScreenHeader({ title, subtitle, actions, testID }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      testID={testID}
      style={{ paddingTop: insets.top + 12 }}
      className="flex-row items-center justify-between gap-3 bg-background px-4 pb-2">
      <View className="min-w-0 flex-1 gap-0.5">
        <AppText role="title" accessibilityRole="header" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText role="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {actions ? <View className="shrink-0 flex-row items-center gap-1">{actions}</View> : null}
    </View>
  );
}
