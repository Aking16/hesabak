/**
 * Pre-ledger appearance settings slice (docs/specs/02-APPEARANCE.md).
 *
 * These four fields are the `Settings` subset owned by `feature/appearance`.
 * The canonical shape lives in `docs/DATA_MODEL.md`; `finance-core` folds this
 * slice into `LedgerData.settings`.
 */

export const THEME_MODES = ['system', 'light', 'dark'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const FONT_SCALES = ['small', 'medium', 'large'] as const;
export type FontScale = (typeof FONT_SCALES)[number];

export const CURRENCY_DISPLAYS = ['toman', 'rial'] as const;
export type CurrencyDisplay = (typeof CURRENCY_DISPLAYS)[number];

export const LANGUAGES = ['fa', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Schema version of the pre-ledger appearance record. */
export const APPEARANCE_SCHEMA_VERSION = 1;

/** Storage key for the appearance slice until the ledger record exists. */
export const APPEARANCE_STORAGE_KEY = 'hesabak:v1:appearance';

/** Field defaults; language defaults from device detection instead. */
export const APPEARANCE_DEFAULTS = {
  theme: 'system',
  fontScale: 'medium',
  currencyDisplay: 'toman',
} as const satisfies Omit<AppearanceSettings, 'language'>;

export type AppearanceSettings = {
  language: Language;
  theme: ThemeMode;
  fontScale: FontScale;
  currencyDisplay: CurrencyDisplay;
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
