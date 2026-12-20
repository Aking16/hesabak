import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';

import { ToastProvider } from '@/components/ui/toast';
import { Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { I18nProvider, useT } from '@/lib/i18n';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

import '@/global.css';

const FONT_MAP = {
  [Fonts.regular]: require('../../assets/fonts/Vazirmatn-UI-Regular.ttf'),
  [Fonts.medium]: require('../../assets/fonts/Vazirmatn-UI-Medium.ttf'),
  [Fonts.semibold]: require('../../assets/fonts/Vazirmatn-UI-SemiBold.ttf'),
  [Fonts.bold]: require('../../assets/fonts/Vazirmatn-UI-Bold.ttf'),
};

void SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash screen may already be hidden when the root layout remounts in dev.
});

const FORM_PRESENTATION = Platform.OS === 'web' ? 'modal' : 'formSheet';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_MAP);
  const ready = fontsLoaded || fontError != null;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (!ready) return null;

  return (
    <I18nProvider>
      <ToastProvider>
        <RootNavigator />
      </ToastProvider>
    </I18nProvider>
  );
}

function buildNavigationTheme(scheme: 'light' | 'dark'): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = nativeColors[scheme];

  return {
    ...base,
    dark: scheme === 'dark',
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.expense,
    },
    fonts: {
      regular: { fontFamily: Fonts.regular, fontWeight: '400' },
      medium: { fontFamily: Fonts.medium, fontWeight: '500' },
      bold: { fontFamily: Fonts.semibold, fontWeight: '600' },
      heavy: { fontFamily: Fonts.bold, fontWeight: '700' },
    },
  };
}

function RootNavigator() {
  const t = useT();
  const scheme = resolveScheme(useColorScheme());
  const colors = nativeColors[scheme];
  const navigationTheme = useMemo(() => buildNavigationTheme(scheme), [scheme]);

  const detailScreenOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: colors.background },
    headerTintColor: colors.primary,
    headerTitleStyle: { fontFamily: Fonts.semibold, color: colors.text },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: colors.background },
  } as const;

  const formScreenOptions = {
    ...detailScreenOptions,
    presentation: FORM_PRESENTATION,
    headerShown: Platform.OS === 'ios',
    sheetGrabberVisible: true,
  } as const;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />

        <Stack.Screen
          name="transactions/new"
          options={{ ...formScreenOptions, title: t('routes.transactionsNew') }}
        />
        <Stack.Screen
          name="transactions/[id]"
          options={{ ...formScreenOptions, title: t('routes.transactionsEdit') }}
        />
        <Stack.Screen
          name="accounts/index"
          options={{ ...detailScreenOptions, title: t('routes.accounts') }}
        />
        <Stack.Screen
          name="accounts/[id]"
          options={{ ...detailScreenOptions, title: t('routes.accountDetail') }}
        />
        <Stack.Screen
          name="categories"
          options={{ ...detailScreenOptions, title: t('routes.categories') }}
        />
        <Stack.Screen
          name="budgets"
          options={{ ...detailScreenOptions, title: t('routes.budgets') }}
        />
        <Stack.Screen
          name="recurring/index"
          options={{ ...detailScreenOptions, title: t('routes.recurring') }}
        />
        <Stack.Screen
          name="recurring/new"
          options={{ ...formScreenOptions, title: t('routes.recurringNew') }}
        />
        <Stack.Screen
          name="recurring/[id]"
          options={{ ...detailScreenOptions, title: t('routes.recurringDetail') }}
        />
        <Stack.Screen
          name="jobs/index"
          options={{ ...detailScreenOptions, title: t('routes.jobs') }}
        />
        <Stack.Screen
          name="jobs/new"
          options={{ ...formScreenOptions, title: t('routes.jobNew') }}
        />
        <Stack.Screen
          name="jobs/[id]"
          options={{ ...detailScreenOptions, title: t('routes.jobDetail') }}
        />
        <Stack.Screen
          name="hours/new"
          options={{ ...formScreenOptions, title: t('routes.hoursNew') }}
        />
        <Stack.Screen
          name="__design"
          options={{ ...detailScreenOptions, title: t('design.title') }}
        />
      </Stack>
    </ThemeProvider>
  );
}
