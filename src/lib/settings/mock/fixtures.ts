import type { AppearanceSettings } from '../types';

export const defaultAppearance: AppearanceSettings = {
  language: 'en',
  theme: 'system',
  fontScale: 'medium',
  currencyDisplay: 'toman',
};

export const persianDarkAppearance: AppearanceSettings = {
  language: 'fa',
  theme: 'dark',
  fontScale: 'large',
  currencyDisplay: 'rial',
};

export const englishLightAppearance: AppearanceSettings = {
  language: 'en',
  theme: 'light',
  fontScale: 'small',
  currencyDisplay: 'toman',
};

/** Covering combinations used by provider and screen tests. */
export const appearanceFixtures: readonly AppearanceSettings[] = [
  defaultAppearance,
  englishLightAppearance,
  persianDarkAppearance,
];
