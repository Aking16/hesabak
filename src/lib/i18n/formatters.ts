import type { Calendar } from '@/lib/finance/types';
import type { CurrencyDisplay } from '@/lib/settings/types';

import type { Locale } from './types';

const INTL_LOCALE: Record<Locale, string> = {
  fa: 'fa-IR',
  en: 'en-US',
};

const CALENDAR_EXTENSION: Record<Calendar, string> = {
  jalali: 'persian',
  gregorian: 'gregory',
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

/**
 * Formats a number with the locale's digits and grouping separators.
 */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value);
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
  display: CurrencyDisplay = 'toman'
): string {
  return `${formatNumber(toDisplayAmount(value, display), locale)} ${getCurrencyLabel(locale, display)}`;
}

export type DateFormatOptions = {
  dateStyle?: 'short' | 'medium' | 'long';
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
 * Formats a date using the ledger's canonical `calendar` and the UI `locale`.
 * The calendar is never derived from the locale:
 * - `jalali` + `fa` → Persian labels and digits; `jalali` + `en` → Latin
 *   transliteration (`1405/08/29` style).
 * - `gregorian` + `en` → English labels and Latin digits; `gregorian` + `fa`
 *   → Persian labels/digits over the Gregorian date.
 */
export function formatDate(
  value: Date | string,
  locale: Locale,
  calendar: Calendar,
  options: DateFormatOptions = {}
): string {
  const date = toDate(value);
  const dateStyle = options.dateStyle ?? 'medium';
  const intlLocale = `${INTL_LOCALE[locale]}-u-ca-${CALENDAR_EXTENSION[calendar]}`;
  return new Intl.DateTimeFormat(intlLocale, { dateStyle }).format(date);
}
