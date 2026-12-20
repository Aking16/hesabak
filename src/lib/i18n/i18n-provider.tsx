import { getLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { en } from './en';
import { fa } from './fa';
import { translate } from './translate';
import type { Dictionary, Locale, TranslationKey, TranslationParams } from './types';

const DICTIONARIES: Record<Locale, Dictionary> = { en, fa };

function detectLocale(): Locale {
  const [primary] = getLocales();
  return primary?.languageCode === 'fa' ? 'fa' : 'en';
}

type I18nContextValue = {
  locale: Locale;
  direction: 'ltr' | 'rtl';
  isRtl: boolean;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

type I18nProviderProps = PropsWithChildren<{
  initialLocale?: Locale;
}>;

export function I18nProvider({ children, initialLocale }: I18nProviderProps) {
  const [locale, setLocale] = useState<Locale>(() => initialLocale ?? detectLocale());

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(DICTIONARIES[locale], locale, key, params),
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      direction: locale === 'fa' ? 'rtl' : 'ltr',
      isRtl: locale === 'fa',
      setLocale,
      t,
    }),
    [locale, t]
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
