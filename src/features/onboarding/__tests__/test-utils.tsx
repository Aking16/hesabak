import { render, type RenderResult } from '@testing-library/react-native';
import type { PropsWithChildren, ReactElement } from 'react';

import { AppearanceRestartPrompt } from '@/components/appearance-restart-prompt';
import { ToastProvider } from '@/components/ui/toast';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { LedgerProvider } from '@/lib/finance/ledger-context';
import {
  createMockFinanceRepository,
  type MockFinanceRepository,
} from '@/lib/finance/mock/finance-repository.mock';
import {
  createMockAppearanceRepository,
  type MockAppearanceRepository,
} from '@/lib/settings/mock/appearance-repository.mock';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';
import type { AppearanceSettings } from '@/lib/settings/types';

import { OnboardingDraftProvider, useOnboardingDraft } from '../hooks/onboarding-draft-context';
import {
  createOnboardingDraftStorage,
  type DraftKeyValueStorage,
  type OnboardingDraftStorage,
} from '../hooks/onboarding-draft-storage';
import {
  ONBOARDING_DRAFT_STORAGE_KEY,
  parseStoredDraft,
  serializeDraft,
} from '../schemas/onboarding-draft-schema';
import { AccountScreen } from '../screens/account-screen';
import { PreferencesScreen } from '../screens/preferences-screen';
import type { OnboardingDraft, OnboardingLanguage } from '../types';

export type MemoryDraftStorage = DraftKeyValueStorage & {
  /** Raw JSON stored under the draft key, or null when nothing is stored. */
  getRaw(): string | null;
  /** Parsed draft via the real schema parser, or null when missing/corrupt. */
  readDraft(): OnboardingDraft | null;
  /** Replaces the stored record without going through the write queue. */
  seed(draft: OnboardingDraft | null): void;
};

/**
 * In-memory `DraftKeyValueStorage` for screen tests. It exposes the stored raw
 * JSON so tests can assert persistence and clearing, and can be seeded (or
 * shared across renders) to simulate an app relaunch.
 */
export function createMemoryDraftStorage(
  initial: OnboardingDraft | null = null
): MemoryDraftStorage {
  const data: Record<string, string> = {};

  const seed = (draft: OnboardingDraft | null): void => {
    if (draft) {
      data[ONBOARDING_DRAFT_STORAGE_KEY] = serializeDraft(draft);
    } else {
      delete data[ONBOARDING_DRAFT_STORAGE_KEY];
    }
  };
  const getRaw = (): string | null => {
    const raw = data[ONBOARDING_DRAFT_STORAGE_KEY];
    return raw === undefined ? null : raw;
  };
  seed(initial);

  return {
    async getItem(key) {
      const raw = data[key];
      return raw === undefined ? null : raw;
    },
    async setItem(key, value) {
      data[key] = value;
    },
    async removeItem(key) {
      delete data[key];
    },
    getRaw,
    readDraft() {
      const raw = getRaw();
      return raw === null ? null : parseStoredDraft(raw);
    },
    seed,
  };
}

/**
 * Mounts children only once the draft provider has resolved its initial
 * draft, so screen focus effects observe a concrete draft (as they do after
 * boot) and prefill assertions never race the loading effect.
 */
function DraftReadyGate({ children }: PropsWithChildren) {
  const { status } = useOnboardingDraft();
  if (status !== 'ready') return null;
  return <>{children}</>;
}

export type OnboardingScreenOptions = {
  settings?: Partial<AppearanceSettings>;
  initialLanguage?: OnboardingLanguage;
  /** Draft seeded into the in-memory storage before the provider loads it. */
  initialDraft?: OnboardingDraft | null;
  /** Shared memory storage for relaunch/prefill scenarios. */
  draftStorage?: MemoryDraftStorage;
  appearanceRepository?: MockAppearanceRepository;
  repository?: MockFinanceRepository;
  includeRestartPrompt?: boolean;
};

function createOnboardingHarness(options: OnboardingScreenOptions) {
  const settings: AppearanceSettings = {
    ...defaultAppearance,
    ...options.settings,
  };
  const initialLanguage = options.initialLanguage ?? settings.language;
  const appearanceRepository =
    options.appearanceRepository ??
    createMockAppearanceRepository({ initial: settings });
  const repository =
    options.repository ??
    createMockFinanceRepository({ initial: null });
  const draftStorage =
    options.draftStorage ??
    createMemoryDraftStorage(options.initialDraft ?? null);
  const draftAdapter: OnboardingDraftStorage =
    createOnboardingDraftStorage(draftStorage);
  const includeRestartPrompt = options.includeRestartPrompt === true;

  const { Wrapper: AppearanceWrapper } = createAppearanceWrapper({
    settings,
    repository: appearanceRepository,
  });

  function Wrapper({ children }: PropsWithChildren) {
    return (
      <AppearanceWrapper>
        <ToastProvider>
          <LedgerProvider initialData={null} repository={repository}>
            <OnboardingDraftProvider
              initialLanguage={initialLanguage}
              storage={draftAdapter}>
              <DraftReadyGate>
                {children}
                {includeRestartPrompt ? <AppearanceRestartPrompt /> : null}
              </DraftReadyGate>
            </OnboardingDraftProvider>
          </LedgerProvider>
        </ToastProvider>
      </AppearanceWrapper>
    );
  }

  return {
    Wrapper,
    settings,
    initialLanguage,
    appearanceRepository,
    repository,
    draftStorage,
    draftAdapter,
  };
}

export type OnboardingRenderResult = RenderResult &
  ReturnType<typeof createOnboardingHarness>;

async function renderOnboardingScreen(
  element: ReactElement,
  options: OnboardingScreenOptions
): Promise<OnboardingRenderResult> {
  const harness = createOnboardingHarness(options);
  const { Wrapper } = harness;
  const view = await render(<Wrapper>{element}</Wrapper>);
  return { ...view, ...harness };
}

/** Renders `<PreferencesScreen />` inside the full app provider chain. */
export function renderPreferences(
  options: OnboardingScreenOptions = {}
): Promise<OnboardingRenderResult> {
  return renderOnboardingScreen(<PreferencesScreen />, options);
}

/** Renders `<AccountScreen />` inside the full app provider chain. */
export function renderAccount(
  options: OnboardingScreenOptions = {}
): Promise<OnboardingRenderResult> {
  return renderOnboardingScreen(<AccountScreen />, options);
}

type JsonNode = {
  props?: Record<string, unknown>;
  children?: unknown;
};

/**
 * Walks the rendered JSON tree and returns host node props matching the
 * predicate. Keeps layout/accessibility assertions independent of snapshots.
 */
export function collectNodeProps(
  node: unknown,
  predicate: (props: Record<string, unknown>) => boolean,
  result: Record<string, unknown>[] = []
): Record<string, unknown>[] {
  if (node === null || node === undefined || typeof node !== 'object') {
    return result;
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      collectNodeProps(child, predicate, result);
    }
    return result;
  }

  const record = node as JsonNode;
  if (record.props && predicate(record.props)) {
    result.push(record.props);
  }
  if (record.children !== undefined) {
    collectNodeProps(record.children, predicate, result);
  }
  return result;
}

/** Every whitespace-separated NativeWind class token present in the tree. */
export function collectClassTokens(node: unknown): string[] {
  const classNames = collectNodeProps(
    node,
    (props) => typeof props.className === 'string'
  )
    .map((props) => props.className)
    .filter((value): value is string => typeof value === 'string');

  return classNames
    .flatMap((className) => className.split(/\s+/))
    .filter((token) => token.length > 0);
}
