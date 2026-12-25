import type { Calendar } from '@/lib/finance/types';
import type { CurrencyDisplay, DigitStyle } from '@/lib/settings/types';

import type { Locale } from './types';

const INTL_LOCALE: Record<Locale, string> = {
  fa: 'fa-IR',
  en: 'en-US',
};

const CALENDAR_EXTENSION: Record<Calendar, string> = {
  jalali: 'persian',
  gregorian: 'gregory',
};

const DIGIT_EXTENSION: Record<DigitStyle, string> = {
  latin: 'latn',
  persian: 'arabext',
};

const CURRENCY_LABEL: Record<CurrencyDisplay, Record<Locale, string>> = {
  toman: {
    fa: 'تومان',
    en: 'Toman',
  },
  rial: {
    fa: 'ریال',
    en: 'Rial',
  },
};

/** Locale digits are the default when no explicit display preference is given. */
export function defaultDigitsForLocale(locale: Locale): DigitStyle {
  return locale === 'fa' ? 'persian' : 'latin';
}

function withUnicodeExtensions(
  locale: Locale,
  options: { calendar?: Calendar; digits?: DigitStyle }
): string {
  const extensions: string[] = [];
  if (options.calendar) extensions.push(`ca-${CALENDAR_EXTENSION[options.calendar]}`);
  if (options.digits) extensions.push(`nu-${DIGIT_EXTENSION[options.digits]}`);
  return extensions.length > 0
    ? `${INTL_LOCALE[locale]}-u-${extensions.join('-')}`
    : INTL_LOCALE[locale];
}

function resolveIntlLocale(locale: Locale, options: { calendar?: Calendar; digits?: DigitStyle }): string {
  const digits = options.digits ?? defaultDigitsForLocale(locale);
  return withUnicodeExtensions(locale, { ...options, digits });
}

/**
 * Formats a number with the chosen digit system and grouping separators.
 * Omit `digits` to follow the locale (fa → Persian digits, en → Latin).
 */
export function formatNumber(
  value: number,
  locale: Locale,
  digits?: DigitStyle
): string {
  return new Intl.NumberFormat(resolveIntlLocale(locale, { digits })).format(value);
}

/**
 * Converts a value stored in Toman into the unit shown on screen. Display
 * only — inputs, storage, and exports always stay in Toman (D23).
 */
export function toDisplayAmount(value: number, display: CurrencyDisplay = 'toman'): number {
  return display === 'rial' ? value * 10 : value;
}

export function getCurrencyLabel(locale: Locale, display: CurrencyDisplay = 'toman'): string {
  return CURRENCY_LABEL[display][locale];
}

/**
 * Formats a value stored in Toman in the active display unit (Toman or
 * Rial). Display only; never parse the result back.
 */
export function formatCurrency(
  value: number,
  locale: Locale,
  display: CurrencyDisplay = 'toman',
  digits?: DigitStyle
): string {
  const displayed = Math.round(toDisplayAmount(value, display));
  return `${formatNumber(displayed, locale, digits)} ${getCurrencyLabel(locale, display)}`;
}

export type DateFormatOptions = {
  dateStyle?: 'short' | 'medium' | 'long';
  digits?: DigitStyle;
};

const DATE_STRING_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function toDate(value: Date | string): Date {
  if (typeof value !== 'string') return value;
  // A calendar-neutral `DateString` is a civil day, not a UTC instant; parse
  // it at local noon so a negative UTC offset never rolls it to the day before.
  const match = DATE_STRING_PATTERN.exec(value);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  }
  return new Date(value);
}

/**
 * Formats a date using the requested `calendar` (canonical ledger calendar by
 * default) and digit preference. The calendar is never derived from locale:
 * - `jalali` + `fa` → Persian labels; `jalali` + `en` → Latin transliteration.
 * - `gregorian` + `en` → English labels; `gregorian` + `fa` → Persian labels.
 */
export function formatDate(
  value: Date | string,
  locale: Locale,
  calendar: Calendar,
  options: DateFormatOptions = {}
): string {
  const date = toDate(value);
  const dateStyle = options.dateStyle ?? 'medium';
  const intlLocale = resolveIntlLocale(locale, {
    calendar,
    digits: options.digits,
  });
  return new Intl.DateTimeFormat(intlLocale, { dateStyle }).format(date);
}
