import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  applyDirectionPreference,
  applyThemeMode,
  directionChangeNeedsRestart,
  isDirectionOutOfSync,
  resolveLaunchIsRtl,
} from '@/lib/appearance/platform';
import type { AppearanceRepository } from '@/lib/settings/appearance-repository';
import {
  mergeAppearance,
  parseAppearancePatch,
  resolveAppearanceSettings,
} from '@/lib/settings/appearance-schema';
import { appearanceRepository as defaultRepository } from '@/lib/settings/async-storage-appearance-repository';
import type {
  AppearancePatch,
  AppearanceSettings,
  CurrencyDisplay,
  FontScale,
  Language,
  SettingsErrorCode,
  SettingsResult,
  ThemeMode,
} from '@/lib/settings/types';
import { fontScaleMultiplier as getFontScaleMultiplier } from '@/theme/typography';

function hasChanged(
  previous: AppearanceSettings,
  next: AppearanceSettings
): boolean {
  return (
    previous.language !== next.language ||
    previous.theme !== next.theme ||
    previous.fontScale !== next.fontScale ||
    previous.currencyDisplay !== next.currencyDisplay
  );
}

export type AppearanceContextValue = {
  settings: AppearanceSettings;
  theme: ThemeMode;
  fontScale: FontScale;
  fontScaleMultiplier: number;
  language: Language;
  currencyDisplay: CurrencyDisplay;
  /** Locale direction, derived from the selected language. */
  isRtl: boolean;
  /** Persists a patch optimistically and reverts on failure. */
  updateAppearance(patch: AppearancePatch): Promise<SettingsResult<AppearanceSettings>>;
  /** Retries loading the stored appearance record after a load error. */
  reload(): Promise<void>;
  loadError: SettingsErrorCode | null;
  restartPromptVisible: boolean;
  dismissRestartPrompt(): void;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export type AppearanceProviderProps = PropsWithChildren<{
  /** Settings resolved at boot (stored record or defaults + device language). */
  initialSettings: AppearanceSettings;
  initialLoadError?: SettingsErrorCode | null;
  repository?: AppearanceRepository;
}>;

export function AppearanceProvider({
  children,
  initialSettings,
  initialLoadError = null,
  repository = defaultRepository,
}: AppearanceProviderProps) {
  const [settings, setSettings] = useState<AppearanceSettings>(initialSettings);
  const [loadError, setLoadError] = useState<SettingsErrorCode | null>(initialLoadError);
  // If this runtime booted with the wrong native direction (first launch on a
  // Persian device, or a stale preference from an older build), the boot
  // helper has already persisted the right value — ask for one restart.
  const [restartPromptVisible, setRestartPromptVisible] = useState(() =>
    isDirectionOutOfSync(initialSettings.language)
  );
  const settingsRef = useRef(settings);

  const commit = useCallback((next: AppearanceSettings) => {
    settingsRef.current = next;
    setSettings(next);
  }, []);

  // Theme override: `system` follows the OS live; Light/Dark force the scheme.
  useEffect(() => {
    applyThemeMode(settings.theme);
  }, [settings.theme]);

  const updateAppearance = useCallback(
    async (patch: AppearancePatch): Promise<SettingsResult<AppearanceSettings>> => {
      const sanitized = parseAppearancePatch(patch);
      if (!sanitized) {
        return { ok: false, error: 'invalid_patch' };
      }

      const previous = settingsRef.current;
      const next = mergeAppearance(previous, sanitized);

      if (!hasChanged(previous, next)) {
        return { ok: true, data: previous };
      }

      const flipsDirection =
        previous.language !== next.language &&
        resolveLaunchIsRtl(previous.language) !== resolveLaunchIsRtl(next.language);

      if (flipsDirection) {
        // Write the native preference BEFORE any reload/restart can happen:
        // forceRTL only applies on the next runtime start. This never flips
        // the live session (I18nManager.isRTL is a boot-time snapshot).
        applyDirectionPreference(next.language);
      }

      commit(next);
      if (flipsDirection && directionChangeNeedsRestart()) {
        setRestartPromptVisible(true);
      }

      const result = await repository.update(sanitized, previous);
      if (result.ok) {
        return result;
      }

      // Roll back only the fields that still hold the optimistic value, so a
      // concurrent successful update is never overwritten by an older failure.
      const current = settingsRef.current;
      const rolledBack: AppearanceSettings = {
        language:
          current.language === next.language && sanitized.language !== undefined
            ? previous.language
            : current.language,
        theme:
          current.theme === next.theme && sanitized.theme !== undefined
            ? previous.theme
            : current.theme,
        fontScale:
          current.fontScale === next.fontScale && sanitized.fontScale !== undefined
            ? previous.fontScale
            : current.fontScale,
        currencyDisplay:
          current.currencyDisplay === next.currencyDisplay && sanitized.currencyDisplay !== undefined
            ? previous.currencyDisplay
            : current.currencyDisplay,
      };

      if (hasChanged(current, rolledBack)) {
        commit(rolledBack);
      }
      if (flipsDirection && rolledBack.language === previous.language) {
        // Restore the native direction preference to match the rolled-back language.
        applyDirectionPreference(previous.language);
        setRestartPromptVisible(false);
      }

      return { ok: false, error: result.error };
    },
    [commit, repository]
  );

  const reload = useCallback(async () => {
    const result = await repository.load();
    if (!result.ok) {
      setLoadError(result.error);
      return;
    }
    setLoadError(null);
    if (!result.data) return;

    const current = settingsRef.current;
    const resolved = resolveAppearanceSettings(result.data, current.language);
    const flipsDirection =
      current.language !== resolved.language &&
      resolveLaunchIsRtl(current.language) !== resolveLaunchIsRtl(resolved.language);
    if (flipsDirection) {
      applyDirectionPreference(resolved.language);
    }
    if (hasChanged(current, resolved)) {
      commit(resolved);
    }
    if (flipsDirection && directionChangeNeedsRestart()) {
      setRestartPromptVisible(true);
    }
  }, [commit, repository]);

  const dismissRestartPrompt = useCallback(() => {
    setRestartPromptVisible(false);
  }, []);

  const value = useMemo<AppearanceContextValue>(
    () => ({
      settings,
      theme: settings.theme,
      fontScale: settings.fontScale,
      fontScaleMultiplier: getFontScaleMultiplier(settings.fontScale),
      language: settings.language,
      currencyDisplay: settings.currencyDisplay,
      isRtl: resolveLaunchIsRtl(settings.language),
      updateAppearance,
      reload,
      loadError,
      restartPromptVisible,
      dismissRestartPrompt,
    }),
    [
      settings,
      updateAppearance,
      reload,
      loadError,
      restartPromptVisible,
      dismissRestartPrompt,
    ]
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceContextValue {
  const value = useContext(AppearanceContext);
  if (!value) {
    throw new Error('useAppearance must be used inside an <AppearanceProvider />');
  }
  return value;
}

/**
 * Returns the appearance context when available, or `null` in isolated
 * primitive tests that render without the root provider.
 */
export function useOptionalAppearance(): AppearanceContextValue | null {
  return useContext(AppearanceContext);
}
