import type { Locale } from './types';

const INTL_LOCALE: Record<Locale, string> = {
  fa: 'fa-IR',
  en: 'en-US',
};

const PERSIAN_INTL_LOCALE = 'fa-IR-u-ca-persian';

const CURRENCY_LABEL: Record<Locale, string> = {
  fa: 'تومان',
  en: 'Toman',
};

/**
 * Formats a number with the locale's digits and grouping separators.
 */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value);
}

/**
 * Formats an amount stored in Toman. Display only; never parse the result back.
 */
export function formatCurrency(value: number, locale: Locale): string {
  return `${formatNumber(value, locale)} ${CURRENCY_LABEL[locale]}`;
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
