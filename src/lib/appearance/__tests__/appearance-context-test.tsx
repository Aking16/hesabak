import { act, renderHook } from '@testing-library/react-native';
import { Appearance, I18nManager } from 'react-native';

import { useAppearance } from '@/lib/appearance/appearance-context';
import { useI18n, useT } from '@/lib/i18n';
import type { AppearanceRepository } from '@/lib/settings/appearance-repository';
import { createMockAppearanceRepository } from '@/lib/settings/mock/appearance-repository.mock';
import {
  defaultAppearance,
  englishLightAppearance,
  persianDarkAppearance,
} from '@/lib/settings/mock/fixtures';
import type {
  AppearancePatch,
  AppearanceSettings,
  SettingsResult,
} from '@/lib/settings/types';

import { createAppearanceWrapper } from './test-utils';

function useAppearanceTest() {
  return {
    appearance: useAppearance(),
    i18n: useI18n(),
    t: useT(),
  };
}

describe('AppearanceProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('AC-1: exposes the boot-resolved settings and defaults', async () => {
    const repository = createMockAppearanceRepository({ initial: defaultAppearance });
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });

    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    expect(result.current.appearance.settings).toEqual(defaultAppearance);
    expect(result.current.appearance.theme).toBe('system');
    expect(result.current.appearance.fontScale).toBe('medium');
    expect(result.current.appearance.fontScaleMultiplier).toBe(1);
    expect(result.current.appearance.language).toBe('en');
    expect(result.current.appearance.currencyDisplay).toBe('toman');
    expect(result.current.appearance.isRtl).toBe(false);
    expect(result.current.appearance.loadError).toBeNull();
    expect(result.current.i18n.locale).toBe('en');
    expect(result.current.i18n.direction).toBe('ltr');
  });

  it('AC-2: applies forced themes and resets to the OS appearance for system', async () => {
    const setColorScheme = jest
      .spyOn(Appearance, 'setColorScheme')
      .mockImplementation(() => {});
    const repository = createMockAppearanceRepository({ initial: defaultAppearance });
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });

    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });
    expect(setColorScheme).toHaveBeenCalledWith('auto');

    await act(async () => {
      await result.current.appearance.updateAppearance({ theme: 'dark' });
    });
    expect(result.current.appearance.theme).toBe('dark');
    expect(setColorScheme).toHaveBeenLastCalledWith('dark');
    expect(repository.getStored()?.theme).toBe('dark');

    await act(async () => {
      await result.current.appearance.updateAppearance({ theme: 'light' });
    });
    expect(result.current.appearance.theme).toBe('light');
    expect(setColorScheme).toHaveBeenLastCalledWith('light');

    await act(async () => {
      await result.current.appearance.updateAppearance({ theme: 'system' });
    });
    expect(result.current.appearance.theme).toBe('system');
    expect(setColorScheme).toHaveBeenLastCalledWith('auto');
  });

  it('AC-4/AC-5: language switch updates strings and direction immediately and persists the native preference', async () => {
    const allowRTL = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => {});
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const repository = createMockAppearanceRepository({ initial: defaultAppearance });
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    expect(result.current.t('common.toman')).toBe('Toman');

    let pending!: Promise<SettingsResult<AppearanceSettings>>;
    await act(async () => {
      pending = result.current.appearance.updateAppearance({ language: 'fa' });
    });

    expect(result.current.i18n.locale).toBe('fa');
    expect(result.current.i18n.direction).toBe('rtl');
    expect(result.current.t('common.toman')).toBe('تومان');
    expect(result.current.appearance.isRtl).toBe(true);
    // The native host preference is persisted for real builds' chrome on the
    // next start; the app's direction flips live from the locale above.
    expect(allowRTL).toHaveBeenCalledWith(true);
    expect(forceRTL).toHaveBeenCalledWith(true);

    await expect(pending).resolves.toEqual({
      ok: true,
      data: {
        ...defaultAppearance,
        language: 'fa',
        digits: 'persian',
        calendar: 'jalali',
      },
    });
    expect(repository.getStored()?.language).toBe('fa');
    expect(repository.updates).toEqual([
      { language: 'fa', digits: 'persian', calendar: 'jalali' },
    ]);
  });

  it('AC-5: non-direction appearance changes never write the native direction preference', async () => {
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const repository = createMockAppearanceRepository({ initial: defaultAppearance });
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    await act(async () => {
      await result.current.appearance.updateAppearance({ theme: 'dark' });
    });
    expect(result.current.i18n.direction).toBe('ltr');
    expect(forceRTL).not.toHaveBeenCalled();
    expect(repository.getStored()?.theme).toBe('dark');
  });

  it('AC-5: switching back from Persian to English flips direction live and persists the latest choice', async () => {
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const repository = createMockAppearanceRepository({
      initial: persianDarkAppearance,
    });
    const { Wrapper } = createAppearanceWrapper({
      settings: persianDarkAppearance,
      repository,
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    await act(async () => {
      await result.current.appearance.updateAppearance({ language: 'en' });
    });

    expect(result.current.appearance.language).toBe('en');
    expect(result.current.appearance.isRtl).toBe(false);
    expect(result.current.i18n.direction).toBe('ltr');
    expect(forceRTL).toHaveBeenLastCalledWith(false);
    expect(result.current.t('common.toman')).toBe('Toman');
    expect(repository.getStored()?.language).toBe('en');
  });

  it('AC-8: shows an optimistic font-size change before the write resolves and reverts it on failure', async () => {
    let resolveUpdate!: (value: SettingsResult<AppearanceSettings>) => void;
    const update = jest.fn(
      (_patch: AppearancePatch, _base: AppearanceSettings) =>
        new Promise<SettingsResult<AppearanceSettings>>((resolve) => {
          resolveUpdate = resolve;
        })
    );
    const repository: AppearanceRepository = {
      load: async () => ({ ok: true, data: null }),
      update,
    };
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    let pending!: Promise<SettingsResult<AppearanceSettings>>;
    await act(async () => {
      pending = result.current.appearance.updateAppearance({ fontScale: 'large' });
    });

    expect(result.current.appearance.fontScale).toBe('large');
    expect(result.current.appearance.fontScaleMultiplier).toBe(1.15);
    expect(update).toHaveBeenCalledWith({ fontScale: 'large' }, defaultAppearance);

    let outcome!: SettingsResult<AppearanceSettings>;
    await act(async () => {
      resolveUpdate({ ok: false, error: 'write_failed' });
      outcome = await pending;
    });

    expect(outcome).toEqual({ ok: false, error: 'write_failed' });
    expect(result.current.appearance.fontScale).toBe('medium');
    expect(result.current.appearance.fontScaleMultiplier).toBe(1);
  });

  it('AC-8: a failed language write rolls back the language, live direction and the native preference', async () => {
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const repository = createMockAppearanceRepository({ initial: defaultAppearance });
    repository.failNextUpdate('write_failed');
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    let outcome!: SettingsResult<AppearanceSettings>;
    await act(async () => {
      outcome = await result.current.appearance.updateAppearance({ language: 'fa' });
    });

    expect(outcome).toEqual({ ok: false, error: 'write_failed' });
    expect(result.current.appearance.language).toBe('en');
    expect(result.current.appearance.isRtl).toBe(false);
    expect(result.current.i18n.locale).toBe('en');
    expect(result.current.i18n.direction).toBe('ltr');
    expect(forceRTL).toHaveBeenLastCalledWith(false);
    expect(repository.getStored()).toEqual(defaultAppearance);
  });

  it('rejects invalid patches and skips writes when nothing changed', async () => {
    const repository = createMockAppearanceRepository({ initial: defaultAppearance });
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    let invalid!: SettingsResult<AppearanceSettings>;
    let noop!: SettingsResult<AppearanceSettings>;
    await act(async () => {
      invalid = await result.current.appearance.updateAppearance({
        theme: 'sepia' as never,
      });
      noop = await result.current.appearance.updateAppearance({ theme: 'system' });
    });

    expect(invalid).toEqual({ ok: false, error: 'invalid_patch' });
    expect(noop).toEqual({ ok: true, data: defaultAppearance });
    expect(repository.updates).toEqual([]);
  });

  it('retries loading after a boot load error and applies the stored settings', async () => {
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const repository = createMockAppearanceRepository({
      initial: persianDarkAppearance,
    });
    const { Wrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
      repository,
      loadError: 'corrupt_settings',
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    expect(result.current.appearance.loadError).toBe('corrupt_settings');

    await act(async () => {
      await result.current.appearance.reload();
    });

    expect(result.current.appearance.loadError).toBeNull();
    expect(result.current.appearance.settings).toEqual(persianDarkAppearance);
    expect(result.current.i18n.locale).toBe('fa');
    expect(result.current.i18n.direction).toBe('rtl');
    expect(forceRTL).toHaveBeenLastCalledWith(true);
    expect(result.current.appearance.currencyDisplay).toBe('rial');
    expect(result.current.appearance.fontScaleMultiplier).toBe(1.15);
  });

  it('keeps current settings and reports a failed retry', async () => {
    const repository = createMockAppearanceRepository({
      initial: persianDarkAppearance,
    });
    repository.failNextLoad('read_failed');
    const { Wrapper } = createAppearanceWrapper({
      settings: englishLightAppearance,
      repository,
      loadError: 'corrupt_settings',
    });
    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    await act(async () => {
      await result.current.appearance.reload();
    });

    expect(result.current.appearance.loadError).toBe('read_failed');
    expect(result.current.appearance.settings).toEqual(englishLightAppearance);
  });
});
