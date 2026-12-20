import { Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type TabStackProps = {
  title: string;
  largeTitle?: boolean;
  children?: ReactNode;
};

/**
 * Native per-tab Stack. Owns the native header, large-title behaviour and
 * tab-local pushed screens (DESIGN_SYSTEM.md §3).
 */
export function TabStack({ title, largeTitle = false, children }: TabStackProps) {
  const colors = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        title,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          fontFamily: Fonts.semibold,
          color: colors.text,
        },
        headerShadowVisible: false,
        headerLargeTitleEnabled: largeTitle,
        headerLargeTitleShadowVisible: false,
        headerLargeTitleStyle: { fontFamily: Fonts.bold },
        contentStyle: { backgroundColor: colors.background },
      }}>
      {children}
    </Stack>
  );
}
