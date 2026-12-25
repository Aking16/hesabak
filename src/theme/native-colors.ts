/**
 * Read-only TypeScript mirror of the colour tokens in `src/global.css`.
 *
 * Use this only for APIs that need a raw colour value (NativeTabs, router
 * theme, status bar, charts, symbol tint, Reanimated static colours). Feature
 * code and `src/components/ui` must use NativeWind semantic classes instead.
 * Parity with `src/global.css` is enforced by `src/theme/__tests__/tokens-test.ts`.
 */

import type { ColorSchemeName } from 'react-native';

export type AppColors = {
  background: string;
  surface: string;
  surfaceRaised: string;
  surfaceSunken: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryForeground: string;
  onGradient: string;
  income: string;
  expense: string;
  transfer: string;
  warning: string;
  overBudget: string;
  glass: string;
  glassRaised: string;
  glassSunken: string;
  hairline: string;
  hairlineHighlight: string;
  scrim: string;
  primarySoft: string;
  incomeSoft: string;
  expenseSoft: string;
  warningSoft: string;
  chart: readonly [string, string, string, string, string, string];
};

export const nativeColors: Record<'light' | 'dark', AppColors> = {
  light: {
    background: '#F3F1FB',
    surface: '#FFFFFF',
    surfaceRaised: '#FCFAFF',
    surfaceSunken: '#ECE6FA',
    border: '#DDD6F0',
    borderStrong: '#6B5E8C',
    text: '#16161D',
    textMuted: '#5A5A68',
    primary: '#6D28D9',
    primaryForeground: '#FFFFFF',
    onGradient: '#FFFFFF',
    income: '#047857',
    expense: '#BE123C',
    transfer: '#3B5BDB',
    warning: '#92400E',
    overBudget: '#9F1239',
    glass: 'rgba(255, 255, 255, 0.72)',
    glassRaised: 'rgba(255, 255, 255, 0.82)',
    glassSunken: 'rgba(17, 17, 26, 0.05)',
    hairline: 'rgba(255, 255, 255, 0.9)',
    hairlineHighlight: 'rgba(255, 255, 255, 0.95)',
    scrim: 'rgba(17, 17, 26, 0.32)',
    primarySoft: 'rgba(109, 40, 217, 0.12)',
    incomeSoft: 'rgba(4, 120, 87, 0.12)',
    expenseSoft: 'rgba(190, 18, 60, 0.12)',
    warningSoft: 'rgba(146, 64, 14, 0.12)',
    chart: ['#6D28D9', '#2563EB', '#BE185D', '#0F7A4A', '#9A6700', '#0E7490'],
  },
  dark: {
    background: '#0B0B12',
    surface: '#15121F',
    surfaceRaised: '#201B30',
    surfaceSunken: '#0F0D17',
    border: '#2E2944',
    borderStrong: '#8E86A8',
    text: '#F5F5F7',
    textMuted: '#A9A9B8',
    primary: '#C0A7FF',
    primaryForeground: '#1A102E',
    onGradient: '#FFFFFF',
    income: '#34D399',
    expense: '#FB7185',
    transfer: '#7FA6FF',
    warning: '#FBBF24',
    overBudget: '#FF6F85',
    glass: 'rgba(255, 255, 255, 0.07)',
    glassRaised: 'rgba(255, 255, 255, 0.1)',
    glassSunken: 'rgba(0, 0, 0, 0.28)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    hairlineHighlight: 'rgba(255, 255, 255, 0.3)',
    scrim: 'rgba(6, 6, 12, 0.58)',
    primarySoft: 'rgba(192, 167, 255, 0.12)',
    incomeSoft: 'rgba(52, 211, 153, 0.12)',
    expenseSoft: 'rgba(251, 113, 133, 0.12)',
    warningSoft: 'rgba(251, 191, 36, 0.12)',
    chart: ['#B794FF', '#7C9BFF', '#FF8FB8', '#5FE3C0', '#F6C86B', '#6BCBFF'],
  },
};

export type ThemeScheme = keyof typeof nativeColors;

export function resolveScheme(scheme: ColorSchemeName | null | undefined): ThemeScheme {
  return scheme === 'dark' ? 'dark' : 'light';
}

export function getNativeColors(scheme: ColorSchemeName | null | undefined): AppColors {
  return nativeColors[resolveScheme(scheme)];
}
