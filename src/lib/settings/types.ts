/**
 * Appearance settings slice (docs/specs/02-APPEARANCE.md).
 *
 * The canonical shape lives in `docs/DATA_MODEL.md`; `finance-core` stores
 * the language/theme/font/currency/digit fields in `LedgerData.settings` and
 * the canonical calendar in `LedgerData.ledger.calendar`.
 */

import type { Calendar } from '@/lib/finance/types';

export const THEME_MODES = ['system', 'light', 'dark'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const FONT_SCALES = ['small', 'medium', 'large'] as const;
export type FontScale = (typeof FONT_SCALES)[number];

export const CURRENCY_DISPLAYS = ['toman', 'rial'] as const;
export type CurrencyDisplay = (typeof CURRENCY_DISPLAYS)[number];

export const LANGUAGES = ['fa', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Independent digit preference: Western `123` or Persian `۱۲۳`. */
export const DIGIT_STYLES = ['latin', 'persian'] as const;
export type DigitStyle = (typeof DIGIT_STYLES)[number];

/** Schema version of the pre-ledger appearance record. */
export const APPEARANCE_SCHEMA_VERSION = 1;

/** Storage key for the appearance slice until the ledger record exists. */
export const APPEARANCE_STORAGE_KEY = 'hesabak:v1:appearance';

/** Field defaults that do not depend on the chosen language. */
export const APPEARANCE_DEFAULTS = {
  theme: 'system',
  fontScale: 'medium',
  currencyDisplay: 'toman',
} as const satisfies Pick<
  AppearanceSettings,
  'theme' | 'fontScale' | 'currencyDisplay'
>;

export type AppearanceSettings = {
  language: Language;
  theme: ThemeMode;
  fontScale: FontScale;
  currencyDisplay: CurrencyDisplay;
  digits: DigitStyle;
  calendar: Calendar;
};

export type AppearancePatch = Partial<AppearanceSettings>;

export type SettingsErrorCode =
  | 'read_failed'
  | 'write_failed'
  | 'corrupt_settings'
  | 'invalid_patch';

export type SettingsResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: SettingsErrorCode };

/** Language-derived defaults, used until the user flips a toggle. */
export function defaultDigitsForLanguage(language: Language): DigitStyle {
  return language === 'fa' ? 'persian' : 'latin';
}

export function defaultCalendarForLanguage(language: Language): Calendar {
  return language === 'fa' ? 'jalali' : 'gregorian';
}
