import type { FinanceResult, SettingsPatch } from '../types';
import {
  isCurrencyDisplay,
  isDigitStyle,
  isFontScale,
  isLanguage,
  isRecord,
  isThemeMode,
} from './primitives';
import { fail, ok } from './result';

const SETTINGS_PATCH_KEYS: readonly string[] = [
  'language',
  'theme',
  'fontScale',
  'currencyDisplay',
  'digits',
  'appLockEnabled',
];

/**
 * Strict settings patch boundary: unknown keys or out-of-allowlist values
 * reject the whole patch (matching the pre-ledger appearance contract).
 */
export function validateSettingsPatch(raw: unknown): FinanceResult<SettingsPatch> {
  if (!isRecord(raw)) return fail('settings_invalid');
  if (Object.keys(raw).some((key) => !SETTINGS_PATCH_KEYS.includes(key))) {
    return fail('settings_invalid');
  }

  const patch: SettingsPatch = {};

  if ('language' in raw) {
    if (!isLanguage(raw.language)) return fail('settings_invalid');
    patch.language = raw.language;
  }
  if ('theme' in raw) {
    if (!isThemeMode(raw.theme)) return fail('settings_invalid');
    patch.theme = raw.theme;
  }
  if ('fontScale' in raw) {
    if (!isFontScale(raw.fontScale)) return fail('settings_invalid');
    patch.fontScale = raw.fontScale;
  }
  if ('currencyDisplay' in raw) {
    if (!isCurrencyDisplay(raw.currencyDisplay)) return fail('settings_invalid');
    patch.currencyDisplay = raw.currencyDisplay;
  }
  if ('digits' in raw) {
    if (!isDigitStyle(raw.digits)) return fail('settings_invalid');
    patch.digits = raw.digits;
  }
  if ('appLockEnabled' in raw) {
    if (typeof raw.appLockEnabled !== 'boolean') return fail('settings_invalid');
    patch.appLockEnabled = raw.appLockEnabled;
  }

  return ok(patch);
}
