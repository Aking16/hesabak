import { formatNumber } from './formatters';
import type { Dictionary, Locale, TranslationKey, TranslationParams } from './types';

const PLACEHOLDER = /\{(\w+)\}/g;

export function interpolate(
  template: string,
  locale: Locale,
  params?: TranslationParams
): string {
  if (!params) return template;

  return template.replace(PLACEHOLDER, (match, name: string) => {
    const value = params[name];
    if (value === undefined) return match;
    return typeof value === 'number' ? formatNumber(value, locale) : value;
  });
}

export function translate(
  dictionary: Dictionary,
  locale: Locale,
  key: TranslationKey,
  params?: TranslationParams
): string {
  return interpolate(dictionary[key], locale, params);
}
