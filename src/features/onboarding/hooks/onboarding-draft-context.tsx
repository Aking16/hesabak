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
  createInitialDraft,
  withDraftLanguage,
} from '../schemas/onboarding-draft-schema';
import type {
  OnboardingCalendar,
  OnboardingDraft,
  OnboardingLanguage,
  OnboardingStep,
} from '../types';
import {
  onboardingDraftStorage,
  type OnboardingDraftStorage,
} from './onboarding-draft-storage';

export type OnboardingDraftStatus = 'loading' | 'ready';

export type OnboardingAccountDraftPatch = Partial<
  Pick<
    OnboardingDraft,
    'profileName' | 'accountName' | 'accountType' | 'openingBalance'
  >
>;

export type OnboardingDraftContextValue = {
  /** Null until the stored draft has been resolved (or created from defaults). */
  draft: OnboardingDraft | null;
  status: OnboardingDraftStatus;
  /** Switches the draft language while keeping a chosen calendar. */
  setLanguage(language: OnboardingLanguage): void;
  setCalendar(calendar: OnboardingCalendar): void;
  setScreen(screen: OnboardingStep): void;
  updateAccountDraft(patch: OnboardingAccountDraftPatch): void;
  /** Removes the persisted draft; in-memory state stays for the final render. */
  clearDraft(): Promise<void>;
};

const OnboardingDraftContext =
  createContext<OnboardingDraftContextValue | null>(null);

export type OnboardingDraftProviderProps = PropsWithChildren<{
  /** Locale resolved at boot, used only when no usable draft exists. */
  initialLanguage: OnboardingLanguage;
  storage?: OnboardingDraftStorage;
}>;

/**
 * Holds the in-progress onboarding draft for the whole onboarding flow. State
 * updates are synchronous so screens can prefill immediately; persistence is
 * best-effort and ordered by the storage adapter, so a failed write never
 * breaks the in-memory draft.
 */
export function OnboardingDraftProvider({
  children,
  initialLanguage,
  storage = onboardingDraftStorage,
}: OnboardingDraftProviderProps) {
  const [status, setStatus] = useState<OnboardingDraftStatus>('loading');
  const [draft, setDraft] = useState<OnboardingDraft | null>(null);
  const draftRef = useRef<OnboardingDraft | null>(null);
  const clearedRef = useRef(false);
  // Boot locale is only a default for a new draft; later locale switches come
  // from the user's explicit choice on Preferences.
  const initialLanguageRef = useRef(initialLanguage);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      let stored = null;
      try {
        stored = await storage.load();
      } catch {
        stored = null;
      }
      if (cancelled) return;
      const initial = stored ?? createInitialDraft(initialLanguageRef.current);
      draftRef.current = initial;
      setDraft(initial);
      setStatus('ready');
    })();
    return () => {
      cancelled = true;
    };
  }, [storage]);

  const applyDraft = useCallback(
    (updater: (current: OnboardingDraft) => OnboardingDraft) => {
      if (clearedRef.current) return;
      const current = draftRef.current;
      if (!current) return;
      const next = updater(current);
      if (next === current) return;
      draftRef.current = next;
      setDraft(next);
      void Promise.resolve(storage.save(next)).catch(() => {});
    },
    [storage]
  );

  const setLanguage = useCallback(
    (language: OnboardingLanguage) => {
      applyDraft((current) =>
        current.language === language
          ? current
          : withDraftLanguage(current, language)
      );
    },
    [applyDraft]
  );

  const setCalendar = useCallback(
    (calendar: OnboardingCalendar) => {
      applyDraft((current) =>
        current.calendar === calendar ? current : { ...current, calendar }
      );
    },
    [applyDraft]
  );

  const setScreen = useCallback(
    (screen: OnboardingStep) => {
      applyDraft((current) =>
        current.screen === screen ? current : { ...current, screen }
      );
    },
    [applyDraft]
  );

  const updateAccountDraft = useCallback(
    (patch: OnboardingAccountDraftPatch) => {
      applyDraft((current) => {
        const next: OnboardingDraft = {
          ...current,
          ...(patch.profileName !== undefined
            ? { profileName: patch.profileName }
            : {}),
          ...(patch.accountName !== undefined
            ? { accountName: patch.accountName }
            : {}),
          ...(patch.accountType !== undefined
            ? { accountType: patch.accountType }
            : {}),
          ...(patch.openingBalance !== undefined
            ? { openingBalance: patch.openingBalance }
            : {}),
        };
        const unchanged =
          next.profileName === current.profileName &&
          next.accountName === current.accountName &&
          next.accountType === current.accountType &&
          next.openingBalance === current.openingBalance;
        return unchanged ? current : next;
      });
    },
    [applyDraft]
  );

  const clearDraft = useCallback(async () => {
    clearedRef.current = true;
    try {
      await storage.clear();
    } catch {
      // Best-effort: a completed ledger is authoritative and never routes back
      // to onboarding, so a stale draft is ignored on the next launch.
    }
  }, [storage]);

  const value = useMemo<OnboardingDraftContextValue>(
    () => ({
      draft,
      status,
      setLanguage,
      setCalendar,
      setScreen,
      updateAccountDraft,
      clearDraft,
    }),
    [
      draft,
      status,
      setLanguage,
      setCalendar,
      setScreen,
      updateAccountDraft,
      clearDraft,
    ]
  );

  return (
    <OnboardingDraftContext.Provider value={value}>
      {children}
    </OnboardingDraftContext.Provider>
  );
}

export function useOnboardingDraft(): OnboardingDraftContextValue {
  const value = useContext(OnboardingDraftContext);
  if (!value) {
    throw new Error(
      'useOnboardingDraft must be used inside an <OnboardingDraftProvider />'
    );
  }
  return value;
}
