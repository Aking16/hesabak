import * as Expo from 'expo';
import { Platform } from 'react-native';

/**
 * Reloads the JS app so the launch-time layout direction (RTL/LTR) takes
 * effect. Uses `Expo.reloadAppAsync()` from `expo` — never `expo-updates`
 * (D50). Web reloads the page instead.
 */
export async function restartApp(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
      window.location.reload();
      return;
    }
  }
  await Expo.reloadAppAsync();
}
