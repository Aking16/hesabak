import type { AppearanceSettings } from '../types';

export const defaultAppearance: AppearanceSettings = {
  language: 'en',
  theme: 'system',
  fontScale: 'medium',
  currencyDisplay: 'toman',
  digits: 'latin',
  calendar: 'gregorian',
};

export const persianDarkAppearance: AppearanceSettings = {
  language: 'fa',
  theme: 'dark',
  fontScale: 'large',
  currencyDisplay: 'rial',
  digits: 'persian',
  calendar: 'jalali',
};

export const englishLightAppearance: AppearanceSettings = {
  language: 'en',
  theme: 'light',
  fontScale: 'small',
  currencyDisplay: 'toman',
  digits: 'persian',
  calendar: 'jalali',
};

/** Covering combinations used by provider and screen tests. */
export const appearanceFixtures: readonly AppearanceSettings[] = [
  defaultAppearance,
  englishLightAppearance,
  persianDarkAppearance,
];
