import { Stack } from 'expo-router';

import { Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useT } from '@/lib/i18n';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

/**
 * Two-step onboarding stack. The anchor keeps Preferences below the account
 * step even when a relaunch resumes directly on `(onboarding)/account`, so the
 * native back button always leads to Preferences instead of leaving onboarding.
 */
export const unstable_settings = {
  anchor: 'preferences',
};

export default function OnboardingLayout() {
  const t = useT();
  const scheme = resolveScheme(useColorScheme());
  const colors = nativeColors[scheme];

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          fontFamily: Fonts.semibold,
          color: colors.text,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen
        name="preferences"
        options={{
          title: t('onboarding.preferences.title'),
          headerBackVisible: false,
        }}
      />
      <Stack.Screen
        name="account"
        options={{
          title: t('onboarding.account.title'),
        }}
      />
    </Stack>
  );
}
