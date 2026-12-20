/**
 * Platform bridges for appearance preferences.
 *
 * Theme override goes through `Appearance.setColorScheme()` (RN 0.88 accepts
 * `'light' | 'dark' | 'auto'`), which drives `useColorScheme()`, NativeWind's
 * dark tokens, the router theme, status bar and native chrome.
 *
 * Layout direction: `I18nManager.forceRTL` only persists a native preference
 * and applies on the next app reload — `I18nManager.isRTL` is captured once
 * when `react-native` is imported. The preference must therefore be written
 * when the language changes (and at boot), so the subsequent reload starts
 * with the correct direction. Calling it mid-session never flips the live
 * runtime.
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
 * Persists the layout direction preference for the chosen language.
 *
 * Native: writes `allowRTL(true)` + `forceRTL(isRtl)`. Safe to call whenever
 * the language changes — it takes effect on the next reload, never live. Also
 * called once at boot so stored settings self-heal stale preferences.
 *
 * Web: updates the document direction immediately; no restart is needed.
 */
export function applyDirectionPreference(locale: Locale): void {
  const isRtl = resolveLaunchIsRtl(locale);

  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
      document.documentElement.lang = locale;
    }
    return;
  }

  if (typeof I18nManager.allowRTL === 'function') {
    I18nManager.allowRTL(true);
  }
  if (typeof I18nManager.forceRTL === 'function') {
    I18nManager.forceRTL(isRtl);
  }
}

/**
 * True when the current JS runtime started with a different layout direction
 * than `locale` requires (first launch on a Persian device, or a stale native
 * preference from an older build). The boot helper has already written the
 * desired preference, so one restart applies it. Always false on web, where
 * direction changes live via the document `dir` attribute.
 */
export function isDirectionOutOfSync(locale: Locale): boolean {
  if (Platform.OS === 'web') return false;
  return I18nManager.isRTL !== resolveLaunchIsRtl(locale);
}

/** Direction changes can be applied live on web; native needs a restart. */
export function directionChangeNeedsRestart(): boolean {
  return Platform.OS !== 'web';
}
