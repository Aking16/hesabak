import * as Expo from 'expo';
import { Platform } from 'react-native';

import { applyDirectionPreference } from '@/lib/appearance/platform';
import type { Locale } from '@/lib/i18n/types';

/**
 * Reloads the JS app so the layout direction (RTL/LTR) takes effect. Writes
 * the direction preference right before reloading — `I18nManager.isRTL` is
 * read once at bundle load, so the preference must be persisted first. Uses
 * `Expo.reloadAppAsync()` from `expo` — never `expo-updates` (D50). Web
 * reloads the page instead.
 */
export async function restartApp(locale?: Locale): Promise<void> {
  if (locale) {
    applyDirectionPreference(locale);
  }
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
      window.location.reload();
      return;
    }
  }
  await Expo.reloadAppAsync();
}
