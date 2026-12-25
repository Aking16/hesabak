import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { DirectionRoot } from '@/components/shell/direction-root';
import { RootGate } from '@/components/shell/root-gate';
import { ToastProvider } from '@/components/ui/toast';
import { Fonts } from '@/constants/theme';
import { OnboardingDraftProvider } from '@/features/onboarding/hooks/onboarding-draft-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  AppearanceProvider,
  useAppearance,
} from '@/lib/appearance/appearance-context';
import { applyDirectionPreference, applyThemeMode } from '@/lib/appearance/platform';
import { LedgerProvider, useLedger } from '@/lib/finance/ledger-context';
import { I18nProvider, detectDeviceLanguage, useT } from '@/lib/i18n';
import { resolveAppearanceSettings } from '@/lib/settings/appearance-schema';
import { appearanceRepository } from '@/lib/settings/ledger-appearance-repository';
import type { AppearanceSettings, SettingsErrorCode } from '@/lib/settings/types';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

import '@/global.css';

const FONT_MAP = {
  [Fonts.regular]: require('../../assets/fonts/Vazirmatn-UI-Regular.ttf'),
  [Fonts.medium]: require('../../assets/fonts/Vazirmatn-UI-Medium.ttf'),
  [Fonts.semibold]: require('../../assets/fonts/Vazirmatn-UI-SemiBold.ttf'),
  [Fonts.bold]: require('../../assets/fonts/Vazirmatn-UI-Bold.ttf'),
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
};

void SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash screen may already be hidden when the root layout remounts in dev.
});

const FORM_PRESENTATION = Platform.OS === 'web' ? 'modal' : 'formSheet';

type BootState = {
  settings: AppearanceSettings;
  loadError: SettingsErrorCode | null;
};

/**
 * Persists the native host chrome's direction preference once per JS runtime.
 * App layout direction mirrors live from the locale via `DirectionRoot`; this
 * preference only aligns native chrome outside the React root on real builds,
 * where it is read on the next runtime start (self-heals stored settings /
 * device locale).
 */
let launchDirectionApplied = false;

/**
 * The entry route is the anchor of the root stack. Protected deep links that
 * fall back to it always resolve through `index` instead of landing on an
 * empty stack.
 */
export const unstable_settings = {
  anchor: 'index',
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_MAP);
  const [boot, setBoot] = useState<BootState | null>(null);
  const fontsReady = fontsLoaded || fontError != null;
  const ready = fontsReady && boot != null;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await appearanceRepository.load();
      const settings = resolveAppearanceSettings(
        result.ok ? result.data : null,
        detectDeviceLanguage()
      );

      if (!launchDirectionApplied) {
        launchDirectionApplied = true;
        applyDirectionPreference(settings.language);
      }
      applyThemeMode(settings.theme);

      if (!cancelled) {
        setBoot({ settings, loadError: result.ok ? null : result.error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (!ready || !boot) return null;

  return (
    <AppearanceProvider
      initialSettings={boot.settings}
      initialLoadError={boot.loadError}
      repository={appearanceRepository}>
      <RootProviders />
    </AppearanceProvider>
  );
}

function RootProviders() {
  const { settings } = useAppearance();

  return (
    <I18nProvider
      locale={settings.language}
      digits={settings.digits}
      calendar={settings.calendar}
      currencyDisplay={settings.currencyDisplay}>
      <DirectionRoot>
        <ToastProvider>
          <LedgerProvider>
            <OnboardingDraftProvider initialLanguage={settings.language}>
              <RootNavigator />
            </OnboardingDraftProvider>
          </LedgerProvider>
        </ToastProvider>
      </DirectionRoot>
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
  const ledger = useLedger();
  const scheme = resolveScheme(useColorScheme());
  const colors = nativeColors[scheme];
  const navigationTheme = useMemo(() => buildNavigationTheme(scheme), [scheme]);
  const completed =
    ledger.status === 'ready' &&
    ledger.data?.ledger.onboardingComplete === true;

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
    <RootGate>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />

          <Stack.Protected guard={completed} redirectTo="(onboarding)">
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

            <Stack.Screen
              name="transactions/new"
              options={{ ...formScreenOptions, title: t('routes.transactionsNew') }}
            />
            <Stack.Screen
              name="transactions/[id]"
              options={{ ...formScreenOptions, title: t('routes.transactionsEdit') }}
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
              name="settings"
              options={{ ...detailScreenOptions, title: t('routes.settings') }}
            />
            <Stack.Screen name="expenses" options={{ headerShown: false }} />
            <Stack.Screen name="incomes" options={{ headerShown: false }} />
            <Stack.Screen name="analysis" options={{ headerShown: false }} />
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
          </Stack.Protected>

          <Stack.Protected guard={!completed} redirectTo="(tabs)">
            <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </RootGate>
  );
}
