import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppearanceRepository } from './appearance-repository';
import {
  mergeAppearance,
  parseAppearancePatch,
  parseStoredAppearance,
  serializeStoredAppearance,
} from './appearance-schema';
import {
  APPEARANCE_STORAGE_KEY,
  type AppearancePatch,
  type AppearanceSettings,
  type SettingsResult,
} from './types';

/** Minimal key-value contract so tests can inject an in-memory storage. */
export type KeyValueStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

/**
 * Legacy pre-ledger appearance slice. Preserved for existing appearance tests
 * and as the fallback used by `createLedgerAppearanceRepository` before a
 * ledger exists; the ledger adapter is the app-wide default.
 */
export function createAsyncStorageAppearanceRepository(
  storage: KeyValueStorage = AsyncStorage
): AppearanceRepository {
  let writeQueue: Promise<unknown> = Promise.resolve();

  return {
    load(): Promise<SettingsResult<AppearanceSettings | null>> {
      return (async () => {
        let raw: string | null;
        try {
          raw = await storage.getItem(APPEARANCE_STORAGE_KEY);
        } catch {
          return { ok: false, error: 'read_failed' };
        }

        if (raw == null) {
          return { ok: true, data: null };
        }

        const parsed = parseStoredAppearance(raw);
        if (!parsed) {
          return { ok: false, error: 'corrupt_settings' };
        }
        return { ok: true, data: parsed };
      })();
    },

    update(
      patch: AppearancePatch,
      base: AppearanceSettings
    ): Promise<SettingsResult<AppearanceSettings>> {
      const run = async (): Promise<SettingsResult<AppearanceSettings>> => {
        const sanitized = parseAppearancePatch(patch);
        if (!sanitized) {
          return { ok: false, error: 'invalid_patch' };
        }

        const next = mergeAppearance(base, sanitized);
        try {
          await storage.setItem(APPEARANCE_STORAGE_KEY, serializeStoredAppearance(next));
        } catch {
          return { ok: false, error: 'write_failed' };
        }
        return { ok: true, data: next };
      };

      const pending = writeQueue.then(run, run);
      writeQueue = pending.then(
        () => undefined,
        () => undefined
      );
      return pending;
    },
  };
}

/** @deprecated App default lives in `ledger-appearance-repository.ts`. */
