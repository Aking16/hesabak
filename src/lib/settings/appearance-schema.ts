import {
  APPEARANCE_DEFAULTS,
  APPEARANCE_SCHEMA_VERSION,
  CURRENCY_DISPLAYS,
  DIGIT_STYLES,
  FONT_SCALES,
  LANGUAGES,
  THEME_MODES,
  defaultCalendarForLanguage,
  defaultDigitsForLanguage,
  type AppearancePatch,
  type AppearanceSettings,
  type CurrencyDisplay,
  type DigitStyle,
  type FontScale,
  type Language,
  type ThemeMode,
} from './types';

export type StoredAppearance = AppearanceSettings & {
  schemaVersion: typeof APPEARANCE_SCHEMA_VERSION;
};

const CURRENCIES: readonly string[] = ['jalali', 'gregorian'];
const PATCH_KEYS = [
  'language',
  'theme',
  'fontScale',
  'currencyDisplay',
  'digits',
  'calendar',
] as const;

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

export function isDigitStyle(value: unknown): value is DigitStyle {
  return isOneOf(value, DIGIT_STYLES);
}

export function isCalendarSetting(
  value: unknown
): value is AppearanceSettings['calendar'] {
  return isOneOf(value, CURRENCIES);
}

function isBaseAppearanceComplete(
  value: Record<string, unknown>
): value is Record<string, unknown> & Pick<
  AppearanceSettings,
  'language' | 'theme' | 'fontScale' | 'currencyDisplay'
> {
  return (
    isLanguage(value.language) &&
    isThemeMode(value.theme) &&
    isFontScale(value.fontScale) &&
    isCurrencyDisplay(value.currencyDisplay)
  );
}

/**
 * Parses the stored appearance record. Base fields are required; `digits` and
 * `calendar` were added later and default from the stored language when an
 * older record omits them. Returns `null` for corrupt JSON, unknown schema
 * versions, or invalid field values.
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
  if (!isBaseAppearanceComplete(parsed)) {
    return null;
  }
  if (parsed.digits !== undefined && !isDigitStyle(parsed.digits)) {
    return null;
  }
  if (parsed.calendar !== undefined && !isCalendarSetting(parsed.calendar)) {
    return null;
  }

  return {
    language: parsed.language,
    theme: parsed.theme,
    fontScale: parsed.fontScale,
    currencyDisplay: parsed.currencyDisplay,
    digits:
      parsed.digits !== undefined
        ? (parsed.digits as DigitStyle)
        : defaultDigitsForLanguage(parsed.language),
    calendar:
      parsed.calendar !== undefined
        ? (parsed.calendar as AppearanceSettings['calendar'])
        : defaultCalendarForLanguage(parsed.language),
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
  if ('digits' in raw) {
    if (!isDigitStyle(raw.digits)) return null;
    patch.digits = raw.digits;
  }
  if ('calendar' in raw) {
    if (!isCalendarSetting(raw.calendar)) return null;
    patch.calendar = raw.calendar;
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
  if (patch.digits !== undefined) next.digits = patch.digits;
  if (patch.calendar !== undefined) next.calendar = patch.calendar;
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
  const language = stored?.language ?? deviceLanguage;
  return {
    language,
    theme: stored?.theme ?? APPEARANCE_DEFAULTS.theme,
    fontScale: stored?.fontScale ?? APPEARANCE_DEFAULTS.fontScale,
    currencyDisplay: stored?.currencyDisplay ?? APPEARANCE_DEFAULTS.currencyDisplay,
    digits: stored?.digits ?? defaultDigitsForLanguage(language),
    calendar: stored?.calendar ?? defaultCalendarForLanguage(language),
  };
}

export function serializeStoredAppearance(settings: AppearanceSettings): string {
  const record: StoredAppearance = {
    schemaVersion: APPEARANCE_SCHEMA_VERSION,
    language: settings.language,
    theme: settings.theme,
    fontScale: settings.fontScale,
    currencyDisplay: settings.currencyDisplay,
    digits: settings.digits,
    calendar: settings.calendar,
  };
  return JSON.stringify(record);
}
