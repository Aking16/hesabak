import type { CurrencyDisplay } from '@/lib/settings/types';

import type { Locale } from './types';

const INTL_LOCALE: Record<Locale, string> = {
  fa: 'fa-IR',
  en: 'en-US',
};

const PERSIAN_INTL_LOCALE = 'fa-IR-u-ca-persian';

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

/**
 * Persian locale renders the Jalali calendar; English renders Gregorian.
 */
export function formatDate(
  value: Date | string,
  locale: Locale,
  options: DateFormatOptions = {}
): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const dateStyle = options.dateStyle ?? 'medium';

  if (locale === 'fa') {
    return new Intl.DateTimeFormat(PERSIAN_INTL_LOCALE, { dateStyle }).format(date);
  }
  return new Intl.DateTimeFormat(INTL_LOCALE.en, { dateStyle }).format(date);
}
