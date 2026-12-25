/**
 * Shared allowlists, guards, and text rules for ledger validation.
 * Pure functions only — no React, no storage, no implicit coercion.
 */

import type {
  AccountType,
  Calendar,
  CategoryColorKey,
  CategoryIconKey,
  CategoryKind,
  BudgetPeriod,
  CurrencyDisplay,
  DigitStyle,
  FontScale,
  Language,
  ThemeMode,
} from '../types';

export const ACCOUNT_NAME_MAX_LENGTH = 60;
export const CATEGORY_NAME_MAX_LENGTH = 40;
export const PROFILE_NAME_MAX_LENGTH = 40;
export const NOTE_MAX_LENGTH = 280;
export const ID_MAX_LENGTH = 64;
export const MAX_MONEY_AMOUNT = 999_999_999_999_999;

export const ACCOUNT_TYPES = ['cash', 'bank', 'card'] as const satisfies readonly AccountType[];
export const CATEGORY_KINDS = ['expense', 'income'] as const satisfies readonly CategoryKind[];
export const CATEGORY_COLORS = [
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'chart-6',
] as const satisfies readonly CategoryColorKey[];
export const CATEGORY_ICONS = [
  'food',
  'transport',
  'housing',
  'bills',
  'shopping',
  'health',
  'education',
  'entertainment',
  'gifts',
  'other',
  'salary',
  'freelance',
  'business',
  'investment',
  'gift',
  'wallet',
  'home',
  'car',
  'phone',
  'coffee',
  'heart',
  'book',
  'game',
  'star',
] as const satisfies readonly CategoryIconKey[];
export const LANGUAGES = ['fa', 'en'] as const satisfies readonly Language[];
export const CALENDARS = ['jalali', 'gregorian'] as const satisfies readonly Calendar[];
export const THEME_MODES = ['system', 'light', 'dark'] as const satisfies readonly ThemeMode[];
export const FONT_SCALES = ['small', 'medium', 'large'] as const satisfies readonly FontScale[];
export const CURRENCY_DISPLAYS = ['toman', 'rial'] as const satisfies readonly CurrencyDisplay[];
export const DIGIT_STYLES = ['latin', 'persian'] as const satisfies readonly DigitStyle[];
export const BUDGET_PERIODS = ['daily', 'weekly', 'monthly'] as const satisfies readonly BudgetPeriod[];

// Control characters and bidi overrides can visually reorder or hide text.
// ZWNJ (\u200C), newline and tab are preserved.
const UNSAFE_TEXT_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u202A-\u202E\u2066-\u2069]/g;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[]
): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function isAccountType(value: unknown): value is AccountType {
  return isOneOf(value, ACCOUNT_TYPES);
}

export function isCategoryKind(value: unknown): value is CategoryKind {
  return isOneOf(value, CATEGORY_KINDS);
}

export function isCategoryColor(value: unknown): value is CategoryColorKey {
  return isOneOf(value, CATEGORY_COLORS);
}

export function isCategoryIcon(value: unknown): value is CategoryIconKey {
  return isOneOf(value, CATEGORY_ICONS);
}

export function isLanguage(value: unknown): value is Language {
  return isOneOf(value, LANGUAGES);
}

export function isCalendar(value: unknown): value is Calendar {
  return isOneOf(value, CALENDARS);
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return isOneOf(value, THEME_MODES);
}

export function isFontScale(value: unknown): value is FontScale {
  return isOneOf(value, FONT_SCALES);
}

export function isCurrencyDisplay(value: unknown): value is CurrencyDisplay {
  return isOneOf(value, CURRENCY_DISPLAYS);
}

export function isDigitStyle(value: unknown): value is DigitStyle {
  return isOneOf(value, DIGIT_STYLES);
}

/** Removes bidi overrides/control chars and trims outer whitespace. */
export function cleanText(value: string): string {
  return value.replace(UNSAFE_TEXT_PATTERN, '').trim();
}

export function isSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

/** Integer Toman within the 15-digit security cap. */
export function isValidMoneyAmount(value: unknown): value is number {
  return isSafeInteger(value) && Math.abs(value) <= MAX_MONEY_AMOUNT;
}

export function isPositiveMoneyAmount(value: unknown): value is number {
  return isValidMoneyAmount(value) && value > 0;
}

const ISO_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

export function isIsoDateTime(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    ISO_TIMESTAMP_PATTERN.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

const ID_PATTERN = /^[A-Za-z0-9:_-]{1,64}$/;

export function isValidId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}
