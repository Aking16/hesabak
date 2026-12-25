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
  resolveLaunchIsRtl,
} from '@/lib/appearance/platform';
import type { AppearanceRepository } from '@/lib/settings/appearance-repository';
import {
  mergeAppearance,
  parseAppearancePatch,
  resolveAppearanceSettings,
} from '@/lib/settings/appearance-schema';
import { appearanceRepository as defaultRepository } from '@/lib/settings/ledger-appearance-repository';
import type { Calendar } from '@/lib/finance/types';
import {
  defaultCalendarForLanguage,
  defaultDigitsForLanguage,
  type AppearancePatch,
  type AppearanceSettings,
  type CurrencyDisplay,
  type DigitStyle,
  type FontScale,
  type Language,
  type SettingsErrorCode,
  type SettingsResult,
  type ThemeMode,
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
    previous.currencyDisplay !== next.currencyDisplay ||
    previous.digits !== next.digits ||
    previous.calendar !== next.calendar
  );
}

export type AppearanceContextValue = {
  settings: AppearanceSettings;
  theme: ThemeMode;
  fontScale: FontScale;
  fontScaleMultiplier: number;
  language: Language;
  currencyDisplay: CurrencyDisplay;
  digits: DigitStyle;
  calendar: Calendar;
  /** Locale direction, derived from the selected language. */
  isRtl: boolean;
  /** Persists a patch optimistically and reverts on failure. */
  updateAppearance(patch: AppearancePatch): Promise<SettingsResult<AppearanceSettings>>;
  /** Retries loading the stored appearance record after a load error. */
  reload(): Promise<void>;
  loadError: SettingsErrorCode | null;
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
      // Language switches carry still-default display settings along to the
      // new language. Explicit overrides (e.g. Persian digits in English, or
      // Jalali in English) are left untouched.
      const effectivePatch: AppearancePatch = { ...sanitized };
      if (
        effectivePatch.language !== undefined &&
        effectivePatch.language !== previous.language
      ) {
        if (
          effectivePatch.digits === undefined &&
          previous.digits === defaultDigitsForLanguage(previous.language)
        ) {
          effectivePatch.digits = defaultDigitsForLanguage(effectivePatch.language);
        }
        if (
          effectivePatch.calendar === undefined &&
          previous.calendar === defaultCalendarForLanguage(previous.language)
        ) {
          effectivePatch.calendar = defaultCalendarForLanguage(effectivePatch.language);
        }
      }
      const next = mergeAppearance(previous, effectivePatch);

      if (!hasChanged(previous, next)) {
        return { ok: true, data: previous };
      }

      const flipsDirection =
        previous.language !== next.language &&
        resolveLaunchIsRtl(previous.language) !== resolveLaunchIsRtl(next.language);

      if (flipsDirection) {
        // Persist the native preference so a real build's host chrome matches
        // the locale on its next start. The live app layout mirrors from the
        // locale immediately via DirectionRoot.
        applyDirectionPreference(next.language);
      }

      commit(next);

      const result = await repository.update(effectivePatch, previous);
      if (result.ok) {
        return result;
      }

      // Roll back only the fields that still hold the optimistic value, so a
      // concurrent successful update is never overwritten by an older failure.
      const current = settingsRef.current;
      const rolledBack: AppearanceSettings = {
        language:
          current.language === next.language && effectivePatch.language !== undefined
            ? previous.language
            : current.language,
        theme:
          current.theme === next.theme && effectivePatch.theme !== undefined
            ? previous.theme
            : current.theme,
        fontScale:
          current.fontScale === next.fontScale && effectivePatch.fontScale !== undefined
            ? previous.fontScale
            : current.fontScale,
        currencyDisplay:
          current.currencyDisplay === next.currencyDisplay &&
          effectivePatch.currencyDisplay !== undefined
            ? previous.currencyDisplay
            : current.currencyDisplay,
        digits:
          current.digits === next.digits && effectivePatch.digits !== undefined
            ? previous.digits
            : current.digits,
        calendar:
          current.calendar === next.calendar && effectivePatch.calendar !== undefined
            ? previous.calendar
            : current.calendar,
      };

      if (hasChanged(current, rolledBack)) {
        commit(rolledBack);
      }
      if (flipsDirection && rolledBack.language === previous.language) {
        // Restore the native direction preference to match the rolled-back
        // language.
        applyDirectionPreference(previous.language);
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
  }, [commit, repository]);

  const value = useMemo<AppearanceContextValue>(
    () => ({
      settings,
      theme: settings.theme,
      fontScale: settings.fontScale,
      fontScaleMultiplier: getFontScaleMultiplier(settings.fontScale),
      language: settings.language,
      currencyDisplay: settings.currencyDisplay,
      digits: settings.digits,
      calendar: settings.calendar,
      isRtl: resolveLaunchIsRtl(settings.language),
      updateAppearance,
      reload,
      loadError,
    }),
    [settings, updateAppearance, reload, loadError]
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
