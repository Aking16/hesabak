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
} as const;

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
  control: 16,
  card: 24,
  hero: 28,
  sheet: 32,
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
