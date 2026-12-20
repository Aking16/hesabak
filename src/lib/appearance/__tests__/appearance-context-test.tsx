import { act, renderHook } from '@testing-library/react-native';
import { Appearance, I18nManager } from 'react-native';

import { useAppearance } from '@/lib/appearance/appearance-context';
import { applyDirectionPreference } from '@/lib/appearance/platform';
import { useI18n, useT } from '@/lib/i18n';
import type { AppearanceRepository } from '@/lib/settings/appearance-repository';
import { resolveAppearanceSettings } from '@/lib/settings/appearance-schema';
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
    expect(result.current.appearance.restartPromptVisible).toBe(false);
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

  it('AC-4/AC-5: language switch updates strings immediately, persists the direction preference, and asks for a restart', async () => {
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
    expect(result.current.appearance.restartPromptVisible).toBe(true);
    // The native preference is written BEFORE the reload so the next runtime
    // boots with the right direction (forceRTL never flips the live session).
    expect(allowRTL).toHaveBeenCalledWith(true);
    expect(forceRTL).toHaveBeenCalledWith(true);

    await expect(pending).resolves.toEqual({
      ok: true,
      data: { ...defaultAppearance, language: 'fa' },
    });
    expect(repository.getStored()?.language).toBe('fa');
    expect(repository.updates).toEqual([{ language: 'fa' }]);
  });

  it('AC-5: only direction-flipping language changes open the prompt; Later keeps the persisted language and preference for next launch', async () => {
    const allowRTL = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => {});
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
    expect(result.current.appearance.restartPromptVisible).toBe(false);
    expect(forceRTL).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.appearance.updateAppearance({ language: 'fa' });
    });
    expect(result.current.appearance.restartPromptVisible).toBe(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);

    await act(async () => {
      result.current.appearance.dismissRestartPrompt();
    });
    expect(result.current.appearance.restartPromptVisible).toBe(false);
    expect(result.current.appearance.language).toBe('fa');
    expect(repository.getStored()?.language).toBe('fa');

    // Next cold launch resolves the stored language and re-applies its direction.
    const nextBoot = resolveAppearanceSettings(repository.getStored(), 'en');
    expect(nextBoot.language).toBe('fa');
    applyDirectionPreference(nextBoot.language);
    expect(allowRTL).toHaveBeenLastCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);
  });

  it('AC-5: switching back from Persian to English also prompts and persists the latest choice', async () => {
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
    expect(result.current.appearance.restartPromptVisible).toBe(true);
    expect(forceRTL).toHaveBeenLastCalledWith(false);
    expect(result.current.t('common.toman')).toBe('Toman');
    expect(repository.getStored()?.language).toBe('en');
  });

  it('AC-5: shows the restart prompt on boot when the runtime direction is out of sync with stored language', async () => {
    const repository = createMockAppearanceRepository({
      initial: persianDarkAppearance,
    });
    const { Wrapper } = createAppearanceWrapper({
      settings: persianDarkAppearance,
      repository,
    });

    const { result } = await renderHook(useAppearanceTest, { wrapper: Wrapper });

    // Jest runtime has I18nManager.isRTL === false, simulating a first launch
    // on a Persian device or a stale preference from an older build.
    expect(result.current.appearance.restartPromptVisible).toBe(true);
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

  it('AC-8: a failed language write rolls back the language, the native preference and the restart prompt', async () => {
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
    expect(result.current.appearance.restartPromptVisible).toBe(false);
    expect(result.current.i18n.locale).toBe('en');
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
    expect(forceRTL).toHaveBeenLastCalledWith(true);
    expect(result.current.appearance.restartPromptVisible).toBe(true);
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
    expect(result.current.appearance.restartPromptVisible).toBe(false);
  });
});
