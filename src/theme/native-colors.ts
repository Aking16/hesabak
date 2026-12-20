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
  income: string;
  expense: string;
  transfer: string;
  warning: string;
  overBudget: string;
  primarySoft: string;
  incomeSoft: string;
  expenseSoft: string;
  warningSoft: string;
  chart: readonly [string, string, string, string, string, string];
};

export const nativeColors: Record<'light' | 'dark', AppColors> = {
  light: {
    background: '#F5F2EC',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#ECE7DF',
    border: '#E2DACD',
    borderStrong: '#857B6E',
    text: '#1C1917',
    textMuted: '#6B6259',
    primary: '#0B6E75',
    primaryForeground: '#FFFFFF',
    income: '#0F7A4A',
    expense: '#BE3A2B',
    transfer: '#2B5BB5',
    warning: '#9A5B05',
    overBudget: '#A82A1C',
    primarySoft: 'rgba(11, 110, 117, 0.12)',
    incomeSoft: 'rgba(15, 122, 74, 0.12)',
    expenseSoft: 'rgba(190, 58, 43, 0.12)',
    warningSoft: 'rgba(154, 91, 5, 0.12)',
    chart: ['#0B6E75', '#C2740C', '#3B5BDB', '#B5475B', '#5E7F2E', '#8A5A3C'],
  },
  dark: {
    background: '#111110',
    surface: '#1B1A18',
    surfaceRaised: '#252320',
    surfaceSunken: '#141312',
    border: '#332F2A',
    borderStrong: '#756C60',
    text: '#F5F2EC',
    textMuted: '#A9A196',
    primary: '#5AC8CF',
    primaryForeground: '#062A2D',
    income: '#46C886',
    expense: '#F77E70',
    transfer: '#84A6F5',
    warning: '#E6B24E',
    overBudget: '#F47266',
    primarySoft: 'rgba(90, 200, 207, 0.12)',
    incomeSoft: 'rgba(70, 200, 134, 0.12)',
    expenseSoft: 'rgba(247, 126, 112, 0.12)',
    warningSoft: 'rgba(230, 178, 78, 0.12)',
    chart: ['#5AC8CF', '#E0A040', '#84A6F5', '#E2859A', '#9FC168', '#C7997A'],
  },
};

export type ThemeScheme = keyof typeof nativeColors;

export function resolveScheme(scheme: ColorSchemeName | null | undefined): ThemeScheme {
  return scheme === 'dark' ? 'dark' : 'light';
}

export function getNativeColors(scheme: ColorSchemeName | null | undefined): AppColors {
  return nativeColors[resolveScheme(scheme)];
}
