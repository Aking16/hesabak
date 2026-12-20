/**
 * Palette for the active colour scheme, sourced from the TS token mirror.
 * Prefer semantic NativeWind classes in components; use this for APIs that
 * need raw colour values.
 */

import { useColorScheme } from '@/hooks/use-color-scheme';
import { nativeColors } from '@/theme/native-colors';

export function useTheme() {
  const scheme = useColorScheme();
  return nativeColors[scheme === 'dark' ? 'dark' : 'light'];
}
