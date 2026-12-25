import { formatNumber } from './formatters';
import type { Dictionary, Locale, TranslationKey, TranslationParams } from './types';

const PLACEHOLDER = /\{(\w+)\}/g;

export function interpolate(
  template: string,
  locale: Locale,
  params?: TranslationParams,
  digits?: Parameters<typeof formatNumber>[2]
): string {
  if (!params) return template;

  return template.replace(PLACEHOLDER, (match, name: string) => {
    const value = params[name];
    if (value === undefined) return match;
    return typeof value === 'number' ? formatNumber(value, locale, digits) : value;
  });
}

export function translate(
  dictionary: Dictionary,
  locale: Locale,
  key: TranslationKey,
  params?: TranslationParams,
  digits?: Parameters<typeof formatNumber>[2]
): string {
  return interpolate(dictionary[key], locale, params, digits);
}
