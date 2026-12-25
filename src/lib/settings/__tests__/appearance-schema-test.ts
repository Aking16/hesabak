import {
  mergeAppearance,
  parseAppearancePatch,
  parseStoredAppearance,
  resolveAppearanceSettings,
  serializeStoredAppearance,
} from '../appearance-schema';
import { defaultAppearance, persianDarkAppearance } from '../mock/fixtures';
import {
  APPEARANCE_DEFAULTS,
  APPEARANCE_SCHEMA_VERSION,
  APPEARANCE_STORAGE_KEY,
  type AppearanceSettings,
} from '../types';

describe('appearance defaults and resolution', () => {
  it('AC-1: defaults theme to system, font scale to medium, and currency display to Toman', () => {
    expect(APPEARANCE_DEFAULTS).toEqual({
      theme: 'system',
      fontScale: 'medium',
      currencyDisplay: 'toman',
    });
    expect(APPEARANCE_STORAGE_KEY).toBe('hesabak:v1:appearance');
    expect(APPEARANCE_SCHEMA_VERSION).toBe(1);
  });

  it('AC-1: falls back to device language (fa → fa, else en) when nothing is stored', () => {
    expect(resolveAppearanceSettings(null, 'fa')).toEqual({
      language: 'fa',
      theme: 'system',
      fontScale: 'medium',
      currencyDisplay: 'toman',
      digits: 'persian',
      calendar: 'jalali',
    });
    expect(resolveAppearanceSettings(undefined, 'en')).toEqual({
      language: 'en',
      theme: 'system',
      fontScale: 'medium',
      currencyDisplay: 'toman',
      digits: 'latin',
      calendar: 'gregorian',
    });
  });

  it('AC-1: stored settings win over defaults', () => {
    expect(resolveAppearanceSettings(persianDarkAppearance, 'en')).toEqual(
      persianDarkAppearance
    );
    expect(resolveAppearanceSettings({ theme: 'light' }, 'fa')).toEqual({
      language: 'fa',
      theme: 'light',
      fontScale: 'medium',
      currencyDisplay: 'toman',
      digits: 'persian',
      calendar: 'jalali',
    });
  });
});

describe('stored appearance schema', () => {
  it('AC-1: round-trips a complete record with its schema version', () => {
    const serialized = serializeStoredAppearance(persianDarkAppearance);
    expect(JSON.parse(serialized)).toEqual({
      schemaVersion: 1,
      ...persianDarkAppearance,
    });
    expect(parseStoredAppearance(serialized)).toEqual(persianDarkAppearance);
  });

  it('rejects corrupt JSON, unknown versions, and invalid field values', () => {
    expect(parseStoredAppearance('{not json')).toBeNull();
    expect(parseStoredAppearance('null')).toBeNull();
    expect(parseStoredAppearance(JSON.stringify({ schemaVersion: 2, ...defaultAppearance }))).toBeNull();
    expect(parseStoredAppearance(JSON.stringify({ ...defaultAppearance, schemaVersion: 1 }))).not.toBeNull();
    expect(
      parseStoredAppearance(JSON.stringify({ schemaVersion: 1, ...defaultAppearance, theme: 'sepia' }))
    ).toBeNull();
    expect(
      parseStoredAppearance(JSON.stringify({ schemaVersion: 1, ...defaultAppearance, language: 'de' }))
    ).toBeNull();
    expect(
      parseStoredAppearance(JSON.stringify({ schemaVersion: 1, language: 'en', theme: 'system' }))
    ).toBeNull();
  });

  it('accepts only allowlisted patch keys and values', () => {
    expect(parseAppearancePatch({ theme: 'dark', language: 'fa' })).toEqual({
      theme: 'dark',
      language: 'fa',
    });
    expect(parseAppearancePatch({})).toEqual({});
    expect(parseAppearancePatch({ theme: 'sepia' })).toBeNull();
    expect(parseAppearancePatch({ fontScale: 'huge' })).toBeNull();
    expect(parseAppearancePatch({ currencyDisplay: 'dollar' })).toBeNull();
    expect(parseAppearancePatch({ language: 'fr' })).toBeNull();
    expect(parseAppearancePatch({ unknown: true })).toBeNull();
    expect(parseAppearancePatch('dark')).toBeNull();
    expect(parseAppearancePatch(null)).toBeNull();
  });

  it('merges a patch over a base without dropping untouched fields', () => {
    const base: AppearanceSettings = { ...defaultAppearance };
    expect(mergeAppearance(base, { theme: 'dark', fontScale: 'large' })).toEqual({
      ...defaultAppearance,
      theme: 'dark',
      fontScale: 'large',
    });
    expect(mergeAppearance(base, {})).toEqual(base);
  });
});
