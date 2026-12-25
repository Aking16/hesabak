import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Slot, router as expoRouter } from 'expo-router';
import { renderRouter, testRouter } from 'expo-router/testing-library';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import OnboardingLayout from '@/app/(onboarding)/_layout';
import RootLayout from '@/app/_layout';
import IndexRoute from '@/app/index';
import { RootGate } from '@/components/shell/root-gate';
import { ToastProvider } from '@/components/ui/toast';
import {
  OnboardingDraftProvider,
  useOnboardingDraft,
} from '@/features/onboarding/hooks/onboarding-draft-context';
import type { OnboardingDraftStorage } from '@/features/onboarding/hooks/onboarding-draft-storage';
import {
  ONBOARDING_DRAFT_STORAGE_KEY,
  serializeDraft,
} from '@/features/onboarding/schemas/onboarding-draft-schema';
import type { OnboardingDraft } from '@/features/onboarding/types';
import { AppearanceProvider } from '@/lib/appearance/appearance-context';
import { LEDGER_STORAGE_KEY } from '@/lib/finance/data/storage-keys';
import { LedgerProvider, useLedger } from '@/lib/finance/ledger-context';
import { emptyLedgerState } from '@/lib/finance/mock/fixtures';
import {
  createMockFinanceRepository,
  type MockFinanceRepository,
} from '@/lib/finance/mock/finance-repository.mock';
import type {
  FinanceResult,
  LedgerData,
  OnboardingInput,
} from '@/lib/finance/types';
import { I18nProvider, translate } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';

// NativeWind's stylesheet is compiled by Metro; Jest only needs the import to resolve.
jest.mock('../../global.css', () => ({}));

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve()),
  hideAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'en', languageTag: 'en-US' }],
}));

jest.mock('expo-symbols', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    SymbolView: (props: { name: { ios: string }; testID?: string }) =>
      React.createElement(RN.View, {
        testID: props.testID ?? `symbol-${props.name.ios}`,
      }),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  const InsetsContext = React.createContext(insets);
  const FrameContext = React.createContext(frame);

  return {
    SafeAreaProvider: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(
        InsetsContext.Provider,
        { value: insets },
        React.createElement(FrameContext.Provider, { value: frame }, children)
      ),
    SafeAreaView: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(RN.View, null, children),
    SafeAreaInsetsContext: InsetsContext,
    SafeAreaFrameContext: FrameContext,
    useSafeAreaInsets: () => insets,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: { insets, frame },
  };
});

jest.mock('../../lib/appearance/platform', () => ({
  applyDirectionPreference: jest.fn(),
  applyThemeMode: jest.fn(),
  resolveLaunchIsRtl: jest.fn((locale: string) => locale === 'fa'),
}));

// `expo-router`'s `renderRouter` enables Jest fake timers, which deadlock
// @testing-library/react-native 14's async cleanup/act in this environment.
// Keep real timers for the router suite and restore the Jest API afterwards.
const originalUseFakeTimers = jest.useFakeTimers;

beforeAll(() => {
  (jest as unknown as { useFakeTimers: () => typeof jest }).useFakeTimers = () => jest;
});

afterAll(() => {
  jest.useFakeTimers = originalUseFakeTimers;
});

function text(key: Parameters<typeof translate>[2]): string {
  return translate(en, 'en', key);
}

function createDeferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

const defaultAsyncStorageGetItem = (
  AsyncStorage.getItem as jest.Mock
).getMockImplementation();

const ONBOARDING_INPUT: OnboardingInput = {
  language: 'fa',
  calendar: 'jalali',
  profileName: 'Sara',
  account: { name: 'Main cash', type: 'cash', openingBalance: 0 },
};

const ACCOUNT_DRAFT: OnboardingDraft = {
  screen: 'account',
  language: 'fa',
  calendar: 'jalali',
  profileName: 'Sara',
  accountName: 'Main cash',
  accountType: 'cash',
  openingBalance: '125000',
};

const PREFERENCES_DRAFT: OnboardingDraft = {
  screen: 'preferences',
  language: 'en',
  calendar: 'gregorian',
  profileName: '',
  accountName: '',
  accountType: 'cash',
  openingBalance: '',
};

function createDeferredDraftStorage() {
  const deferred = createDeferred<OnboardingDraft | null>();
  const storage: OnboardingDraftStorage = {
    load: () => deferred.promise,
    save: async () => undefined,
    clear: async () => undefined,
  };
  return { storage, resolve: deferred.resolve };
}

function createDeferredFinanceRepository() {
  const deferred = createDeferred<FinanceResult<LedgerData | null>>();
  const base = createMockFinanceRepository({ initial: null });
  const repository: MockFinanceRepository = {
    ...base,
    load: () => deferred.promise,
  };
  return { repository, resolve: deferred.resolve };
}

type ProvidersProps = {
  repository: MockFinanceRepository;
  draftStorage?: OnboardingDraftStorage;
  children?: React.ReactNode;
};

function Providers({ children, repository, draftStorage }: ProvidersProps) {
  return (
    <AppearanceProvider initialSettings={defaultAppearance}>
      <I18nProvider locale="en">
        <ToastProvider>
          <LedgerProvider repository={repository}>
            <OnboardingDraftProvider initialLanguage="en" storage={draftStorage}>
              {children}
            </OnboardingDraftProvider>
          </LedgerProvider>
        </ToastProvider>
      </I18nProvider>
    </AppearanceProvider>
  );
}

function GateContent() {
  return <Text testID="gate-content">ready</Text>;
}

describe('RootGate', () => {
  beforeEach(async () => {
    jest.useRealTimers();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows root-loading while the ledger load is pending', async () => {
    const { repository, resolve } = createDeferredFinanceRepository();

    await render(
      <Providers repository={repository}>
        <RootGate>
          <GateContent />
        </RootGate>
      </Providers>
    );

    expect(screen.getByTestId('root-loading')).toBeOnTheScreen();
    expect(screen.queryByTestId('gate-content')).toBeNull();

    await act(async () => {
      resolve({ ok: true, data: null });
    });

    await waitFor(() => expect(screen.getByTestId('gate-content')).toBeOnTheScreen());
    expect(screen.queryByTestId('root-loading')).toBeNull();
  });

  it('waits for the onboarding draft before mounting content when the ledger is missing', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    const draft = createDeferredDraftStorage();

    await render(
      <Providers repository={repository} draftStorage={draft.storage}>
        <RootGate>
          <GateContent />
        </RootGate>
      </Providers>
    );

    // Ledger resolves as missing, but the draft is still loading.
    await waitFor(() => expect(screen.getByTestId('root-loading')).toBeOnTheScreen());
    expect(screen.queryByTestId('gate-content')).toBeNull();

    await act(async () => {
      draft.resolve(null);
    });

    await waitFor(() => expect(screen.getByTestId('gate-content')).toBeOnTheScreen());
  });

  it('does not wait for the draft when the ledger is already completed', async () => {
    const repository = createMockFinanceRepository({ initial: emptyLedgerState });
    const draft = createDeferredDraftStorage();

    await render(
      <Providers repository={repository} draftStorage={draft.storage}>
        <RootGate>
          <GateContent />
        </RootGate>
      </Providers>
    );

    await waitFor(() => expect(screen.getByTestId('gate-content')).toBeOnTheScreen());
    expect(screen.queryByTestId('root-loading')).toBeNull();
  });

  it('renders a translated error with retry and recovers to onboarding', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    repository.failNextLoad('corrupt_data');

    await render(
      <Providers repository={repository}>
        <RootGate>
          <GateContent />
        </RootGate>
      </Providers>
    );

    await waitFor(() => expect(screen.getByTestId('root-error')).toBeOnTheScreen());
    expect(screen.getByText(text('finance.error.corrupt_data'))).toBeOnTheScreen();
    expect(screen.queryByTestId('gate-content')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: text('common.retry') }));

    await waitFor(() => expect(screen.getByTestId('gate-content')).toBeOnTheScreen());
    expect(screen.queryByTestId('root-error')).toBeNull();
  });

  it('shows root-loading while retrying and recovers to the completed app', async () => {
    const base = createMockFinanceRepository({ initial: emptyLedgerState });
    const retry = createDeferred<FinanceResult<LedgerData | null>>();
    let loadCalls = 0;
    const repository: MockFinanceRepository = {
      ...base,
      load: () => {
        loadCalls += 1;
        if (loadCalls === 1) {
          return Promise.resolve({ ok: false, error: 'read_failed' });
        }
        return retry.promise;
      },
    };

    await render(
      <Providers repository={repository}>
        <RootGate>
          <GateContent />
        </RootGate>
      </Providers>
    );

    await waitFor(() => expect(screen.getByTestId('root-error')).toBeOnTheScreen());
    expect(screen.getByText(text('finance.error.read_failed'))).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: text('common.retry') }));
    expect(screen.getByTestId('root-loading')).toBeOnTheScreen();
    expect(screen.queryByTestId('root-error')).toBeNull();

    await act(async () => {
      retry.resolve({ ok: true, data: emptyLedgerState });
    });

    await waitFor(() => expect(screen.getByTestId('gate-content')).toBeOnTheScreen());
    expect(screen.queryByTestId('root-loading')).toBeNull();
  });
});

function RouteMarker({ testID }: { testID: string }) {
  return <Text testID={testID}>{testID}</Text>;
}

function HomeStub() {
  return <RouteMarker testID="route-home" />;
}

function PreferencesStub() {
  return <RouteMarker testID="route-onboarding-preferences" />;
}

function AccountStub() {
  const ledger = useLedger();
  const { draft } = useOnboardingDraft();

  return (
    <View>
      <RouteMarker testID="route-onboarding-account" />
      <Text testID="route-onboarding-account-profile">{draft?.profileName ?? ''}</Text>
      <Pressable
        testID="complete-onboarding"
        onPress={() => {
          void ledger.completeOnboarding(ONBOARDING_INPUT);
        }}>
        <Text>complete</Text>
      </Pressable>
    </View>
  );
}

function TabsLayoutStub() {
  return <Slot />;
}

function AppRouteStub({ testID }: { testID: string }) {
  return <RouteMarker testID={testID} />;
}

function AccountsStub() {
  return <AppRouteStub testID="route-accounts" />;
}

function SettingsStub() {
  return <AppRouteStub testID="route-settings" />;
}

function LegacyRedirectStub() {
  return <AppRouteStub testID="route-legacy-redirect" />;
}

function BudgetsTabStub() {
  return <AppRouteStub testID="route-budgets-tab" />;
}

function ActivityTabStub() {
  return <AppRouteStub testID="route-activity-tab" />;
}

function AccountDetailStub() {
  return <AppRouteStub testID="route-account-detail" />;
}

function CategoriesStub() {
  return <AppRouteStub testID="route-categories" />;
}

function TransactionsNewStub() {
  return <AppRouteStub testID="route-transactions-new" />;
}

function TransactionsEditStub() {
  return <AppRouteStub testID="route-transactions-edit" />;
}

function RecurringStub() {
  return <AppRouteStub testID="route-recurring" />;
}

function RecurringNewStub() {
  return <AppRouteStub testID="route-recurring-new" />;
}

function RecurringDetailStub() {
  return <AppRouteStub testID="route-recurring-detail" />;
}

function JobsStub() {
  return <AppRouteStub testID="route-jobs" />;
}

function JobsNewStub() {
  return <AppRouteStub testID="route-jobs-new" />;
}

function JobDetailStub() {
  return <AppRouteStub testID="route-job-detail" />;
}

function HoursNewStub() {
  return <AppRouteStub testID="route-hours-new" />;
}

function DesignStub() {
  return <AppRouteStub testID="route-design" />;
}

/**
 * In-memory route tree mirroring the real app's file layout and root Stack
 * screen names. The root layout, index route and onboarding layout are the
 * real modules; only leaf screens are lightweight markers so the gate is
 * tested without pulling in heavy feature UI.
 */
function createTestRoutes() {
  return {
    _layout: {
      default: RootLayout,
      unstable_settings: { anchor: 'index' },
    },
    index: IndexRoute,
    '(onboarding)/_layout': {
      default: OnboardingLayout,
      unstable_settings: { anchor: 'preferences' },
    },
    '(onboarding)/preferences': PreferencesStub,
    '(onboarding)/account': AccountStub,
    '(tabs)/_layout': {
      default: TabsLayoutStub,
      unstable_settings: { anchor: 'home' },
    },
    '(tabs)/home': HomeStub,
    '(tabs)/activity': ActivityTabStub,
    '(tabs)/budgets': BudgetsTabStub,
    '(tabs)/accounts': AccountsStub,
    'accounts/[id]': AccountDetailStub,
    categories: CategoriesStub,
    settings: SettingsStub,
    expenses: LegacyRedirectStub,
    incomes: LegacyRedirectStub,
    analysis: LegacyRedirectStub,
    'transactions/new': TransactionsNewStub,
    'transactions/[id]': TransactionsEditStub,
    'recurring/index': RecurringStub,
    'recurring/new': RecurringNewStub,
    'recurring/[id]': RecurringDetailStub,
    'jobs/index': JobsStub,
    'jobs/new': JobsNewStub,
    'jobs/[id]': JobDetailStub,
    'hours/new': HoursNewStub,
    __design: DesignStub,
  };
}

async function seedCompletedLedger() {
  await AsyncStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(emptyLedgerState));
}

async function seedDraft(draft: OnboardingDraft) {
  await AsyncStorage.setItem(ONBOARDING_DRAFT_STORAGE_KEY, serializeDraft(draft));
}

describe('root layout routing gate', () => {
  let activeRouter: Awaited<ReturnType<typeof renderRouter>> | null = null;

  async function renderGateRouter(initialUrl: string) {
    activeRouter = await renderRouter(createTestRoutes(), { initialUrl });
    return activeRouter;
  }

  beforeEach(async () => {
    jest.useRealTimers();
    await AsyncStorage.clear();
  });

  afterEach(async () => {
    const router = activeRouter;
    activeRouter = null;
    if (router) {
      await router.unmount();
    }
    jest.restoreAllMocks();
    // AsyncStorage's Jest mock methods are already `jest.fn()`s, so
    // `restoreAllMocks()` cannot restore a `jest.spyOn` override on them.
    // Put the mock's default implementation back explicitly.
    if (defaultAsyncStorageGetItem) {
      (AsyncStorage.getItem as jest.Mock).mockImplementation(defaultAsyncStorageGetItem);
    }
    jest.useRealTimers();
  });

  it('routes a missing ledger at / to onboarding preferences and never shows app content', async () => {
    const router = await renderGateRouter('/');

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
    expect(router.getPathname()).toBe('/preferences');
    expect(screen.queryByTestId('route-home')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();
    expect(
      StyleSheet.flatten(screen.getByTestId('direction-root').props.style)
    ).toMatchObject({ direction: 'ltr' });
  });

  it('derives the root direction live from the stored language', async () => {
    await AsyncStorage.setItem(
      LEDGER_STORAGE_KEY,
      JSON.stringify({
        ...emptyLedgerState,
        settings: { ...emptyLedgerState.settings, language: 'fa' },
      })
    );
    const router = await renderGateRouter('/');

    await waitFor(() => expect(screen.getByTestId('route-home')).toBeOnTheScreen());
    expect(router.getPathname()).toBe('/home');
    expect(
      StyleSheet.flatten(screen.getByTestId('direction-root').props.style)
    ).toMatchObject({ direction: 'rtl' });
  });

  it('keeps root-loading until the ledger load resolves and then shows onboarding', async () => {
    const deferred = createDeferred<string | null>();
    let ledgerReads = 0;
    jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async (key: string) => {
      if (key === LEDGER_STORAGE_KEY) {
        ledgerReads += 1;
        // First read is the appearance boot; second is LedgerProvider.
        if (ledgerReads === 1) return null;
        return deferred.promise;
      }
      return null;
    });

    await renderGateRouter('/');

    await waitFor(() => expect(screen.getByTestId('root-loading')).toBeOnTheScreen());
    expect(screen.queryByTestId('route-home')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();

    await act(async () => {
      deferred.resolve(null);
    });

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
  });

  it('waits for the draft before showing onboarding so routes never flash', async () => {
    const deferred = createDeferred<string | null>();
    jest.spyOn(AsyncStorage, 'getItem').mockImplementation(async (key: string) => {
      if (key === ONBOARDING_DRAFT_STORAGE_KEY) return deferred.promise;
      return null;
    });

    await renderGateRouter('/');

    await waitFor(() => expect(screen.getByTestId('root-loading')).toBeOnTheScreen());
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();

    await act(async () => {
      deferred.resolve(null);
    });

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
  });

  it('routes a completed ledger at / to home', async () => {
    await seedCompletedLedger();
    const router = await renderGateRouter('/');

    await waitFor(() => expect(screen.getByTestId('route-home')).toBeOnTheScreen());
    expect(router.getPathname()).toBe('/home');
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();
  });

  it('redirects a completed ledger deep link to onboarding back into the app', async () => {
    await seedCompletedLedger();
    const router = await renderGateRouter('/preferences');

    await waitFor(() => expect(screen.getByTestId('route-home')).toBeOnTheScreen());
    expect(router.getPathname()).toBe('/home');
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();
  });

  it('redirects incomplete ledger deep links to app routes into onboarding', async () => {
    const router = await renderGateRouter('/home');

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
    expect(router.getPathname()).toBe('/preferences');
    expect(screen.queryByTestId('route-home')).toBeNull();
  });

  it('redirects an incomplete ledger deep link to another app route into onboarding', async () => {
    const router = await renderGateRouter('/accounts');

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
    expect(router.getPathname()).toBe('/preferences');
    expect(screen.queryByTestId('route-accounts')).toBeNull();
  });

  it('resumes a stored account-step draft on onboarding account', async () => {
    await seedDraft(ACCOUNT_DRAFT);
    const router = await renderGateRouter('/');

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-account')).toBeOnTheScreen()
    );
    expect(router.getPathname()).toBe('/account');
    expect(screen.getByTestId('route-onboarding-account-profile')).toHaveTextContent('Sara');
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
  });

  it('resumes a stored preferences-step draft on onboarding preferences', async () => {
    await seedDraft(PREFERENCES_DRAFT);
    const router = await renderGateRouter('/');

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
    expect(router.getPathname()).toBe('/preferences');
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();
  });

  it('shows a translated error for a corrupt ledger and retries into onboarding', async () => {
    await AsyncStorage.setItem(LEDGER_STORAGE_KEY, '{not valid json');
    const router = await renderGateRouter('/');

    await waitFor(() => expect(screen.getByTestId('root-error')).toBeOnTheScreen());
    expect(screen.getByText(text('finance.error.corrupt_data'))).toBeOnTheScreen();
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
    expect(screen.queryByTestId('route-home')).toBeNull();

    // Repair storage so the retry succeeds with a missing ledger.
    await AsyncStorage.removeItem(LEDGER_STORAGE_KEY);
    await fireEvent.press(screen.getByRole('button', { name: text('common.retry') }));

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );
    expect(router.getPathname()).toBe('/preferences');
    expect(screen.queryByTestId('root-error')).toBeNull();
  });

  it('retries a failed ledger load into the completed app when the ledger is valid', async () => {
    await AsyncStorage.setItem(LEDGER_STORAGE_KEY, '{not valid json');
    await renderGateRouter('/');

    await waitFor(() => expect(screen.getByTestId('root-error')).toBeOnTheScreen());

    await seedCompletedLedger();
    await fireEvent.press(screen.getByRole('button', { name: text('common.retry') }));

    await waitFor(() => expect(screen.getByTestId('route-home')).toBeOnTheScreen());
    expect(screen.queryByTestId('root-error')).toBeNull();
  });

  it('moves from onboarding to the app after completeOnboarding commits the ledger', async () => {
    const router = await renderGateRouter('/');

    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-preferences')).toBeOnTheScreen()
    );

    await testRouter.push('/account');
    await waitFor(() =>
      expect(screen.getByTestId('route-onboarding-account')).toBeOnTheScreen()
    );

    await fireEvent.press(screen.getByTestId('complete-onboarding'));

    await waitFor(() => expect(screen.getByTestId('route-home')).toBeOnTheScreen());
    expect(router.getPathname()).toBe('/home');
    expect(screen.queryByTestId('route-onboarding-account')).toBeNull();
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();

    // A completed ledger never routes back to onboarding. Use the imperative
    // router rather than `testRouter.push`, which asserts the pushed pathname.
    await act(async () => {
      expoRouter.push('/preferences');
    });
    await waitFor(() => expect(screen.getByTestId('route-home')).toBeOnTheScreen());
    expect(router.getPathname()).toBe('/home');
    expect(screen.queryByTestId('route-onboarding-preferences')).toBeNull();
  });
});
