/**
 * Platform bridges for appearance preferences.
 *
 * Theme override goes through `Appearance.setColorScheme()` (RN 0.88 accepts
 * `'light' | 'dark' | 'auto'`), which drives `useColorScheme()`, NativeWind's
 * dark tokens, the router theme, status bar and native chrome.
 *
 * Layout direction is only ever applied at launch from the stored language;
 * nothing calls `I18nManager.forceRTL` during a live session.
 */

import { Appearance, I18nManager, Platform } from 'react-native';

import type { Locale } from '@/lib/i18n/types';
import type { ThemeMode } from '@/lib/settings/types';

export function applyThemeMode(theme: ThemeMode): void {
  // react-native-web has no `setColorScheme`; system theme remains in charge there.
  if (typeof Appearance.setColorScheme !== 'function') return;
  Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
}

/** Pure direction rule: Persian is RTL, English is LTR. */
export function resolveLaunchIsRtl(locale: Locale): boolean {
  return locale === 'fa';
}

/**
 * Applies the stored language's layout direction. Call once from the root
 * boot sequence before the first app render — never from a component render.
 */
export function applyLaunchDirection(locale: Locale): void {
  const isRtl = resolveLaunchIsRtl(locale);

  if (typeof I18nManager.allowRTL === 'function') {
    I18nManager.allowRTL(true);
  }
  if (typeof I18nManager.forceRTL === 'function') {
    I18nManager.forceRTL(isRtl);
  }

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }
}
