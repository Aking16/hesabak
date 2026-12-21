import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ONBOARDING_DRAFT_STORAGE_KEY,
  parseStoredDraft,
  serializeDraft,
} from '../schemas/onboarding-draft-schema';
import type { OnboardingDraft } from '../types';

/** Minimal key-value contract so tests can inject an in-memory storage. */
export type DraftKeyValueStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export type OnboardingDraftStorage = {
  load(): Promise<OnboardingDraft | null>;
  save(draft: OnboardingDraft): Promise<void>;
  clear(): Promise<void>;
};

/**
 * Draft persistence adapter. Persistence is best-effort: a storage failure
 * never throws into a screen (the in-memory draft keeps working), and `load`
 * returns `null` for missing, corrupt, unsupported or unreadable records so
 * onboarding simply restarts from its defaults.
 */
export function createOnboardingDraftStorage(
  storage: DraftKeyValueStorage = AsyncStorage
): OnboardingDraftStorage {
  // Saves and clears are chained so rapid calls land in call order (last call
  // wins) instead of racing. Each queued task swallows its own storage error,
  // so the queue never rejects and a failure cannot strand later writes.
  let writeQueue: Promise<void> = Promise.resolve();

  function enqueueWrite(operation: () => Promise<void>): Promise<void> {
    const run = async (): Promise<void> => {
      try {
        await operation();
      } catch {
        // Best-effort persistence: keep the in-memory draft, retry on next save.
      }
    };

    const pending = writeQueue.then(run, run);
    writeQueue = pending.then(
      () => undefined,
      () => undefined
    );
    return pending;
  }

  return {
    async load(): Promise<OnboardingDraft | null> {
      let raw: string | null;
      try {
        raw = await storage.getItem(ONBOARDING_DRAFT_STORAGE_KEY);
      } catch {
        return null;
      }

      if (raw == null) return null;

      return parseStoredDraft(raw);
    },

    save(draft: OnboardingDraft): Promise<void> {
      const serialized = serializeDraft(draft);
      return enqueueWrite(() => storage.setItem(ONBOARDING_DRAFT_STORAGE_KEY, serialized));
    },

    clear(): Promise<void> {
      return enqueueWrite(() => storage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY));
    },
  };
}

export const onboardingDraftStorage: OnboardingDraftStorage = createOnboardingDraftStorage();
