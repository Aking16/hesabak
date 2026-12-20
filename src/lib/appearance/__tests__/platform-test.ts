import { Appearance, I18nManager, Platform } from 'react-native';

import {
  applyDirectionPreference,
  applyThemeMode,
  directionChangeNeedsRestart,
  isDirectionOutOfSync,
  resolveLaunchIsRtl,
} from '../platform';

const originalPlatformOs = Object.getOwnPropertyDescriptor(Platform, 'OS');
const originalIsRtl = Object.getOwnPropertyDescriptor(I18nManager, 'isRTL');
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');

function setPlatformOs(os: string) {
  Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
}

function setIsRtl(value: boolean) {
  Object.defineProperty(I18nManager, 'isRTL', {
    value,
    configurable: true,
    writable: true,
  });
}

function setDocument(documentElement: { dir: string; lang: string } | undefined) {
  Object.defineProperty(globalThis, 'document', {
    value: documentElement ? { documentElement } : undefined,
    configurable: true,
    writable: true,
  });
}

describe('appearance platform helpers', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    if (originalPlatformOs) {
      Object.defineProperty(Platform, 'OS', originalPlatformOs);
    }
    if (originalIsRtl) {
      Object.defineProperty(I18nManager, 'isRTL', originalIsRtl);
    }
    if (originalDocument) {
      Object.defineProperty(globalThis, 'document', originalDocument);
    } else {
      delete (globalThis as { document?: unknown }).document;
    }
  });

  it('AC-6: derives direction only from locale === fa', () => {
    expect(resolveLaunchIsRtl('fa')).toBe(true);
    expect(resolveLaunchIsRtl('en')).toBe(false);
  });

  it('AC-5/AC-6: persists direction through allowRTL(true) and forceRTL(isRtl)', () => {
    const allowRTL = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => {});
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});

    applyDirectionPreference('fa');
    expect(allowRTL).toHaveBeenCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);

    applyDirectionPreference('en');
    expect(allowRTL).toHaveBeenLastCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(false);
  });

  it('AC-5: detects a runtime whose native direction snapshot is out of sync', () => {
    setIsRtl(false);
    expect(isDirectionOutOfSync('en')).toBe(false);
    expect(isDirectionOutOfSync('fa')).toBe(true);

    setIsRtl(true);
    expect(isDirectionOutOfSync('fa')).toBe(false);
    expect(isDirectionOutOfSync('en')).toBe(true);
  });

  it('applies direction live on web via the document dir attribute', () => {
    setPlatformOs('web');
    const documentElement = { dir: '', lang: '' };
    setDocument(documentElement);
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});

    applyDirectionPreference('fa');
    expect(documentElement).toEqual({ dir: 'rtl', lang: 'fa' });
    expect(isDirectionOutOfSync('fa')).toBe(false);
    expect(directionChangeNeedsRestart()).toBe(false);

    applyDirectionPreference('en');
    expect(documentElement).toEqual({ dir: 'ltr', lang: 'en' });
    expect(forceRTL).not.toHaveBeenCalled();
  });

  it('needs a restart for direction changes on native only', () => {
    expect(directionChangeNeedsRestart()).toBe(true);
    setPlatformOs('web');
    expect(directionChangeNeedsRestart()).toBe(false);
  });

  it('AC-2: maps theme modes onto Appearance.setColorScheme', () => {
    const setColorScheme = jest
      .spyOn(Appearance, 'setColorScheme')
      .mockImplementation(() => {});

    applyThemeMode('light');
    expect(setColorScheme).toHaveBeenLastCalledWith('light');

    applyThemeMode('dark');
    expect(setColorScheme).toHaveBeenLastCalledWith('dark');

    // System clears the override so the OS appearance drives the scheme live.
    applyThemeMode('system');
    expect(setColorScheme).toHaveBeenLastCalledWith('auto');
  });

  it('AC-2: ignores platforms without Appearance.setColorScheme (react-native-web)', () => {
    const original = Appearance.setColorScheme;
    Object.defineProperty(Appearance, 'setColorScheme', {
      value: undefined,
      configurable: true,
      writable: true,
    });

    try {
      expect(() => applyThemeMode('dark')).not.toThrow();
    } finally {
      Object.defineProperty(Appearance, 'setColorScheme', {
        value: original,
        configurable: true,
        writable: true,
      });
    }
  });
});
