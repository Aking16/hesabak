import { Appearance, I18nManager } from 'react-native';

import { applyLaunchDirection, applyThemeMode, resolveLaunchIsRtl } from '../platform';

describe('appearance platform helpers', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('AC-6: derives launch direction only from locale === fa', () => {
    expect(resolveLaunchIsRtl('fa')).toBe(true);
    expect(resolveLaunchIsRtl('en')).toBe(false);
  });

  it('AC-5/AC-6: applies launch direction through allowRTL(true) and forceRTL(isRtl)', () => {
    const allowRTL = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => {});
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});

    applyLaunchDirection('fa');
    expect(allowRTL).toHaveBeenCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);

    applyLaunchDirection('en');
    expect(allowRTL).toHaveBeenLastCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(false);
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
