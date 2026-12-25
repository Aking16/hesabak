/**
 * Non-colour design constants. Colour tokens live in `src/global.css` (CSS)
 * and `src/theme/native-colors.ts` (TS mirror).
 */

import { Platform } from 'react-native';

export const Fonts = {
  regular: 'VazirmatnUI-Regular',
  medium: 'VazirmatnUI-Medium',
  semibold: 'VazirmatnUI-SemiBold',
  bold: 'VazirmatnUI-Bold',
  inter: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemibold: 'Inter_600SemiBold',
  interBold: 'Inter_700Bold',
} as const;

export type LocaleFontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

/** Locale-aware font family: Vazirmatn for Persian, Inter for English. */
export function localeFontFamily(
  locale: 'fa' | 'en',
  weight: LocaleFontWeight = 'regular'
): string {
  if (locale === 'fa') return Fonts[weight];
  switch (weight) {
    case 'bold':
      return Fonts.interBold;
    case 'semibold':
      return Fonts.interSemibold;
    case 'medium':
      return Fonts.interMedium;
    default:
      return Fonts.inter;
  }
}

/** 4-pt spacing grid (DESIGN_SYSTEM.md §2.4). */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
  /** @deprecated Starter aliases until the starter components are removed. */
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radii = {
  chip: 12,
  control: 14,
  card: 20,
  hero: 24,
  sheet: 28,
  pill: 999,
} as const;

export const TouchTarget = {
  ios: 44,
  android: 48,
} as const;

export const Motion = {
  fast: 120,
  standard: 200,
  slow: 280,
  slower: 380,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
