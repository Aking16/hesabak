import { getLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import type { Calendar } from '@/lib/finance/types';
import {
  defaultCalendarForLanguage,
  defaultDigitsForLanguage,
  type CurrencyDisplay,
  type DigitStyle,
} from '@/lib/settings/types';

import { en } from './en';
import { fa } from './fa';
import {
  formatCurrency as formatCurrencyIntl,
  formatDate as formatDateIntl,
  formatNumber as formatNumberIntl,
  type DateFormatOptions,
} from './formatters';
import { translate } from './translate';
import type { Dictionary, Locale, TranslationKey, TranslationParams } from './types';

const DICTIONARIES: Record<Locale, Dictionary> = { en, fa };

/**
 * Default language rule (D39i): a Persian device starts in `fa`, everything
 * else in `en`. Stored settings always win once the user has chosen.
 */
export function detectDeviceLanguage(): Locale {
  const [primary] = getLocales();
  return primary?.languageCode === 'fa' ? 'fa' : 'en';
}

type I18nContextValue = {
  locale: Locale;
  direction: 'ltr' | 'rtl';
  isRtl: boolean;
  digits: DigitStyle;
  calendar: Calendar;
  currencyDisplay: CurrencyDisplay;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  /** Locale + digit-preference aware number formatting. */
  formatNumber: (value: number) => string;
  /** Locale + digits + active currency display (Toman/Rial). */
  formatCurrency: (value: number, display?: CurrencyDisplay) => string;
  /** Locale + digits + active ledger calendar. */
  formatDate: (value: Date | string, options?: DateFormatOptions) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

type I18nProviderProps = PropsWithChildren<{
  /** Initial locale when the provider owns the state (tests, auth screens). */
  initialLocale?: Locale;
  /** Controlled locale supplied by `AppearanceProvider` at the app root. */
  locale?: Locale;
  digits?: DigitStyle;
  calendar?: Calendar;
  currencyDisplay?: CurrencyDisplay;
}>;

export function I18nProvider({
  children,
  initialLocale,
  locale: controlledLocale,
  digits: controlledDigits,
  calendar: controlledCalendar,
  currencyDisplay: controlledCurrencyDisplay,
}: I18nProviderProps) {
  const [uncontrolledLocale, setUncontrolledLocale] = useState<Locale>(
    () => initialLocale ?? controlledLocale ?? detectDeviceLanguage()
  );
  const locale = controlledLocale ?? uncontrolledLocale;
  const digits = controlledDigits ?? defaultDigitsForLanguage(locale);
  const calendar = controlledCalendar ?? defaultCalendarForLanguage(locale);
  const currencyDisplay = controlledCurrencyDisplay ?? 'toman';

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(DICTIONARIES[locale], locale, key, params, digits),
    [locale, digits]
  );

  const formatNumber = useCallback(
    (value: number) => formatNumberIntl(value, locale, digits),
    [locale, digits]
  );

  const formatCurrency = useCallback(
    (value: number, display: CurrencyDisplay = currencyDisplay) =>
      formatCurrencyIntl(value, locale, display, digits),
    [locale, currencyDisplay, digits]
  );

  const formatDate = useCallback(
    (value: Date | string, options?: DateFormatOptions) =>
      formatDateIntl(value, locale, calendar, {
        ...options,
        digits: options?.digits ?? digits,
      }),
    [locale, calendar, digits]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      direction: locale === 'fa' ? 'rtl' : 'ltr',
      isRtl: locale === 'fa',
      digits,
      calendar,
      currencyDisplay,
      setLocale: setUncontrolledLocale,
      t,
      formatNumber,
      formatCurrency,
      formatDate,
    }),
    [
      locale,
      digits,
      calendar,
      currencyDisplay,
      t,
      formatNumber,
      formatCurrency,
      formatDate,
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error('useI18n must be used inside an <I18nProvider />');
  }
  return value;
}

export function useT(): I18nContextValue['t'] {
  return useI18n().t;
}

/**
 * Returns the i18n context when rendered inside an `<I18nProvider />`, or
 * `null` otherwise. Used by leaf primitives that must render in isolated
 * component tests without pulling in the provider.
 */
export function useOptionalI18n(): I18nContextValue | null {
  return useContext(I18nContext);
}
