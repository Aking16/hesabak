/**
 * Platform bridges for appearance preferences.
 *
 * Theme override goes through `Appearance.setColorScheme()` (RN 0.88 accepts
 * `'light' | 'dark' | 'auto'`), which drives `useColorScheme()`, NativeWind's
 * dark tokens, the router theme, status bar and native chrome.
 *
 * Layout direction: the app's own layout mirrors live from the locale-derived
 * `isRtl` via `DirectionRoot` (`LocaleProvider` + explicit `direction`). The
 * native preference (`forceRTL`/`allowRTL`) is only persisted for native host
 * chrome on real builds, because `I18nManager.isRTL` is captured once when
 * `react-native` is imported. Writing it never flips the live runtime.
 */

import { Appearance, I18nManager, Platform } from 'react-native';

import type { Locale } from '@/lib/i18n/types';
import type { ThemeMode } from '@/lib/settings/types';

export function applyThemeMode(theme: ThemeMode): void {
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (theme === 'system') {
        if (root.dataset) delete root.dataset.theme;
        root.removeAttribute?.('data-theme');
      } else {
        if (root.dataset) root.dataset.theme = theme;
        root.setAttribute?.('data-theme', theme);
      }
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      const event = typeof Event === 'function' ? new Event('hesabak-theme-change') : undefined;
      if (event) window.dispatchEvent(event);
    }
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
    }
    return;
  }

  // react-native-web has no `setColorScheme`; the document attribute above
  // drives tokens and `useColorScheme` there.
  if (typeof Appearance.setColorScheme !== 'function') return;
  Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
}

/** Pure direction rule: Persian is RTL, English is LTR. */
export function resolveLaunchIsRtl(locale: Locale): boolean {
  return locale === 'fa';
}

/**
 * Persists the native layout direction preference for the chosen language.
 *
 * Native: writes `allowRTL(true)` + `forceRTL(isRtl)` so a real build's native
 * host chrome (system UI outside the React root) matches the locale on the
 * next runtime start. Safe to call whenever the language changes — it takes
 * effect on the next reload, never live. The app's own layout mirrors live via
 * `DirectionRoot`, independent of this preference.
 *
 * Web: updates the document direction immediately.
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
