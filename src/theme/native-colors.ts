/**
 * Read-only TypeScript mirror of the colour tokens in `src/global.css`.
 *
 * Use this only for APIs that need a raw colour value (router theme, status
 * bar, charts, symbol tint, Reanimated static colours). Feature code and
 * `src/components/ui` must use NativeWind semantic classes instead. Parity
 * with `src/global.css` is enforced by `src/theme/__tests__/tokens-test.ts`.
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
  incomeAccent: string;
  expenseAccent: string;
  warningAccent: string;
  primarySoft: string;
  incomeSoft: string;
  expenseSoft: string;
  warningSoft: string;
  chart: readonly [string, string, string, string, string, string];
};

export const nativeColors: Record<'light' | 'dark', AppColors> = {
  light: {
    background: '#F7F7F5',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#F8F8F6',
    border: '#E7E5E0',
    borderStrong: '#857E73',
    text: '#111827',
    textMuted: '#6B7280',
    primary: '#0F766E',
    primaryForeground: '#FFFFFF',
    income: '#047857',
    expense: '#BE123C',
    transfer: '#1D4ED8',
    warning: '#B45309',
    overBudget: '#DC2626',
    incomeAccent: '#10B981',
    expenseAccent: '#E11D48',
    warningAccent: '#D97706',
    primarySoft: 'rgba(15, 118, 110, 0.12)',
    incomeSoft: 'rgba(4, 120, 87, 0.12)',
    expenseSoft: 'rgba(190, 18, 60, 0.12)',
    warningSoft: 'rgba(180, 83, 9, 0.12)',
    chart: ['#0F766E', '#B45309', '#1D4ED8', '#BE123C', '#4D7C0F', '#7C3AED'],
  },
  dark: {
    background: '#0F1216',
    surface: '#171B21',
    surfaceRaised: '#1D222A',
    surfaceSunken: '#12161B',
    border: '#262C36',
    borderStrong: '#8B95A3',
    text: '#F3F4F6',
    textMuted: '#9CA3AF',
    primary: '#2DD4BF',
    primaryForeground: '#042F2E',
    income: '#34D399',
    expense: '#FB7185',
    transfer: '#60A5FA',
    warning: '#FBBF24',
    overBudget: '#F87171',
    incomeAccent: '#34D399',
    expenseAccent: '#FB7185',
    warningAccent: '#FBBF24',
    primarySoft: 'rgba(45, 212, 191, 0.12)',
    incomeSoft: 'rgba(52, 211, 153, 0.12)',
    expenseSoft: 'rgba(251, 113, 133, 0.12)',
    warningSoft: 'rgba(251, 191, 36, 0.12)',
    chart: ['#2DD4BF', '#FBBF24', '#60A5FA', '#FB7185', '#A3E635', '#C4B5FD'],
  },
};

export type ThemeScheme = keyof typeof nativeColors;

export function resolveScheme(scheme: ColorSchemeName | null | undefined): ThemeScheme {
  return scheme === 'dark' ? 'dark' : 'light';
}

export function getNativeColors(scheme: ColorSchemeName | null | undefined): AppColors {
  return nativeColors[resolveScheme(scheme)];
}
