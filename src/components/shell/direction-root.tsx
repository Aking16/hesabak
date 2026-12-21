import { LocaleProvider } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { useI18n } from '@/lib/i18n';

/**
 * Drives layout direction explicitly from the locale-derived `isRtl`.
 *
 * `LocaleProvider` feeds `useLocale()` in expo-router's navigation UI (native
 * stack headers, back buttons, vendored tabs). The root `View`'s `direction`
 * style is resolved by Yoga and propagated to native views, so logical styles
 * (`ms-*`, `me-*`, start/end) mirror without relying on `I18nManager.isRTL` —
 * which Expo Go Android can never flip because its host manifest lacks
 * `android:supportsRtl`.
 */
export function DirectionRoot({ children }: PropsWithChildren) {
  const { direction } = useI18n();

  return (
    <LocaleProvider direction={direction}>
      <View
        testID="direction-root"
        collapsable={false}
        style={{ flex: 1, direction }}>
        {children}
      </View>
    </LocaleProvider>
  );
}
