import {
  APPEARANCE_DEFAULTS,
  APPEARANCE_SCHEMA_VERSION,
  CURRENCY_DISPLAYS,
  FONT_SCALES,
  LANGUAGES,
  THEME_MODES,
  type AppearancePatch,
  type AppearanceSettings,
  type CurrencyDisplay,
  type FontScale,
  type Language,
  type ThemeMode,
} from './types';

export type StoredAppearance = AppearanceSettings & {
  schemaVersion: typeof APPEARANCE_SCHEMA_VERSION;
};

const PATCH_KEYS = ['language', 'theme', 'fontScale', 'currencyDisplay'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return isOneOf(value, THEME_MODES);
}

export function isFontScale(value: unknown): value is FontScale {
  return isOneOf(value, FONT_SCALES);
}

export function isCurrencyDisplay(value: unknown): value is CurrencyDisplay {
  return isOneOf(value, CURRENCY_DISPLAYS);
}

export function isLanguage(value: unknown): value is Language {
  return isOneOf(value, LANGUAGES);
}

function isCompleteAppearance(value: Record<string, unknown>): value is AppearanceSettings {
  return (
    isLanguage(value.language) &&
    isThemeMode(value.theme) &&
    isFontScale(value.fontScale) &&
    isCurrencyDisplay(value.currencyDisplay)
  );
}

/**
 * Parses the stored appearance record. Returns `null` for corrupt JSON,
 * unknown schema versions, or invalid field values — callers surface an error
 * instead of silently resetting the user's choice.
 */
export function parseStoredAppearance(raw: string): AppearanceSettings | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isRecord(parsed) || parsed.schemaVersion !== APPEARANCE_SCHEMA_VERSION) {
    return null;
  }
  if (!isCompleteAppearance(parsed)) {
    return null;
  }

  return {
    language: parsed.language,
    theme: parsed.theme,
    fontScale: parsed.fontScale,
    currencyDisplay: parsed.currencyDisplay,
  };
}

/**
 * Validates an untrusted patch from the storage boundary. Unknown keys or
 * out-of-allowlist values reject the whole patch.
 */
export function parseAppearancePatch(raw: unknown): AppearancePatch | null {
  if (!isRecord(raw)) return null;

  const keys = Object.keys(raw);
  if (keys.some((key) => !(PATCH_KEYS as readonly string[]).includes(key))) {
    return null;
  }

  const patch: AppearancePatch = {};
  if ('language' in raw) {
    if (!isLanguage(raw.language)) return null;
    patch.language = raw.language;
  }
  if ('theme' in raw) {
    if (!isThemeMode(raw.theme)) return null;
    patch.theme = raw.theme;
  }
  if ('fontScale' in raw) {
    if (!isFontScale(raw.fontScale)) return null;
    patch.fontScale = raw.fontScale;
  }
  if ('currencyDisplay' in raw) {
    if (!isCurrencyDisplay(raw.currencyDisplay)) return null;
    patch.currencyDisplay = raw.currencyDisplay;
  }
  return patch;
}

export function mergeAppearance(
  base: AppearanceSettings,
  patch: AppearancePatch
): AppearanceSettings {
  const next: AppearanceSettings = { ...base };
  if (patch.language !== undefined) next.language = patch.language;
  if (patch.theme !== undefined) next.theme = patch.theme;
  if (patch.fontScale !== undefined) next.fontScale = patch.fontScale;
  if (patch.currencyDisplay !== undefined) next.currencyDisplay = patch.currencyDisplay;
  return next;
}

/**
 * Builds the effective settings from a stored record (if any) plus the device
 * language used when neither storage nor the user has picked a language.
 */
export function resolveAppearanceSettings(
  stored: Partial<AppearanceSettings> | null | undefined,
  deviceLanguage: Language
): AppearanceSettings {
  return {
    language: stored?.language ?? deviceLanguage,
    theme: stored?.theme ?? APPEARANCE_DEFAULTS.theme,
    fontScale: stored?.fontScale ?? APPEARANCE_DEFAULTS.fontScale,
    currencyDisplay: stored?.currencyDisplay ?? APPEARANCE_DEFAULTS.currencyDisplay,
  };
}

export function serializeStoredAppearance(settings: AppearanceSettings): string {
  const record: StoredAppearance = {
    schemaVersion: APPEARANCE_SCHEMA_VERSION,
    language: settings.language,
    theme: settings.theme,
    fontScale: settings.fontScale,
    currencyDisplay: settings.currencyDisplay,
  };
  return JSON.stringify(record);
}
