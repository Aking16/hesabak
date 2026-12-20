import type { AppearanceRepository } from '../appearance-repository';
import { mergeAppearance } from '../appearance-schema';
import type {
  AppearancePatch,
  AppearanceSettings,
  SettingsErrorCode,
  SettingsResult,
} from '../types';

export type MockAppearanceRepository = AppearanceRepository & {
  getStored(): AppearanceSettings | null;
  readonly updates: AppearancePatch[];
  failNextLoad(error?: SettingsErrorCode): void;
  failNextUpdate(error?: SettingsErrorCode): void;
};

/**
 * In-memory repository for provider and screen tests. Failure modes are
 * injected per call without touching the stored snapshot.
 */
export function createMockAppearanceRepository(options: {
  initial?: AppearanceSettings | null;
} = {}): MockAppearanceRepository {
  let stored: AppearanceSettings | null = options.initial ? { ...options.initial } : null;
  let nextLoadError: SettingsErrorCode | null = null;
  let nextUpdateError: SettingsErrorCode | null = null;
  const updates: AppearancePatch[] = [];

  return {
    updates,
    getStored: () => (stored ? { ...stored } : null),
    failNextLoad(error: SettingsErrorCode = 'read_failed') {
      nextLoadError = error;
    },
    failNextUpdate(error: SettingsErrorCode = 'write_failed') {
      nextUpdateError = error;
    },
    async load(): Promise<SettingsResult<AppearanceSettings | null>> {
      if (nextLoadError) {
        const error = nextLoadError;
        nextLoadError = null;
        return { ok: false, error };
      }
      return { ok: true, data: stored ? { ...stored } : null };
    },
    async update(
      patch: AppearancePatch,
      base: AppearanceSettings
    ): Promise<SettingsResult<AppearanceSettings>> {
      updates.push({ ...patch });
      if (nextUpdateError) {
        const error = nextUpdateError;
        nextUpdateError = null;
        return { ok: false, error };
      }
      stored = mergeAppearance(base, patch);
      return { ok: true, data: { ...stored } };
    },
  };
}
