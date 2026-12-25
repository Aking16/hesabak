/**
 * Home dashboard component tests (spec 08, AC-1..AC-10).
 *
 * Fixtures are anchored at 2026-02-20 (`RICH_DASHBOARD_TODAY`, Gregorian
 * February 2026 / Jalali Esfand 1404). Fake `Date` pins `todayDateString()`,
 * while timer APIs stay real so React Native Testing Library can flush async
 * repository loads.
 */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';

import { BottomTabInset } from '@/constants/theme';

import { formatSignedAmount } from '@/components/ledger/transaction-display';
import { ToastProvider } from '@/components/ui/toast';
import {
  getDashboardBottomScrollPadding,
  getDashboardFabBottomOffset,
} from '@/features/dashboard/helpers/dashboard-layout';
import { DashboardScreen } from '@/features/dashboard/screens/dashboard-screen';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import type { FinanceRepository } from '@/lib/finance/api/finance-repository';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { LedgerProvider } from '@/lib/finance/ledger-context';
import { createMockFinanceRepository } from '@/lib/finance/mock/finance-repository.mock';
import {
  emptyLedgerData,
  negativeBalanceLedgerData,
  nonMonthlyBudgetLedgerData,
  richDashboardFaData,
  richDashboardLedgerData,
  RICH_DASHBOARD_NOW,
  RICH_DASHBOARD_TODAY,
} from '@/lib/finance/mock/fixtures';
import type {
  Calendar,
  DateString,
  LedgerData,
  RecurringRule,
} from '@/lib/finance/types';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  isolateLtrRun,
  translate,
  type Locale,
  type TranslationKey,
  type TranslationParams,
} from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';
import type {
  AppearanceSettings,
  CurrencyDisplay,
} from '@/lib/settings/types';

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));

jest.mock('expo-router', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');
  const focusCallbacks = new Set<() => void | (() => void)>();

  function useFocusEffect(callback: () => void | (() => void)) {
    React.useEffect(() => {
      focusCallbacks.add(callback);
      const cleanupCallback = callback();
      return () => {
        focusCallbacks.delete(callback);
        if (typeof cleanupCallback === 'function') cleanupCallback();
      };
    }, [callback]);
  }

  return {
    router: {
      push: jest.fn(),
      back: jest.fn(),
      replace: jest.fn(),
    },
    useFocusEffect,
    /** Test-only: re-runs the active focus callbacks like a focus regain. */
    __triggerFocus: () => {
      focusCallbacks.forEach((callback) => callback());
    },
    Stack: {
      Screen: (props: {
        options?: { headerRight?: () => React.ReactNode };
      }) =>
        props.options?.headerRight
          ? React.createElement(
              RN.View,
              { testID: 'mock-header-right' },
              props.options.headerRight()
            )
          : null,
    },
  };
});

jest.mock('expo-symbols', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    SymbolView: (props: {
      name: { ios: string; android?: string };
      testID?: string;
    }) =>
      React.createElement(RN.View, {
        testID: props.testID ?? `symbol-${props.name.ios}`,
      }),
  };
});

jest.mock('@expo/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  type MockPickerItemProps = {
    label: string;
    value: string | number;
    __onValueChange?: (value: string | number) => void;
    __pickerTestID?: string;
  };

  function Host(props: { children?: import('react').ReactNode }) {
    return React.createElement(
      RN.View,
      { testID: 'expo-ui-host' },
      props.children
    );
  }

  function PickerItem(props: MockPickerItemProps) {
    const { label, value, __onValueChange, __pickerTestID } = props;
    return React.createElement(
      RN.Pressable,
      {
        testID: `${__pickerTestID ?? 'picker'}-item-${value}`,
        accessibilityRole: 'button',
        accessibilityLabel: label,
        onPress: () => __onValueChange?.(value),
      },
      React.createElement(RN.Text, null, label)
    );
  }

  function Picker(props: {
    children?: import('react').ReactNode;
    selectedValue?: string | number;
    onValueChange?: (value: string | number) => void;
    testID?: string;
    accessibilityLabel?: string;
  }) {
    return React.createElement(
      RN.View,
      {
        testID: props.testID,
        accessibilityLabel: props.accessibilityLabel,
        accessibilityValue: { text: String(props.selectedValue) },
      },
      React.Children.map(props.children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as never, {
              __onValueChange: props.onValueChange,
              __pickerTestID: props.testID,
            })
          : child
      )
    );
  }

  return {
    Host,
    Picker: Object.assign(Picker, { Item: PickerItem }),
    BottomSheet: (props: {
      isPresented?: boolean;
      testID?: string;
      children?: import('react').ReactNode;
    }) =>
      props.isPresented
        ? React.createElement(
            RN.View,
            { testID: props.testID ?? 'mock-bottom-sheet' },
            props.children
          )
        : null,
    RNHostView: (props: { children?: import('react').ReactNode }) =>
      React.createElement(RN.View, null, props.children),
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const TODAY = RICH_DASHBOARD_TODAY;
const NOW = RICH_DASHBOARD_NOW;
const ORIGINAL_PLATFORM_OS = Platform.OS;

const pushMock = router.push as unknown as jest.Mock;
const hapticsMock = Haptics.notificationAsync as unknown as jest.Mock;

function setPlatformOS(os: string) {
  (Platform as unknown as { OS: string }).OS = os;
}

function enText(
  key: TranslationKey,
  params?: TranslationParams
): string {
  return translate(en, 'en', key, params);
}

function faText(
  key: TranslationKey,
  params?: TranslationParams
): string {
  return translate(fa, 'fa', key, params);
}

function signed(
  amount: number,
  kind: 'income' | 'expense' | 'transfer' | 'neutral',
  locale: Locale = 'en',
  display: CurrencyDisplay = 'toman'
): string {
  return formatSignedAmount(amount, kind, locale, display);
}

function mediumDate(
  date: DateString,
  locale: Locale = 'en',
  calendar: Calendar = 'gregorian'
): string {
  return formatDate(date, locale, calendar, { dateStyle: 'medium' });
}

function createRepository(
  data: LedgerData = richDashboardLedgerData
) {
  return createMockFinanceRepository({
    initial: data,
    now: () => NOW,
    today: () => TODAY,
  });
}

async function renderDashboard(
  data: LedgerData = richDashboardLedgerData,
  options: {
    repository?: ReturnType<typeof createMockFinanceRepository>;
    providerData?: LedgerData;
    settings?: AppearanceSettings;
  } = {}
) {
  const repository = options.repository ?? createRepository(data);
  const wrapper = createLedgerWrapper({
    data: options.providerData ?? data,
    repository,
    settings: options.settings,
  });
  await wrapper.renderScreen(<DashboardScreen />);
  return { ...wrapper, repository };
}

async function renderFromRepository(
  repository: FinanceRepository,
  settings: AppearanceSettings = defaultAppearance
) {
  const { Wrapper: AppearanceWrapper } = createAppearanceWrapper({ settings });
  return await render(
    <AppearanceWrapper>
      <LedgerProvider repository={repository}>
        <ToastProvider>
          <DashboardScreen />
        </ToastProvider>
      </LedgerProvider>
    </AppearanceWrapper>
  );
}

function triggerFocus() {
  const routerModule = jest.requireMock<{ __triggerFocus: () => void }>(
    'expo-router'
  );
  routerModule.__triggerFocus();
}

async function pullToRefresh() {
  const scroll = screen.getByTestId('dashboard-scroll');
  const refreshControl = scroll.props.refreshControl as {
    props: { onRefresh: () => void };
  };
  await act(async () => {
    refreshControl.props.onRefresh();
  });
}

type TestNode =
  | string
  | number
  | null
  | undefined
  | { props?: { testID?: string }; children?: unknown };

function collectTestIds(node: unknown): string[] {
  if (Array.isArray(node)) {
    return node.flatMap((child) => collectTestIds(child));
  }
  if (!node || typeof node !== 'object') return [];
  const element = node as { props?: { testID?: string }; children?: unknown };
  const ids: string[] = [];
  if (typeof element.props?.testID === 'string') {
    ids.push(element.props.testID);
  }
  return ids.concat(collectTestIds(element.children));
}

function orderedTestIds(prefix: string): string[] {
  const tree = screen.toJSON() as TestNode;
  return collectTestIds(tree).filter((id) => id.startsWith(prefix));
}

function richRule(id: string): RecurringRule {
  const rule = richDashboardLedgerData.recurringRules.find(
    (item) => item.id === id
  );
  if (!rule) throw new Error(`Missing fixture rule ${id}`);
  return rule;
}

function dueLabel(options: {
  title: string;
  kindKey:
    | 'home.due.kind.bill'
    | 'home.due.kind.subscription'
    | 'home.due.kind.debt';
  directionKey:
    | 'home.due.direction.payable'
    | 'home.due.direction.receivable';
  dueDate: DateString;
  dayLabel: string;
  accountName: string;
  amount: number;
  amountKind: 'income' | 'expense';
  locale?: Locale;
  calendar?: Calendar;
  display?: CurrencyDisplay;
  text?: (key: TranslationKey, params?: TranslationParams) => string;
}): { metaLine: string; dateLine: string; label: string } {
  const locale = options.locale ?? 'en';
  const calendar = options.calendar ?? 'gregorian';
  const display = options.display ?? 'toman';
  const t = options.text ?? enText;
  const separator = locale === 'fa' ? '، ' : ' · ';
  const listSeparator = locale === 'fa' ? '، ' : ', ';
  const metaLine = `${t(options.kindKey)}${separator}${t(options.directionKey)}`;
  const dateLine = `${mediumDate(options.dueDate, locale, calendar)}${separator}${options.dayLabel}`;
  const label = [
    options.title,
    metaLine,
    dateLine,
    options.accountName,
    signed(options.amount, options.amountKind, locale, display),
  ].join(listSeparator);
  return { metaLine, dateLine, label };
}

const REAL_TIMER_APIS = [
  'hrtime',
  'nextTick',
  'performance',
  'queueMicrotask',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'requestIdleCallback',
  'cancelIdleCallback',
  'setImmediate',
  'clearImmediate',
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
] as const;

beforeEach(() => {
  // Pin only the local Date: 2026-02-20 at local noon.
  jest.useFakeTimers({
    now: new Date(2026, 1, 20, 12, 0, 0),
    doNotFake: [...REAL_TIMER_APIS],
  });
  setPlatformOS('ios');
});

afterEach(async () => {
  await cleanup();
  jest.useRealTimers();
  jest.clearAllMocks();
  setPlatformOS(ORIGINAL_PLATFORM_OS);
});

describe('AC-1 band order and composition', () => {
  it('renders hero, period, plan & due, and recent bands in exact D22 order', async () => {
    await renderDashboard();

    const ids = collectTestIds(screen.toJSON() as TestNode);
    const bandIds = [
      'dashboard-hero',
      'dashboard-period',
      'dashboard-plan-due',
      'dashboard-recent',
    ];
    const positions = bandIds.map((id) => ids.indexOf(id));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));

    // Inside band 3: budgets → due → debts.
    const planIds = [
      'dashboard-budgets',
      'dashboard-due',
      'dashboard-debts',
    ].map((id) => ids.indexOf(id));
    expect(planIds.every((position) => position > positions[2])).toBe(true);
    expect(planIds).toEqual([...planIds].sort((a, b) => a - b));

    expect(screen.getByText(enText('accounts.totalBalance'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.planDue.title'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.budgets.title'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.due.title'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.debts.title'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.recent.title'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.recent.expenses'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.recent.incomes'))).toBeOnTheScreen();
  });
});

describe('AC-2 hero total, active accounts, and negative state', () => {
  it('shows the sum of active accounts only with per-account rows', async () => {
    await renderDashboard();

    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17775000, 'en', 'toman'));

    expect(orderedTestIds('dashboard-account-row-')).toEqual([
      'dashboard-account-row-acct_rich_bank',
      'dashboard-account-row-acct_rich_cash',
      'dashboard-account-row-acct_rich_card',
    ]);
    expect(
      screen.queryByTestId('dashboard-account-row-acct_rich_old')
    ).toBeNull();
    expect(screen.queryByText('Old wallet')).toBeNull();

    expect(
      screen.getByTestId('dashboard-account-balance-acct_rich_bank').props
        .accessibilityLabel
    ).toBe(formatCurrency(21400000, 'en', 'toman'));
    expect(
      screen.getByTestId('dashboard-account-balance-acct_rich_cash').props
        .accessibilityLabel
    ).toBe(formatCurrency(3175000, 'en', 'toman'));

    const cardBalance = screen.getByTestId(
      'dashboard-account-balance-acct_rich_card'
    );
    expect(cardBalance.props.accessibilityLabel).toBe(
      `${enText('accounts.negativeBalance')} −${formatCurrency(6800000, 'en', 'toman')}`
    );
    expect(
      screen.getByTestId('dashboard-account-balance-acct_rich_card-warning-icon')
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(
        'dashboard-account-balance-acct_rich_card-negative-marker'
      )
    ).toHaveTextContent(enText('accounts.negativeBalance'));
    expect(cardBalance).toHaveTextContent('−6,800,000', { exact: false });

    expect(
      screen.getByTestId('dashboard-account-row-acct_rich_bank').props
        .accessibilityLabel
    ).toBe(
      [
        'Bank',
        enText('accounts.type.bank'),
        formatCurrency(21400000, 'en', 'toman'),
      ].join(', ')
    );
  });

  it('opens the account detail route when an account row is pressed', async () => {
    await renderDashboard();

    await fireEvent.press(
      screen.getByTestId('dashboard-account-row-acct_rich_bank')
    );

    expect(pushMock).toHaveBeenCalledWith({
      pathname: '/accounts/[id]',
      params: { id: 'acct_rich_bank' },
    });
  });

  it('marks a negative total balance with sign, warning icon, and text marker', async () => {
    await renderDashboard(negativeBalanceLedgerData);

    const total = screen.getByTestId('dashboard-total-balance');
    expect(total.props.accessibilityLabel).toBe(
      `${enText('accounts.negativeBalance')} −${formatCurrency(425000, 'en', 'toman')}`
    );
    expect(
      screen.getByTestId('dashboard-total-balance-warning-icon')
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('dashboard-total-balance-negative-marker')
    ).toHaveTextContent(enText('accounts.negativeBalance'));
    expect(total).toHaveTextContent('−425,000', { exact: false });
  });

  it('shows the empty-account hero state when no active accounts remain', async () => {
    await renderDashboard({ ...emptyLedgerData, accounts: [] });

    expect(screen.getByTestId('dashboard-hero-empty-accounts')).toBeOnTheScreen();
    expect(screen.getByText(enText('home.hero.noAccounts'))).toBeOnTheScreen();
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(0, 'en', 'toman'));

    await fireEvent.press(screen.getByTestId('dashboard-add-account'));
    expect(pushMock).toHaveBeenCalledWith('/accounts');
  });
});

describe('AC-3 period switcher and totals', () => {
  it('defaults to Month and updates income, expense, and net for Day/Week/Month', async () => {
    await renderDashboard();

    expect(
      screen.getByTestId('dashboard-period-month').props.accessibilityState
        .selected
    ).toBe(true);
    expect(
      screen.getByTestId('dashboard-period-day').props.accessibilityState
        .selected
    ).toBe(false);

    // Default Month (February 2026): salary + receivable interest; expenses + payable interest.
    expect(
      within(screen.getByTestId('dashboard-period-income')).getByText(
        `+${formatNumber(18025000, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-expense')).getByText(
        `−${formatNumber(9900000, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        `+${formatNumber(8125000, 'en')}`
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('dashboard-period-day'));
    expect(
      screen.getByTestId('dashboard-period-day').props.accessibilityState
        .selected
    ).toBe(true);
    expect(
      screen.getByTestId('dashboard-period-month').props.accessibilityState
        .selected
    ).toBe(false);
    expect(
      within(screen.getByTestId('dashboard-period-income')).getByText(
        `+${formatNumber(18000000, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-expense')).getByText(
        `−${formatNumber(0, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        `+${formatNumber(18000000, 'en')}`
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('dashboard-period-week'));
    expect(
      within(screen.getByTestId('dashboard-period-income')).getByText(
        `+${formatNumber(18000000, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-expense')).getByText(
        `−${formatNumber(2500000, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        `+${formatNumber(15500000, 'en')}`
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('dashboard-period-month'));
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        `+${formatNumber(8125000, 'en')}`
      )
    ).toBeOnTheScreen();
  });
});

describe('AC-4 budget progress', () => {
  it('shows overall and top two category budgets with statuses, progress, and links', async () => {
    await renderDashboard();

    expect(orderedTestIds('dashboard-budget-budget_rich_')).toEqual([
      'dashboard-budget-budget_rich_overall',
      'dashboard-budget-budget_rich_food',
      'dashboard-budget-budget_rich_bills',
    ]);
    expect(
      screen.queryByTestId('dashboard-budget-budget_rich_shopping')
    ).toBeNull();
    expect(
      screen.queryByTestId('dashboard-budget-budget_rich_archived')
    ).toBeNull();

    const overall = screen.getByTestId(
      'dashboard-budget-budget_rich_overall'
    );
    expect(within(overall).getByText(enText('home.budgets.overallLabel'))).toBeOnTheScreen();
    expect(
      within(overall).getByText(
        enText('home.budgets.spentOfLimit', {
          spent: formatCurrency(9900000, 'en', 'toman'),
          limit: formatCurrency(12000000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(
      within(overall).getByText(enText('home.budgets.status.ok'))
    ).toBeOnTheScreen();
    expect(
      within(overall).getByText(
        enText('home.budgets.remaining', {
          amount: formatCurrency(2100000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    const overallProgress = within(overall).getByRole('progressbar');
    expect(overallProgress.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 83,
    });
    expect(overallProgress.props.accessibilityLabel).toBe(
      enText('home.budgets.progressA11y', {
        name: enText('home.budgets.overallLabel'),
        spent: formatCurrency(9900000, 'en', 'toman'),
        limit: formatCurrency(12000000, 'en', 'toman'),
        status: enText('home.budgets.status.ok'),
      })
    );
    expect(overall.props.accessibilityLabel).toBe(
      [
        enText('home.budgets.overallLabel'),
        enText('home.budgets.spentOfLimit', {
          spent: formatCurrency(9900000, 'en', 'toman'),
          limit: formatCurrency(12000000, 'en', 'toman'),
        }),
        enText('home.budgets.remaining', {
          amount: formatCurrency(2100000, 'en', 'toman'),
        }),
        enText('home.budgets.status.ok'),
      ].join(', ')
    );

    const food = screen.getByTestId('dashboard-budget-budget_rich_food');
    expect(
      within(food).getByText(enText('categories.expense.food'))
    ).toBeOnTheScreen();
    expect(
      within(food).getByText(
        enText('home.budgets.spentOfLimit', {
          spent: formatCurrency(2400000, 'en', 'toman'),
          limit: formatCurrency(2000000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(
      within(food).getByText(enText('home.budgets.status.overBudget'))
    ).toBeOnTheScreen();
    expect(
      within(food).getByText(
        enText('home.budgets.overspent', {
          amount: formatCurrency(400000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(within(food).getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 100,
    });

    const bills = screen.getByTestId('dashboard-budget-budget_rich_bills');
    expect(
      within(bills).getByText(enText('categories.expense.bills'))
    ).toBeOnTheScreen();
    expect(
      within(bills).getByText(
        enText('home.budgets.spentOfLimit', {
          spent: formatCurrency(1000000, 'en', 'toman'),
          limit: formatCurrency(1000000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(
      within(bills).getByText(enText('home.budgets.status.atLimit'))
    ).toBeOnTheScreen();
    expect(
      within(bills).getByText(
        enText('home.budgets.remaining', {
          amount: formatCurrency(0, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(within(bills).getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 100,
    });

    await fireEvent.press(food);
    expect(pushMock).toHaveBeenCalledWith('/budgets');
  });

  it('shows Set a budget when the selected period type has no budget and uses period-specific budgets', async () => {
    await renderDashboard();
    await fireEvent.press(screen.getByTestId('dashboard-period-day'));

    expect(screen.getByTestId('dashboard-budgets')).toBeOnTheScreen();
    const setBudget = screen.getByTestId('dashboard-set-budget');
    expect(setBudget).toBeOnTheScreen();
    expect(setBudget.props.className).toContain('min-h-11');
    expect(setBudget.props.className).toContain('bg-primary-soft');
    expect(within(setBudget).getByTestId('symbol-plus')).toBeOnTheScreen();
    expect(
      screen.queryByTestId('dashboard-budget-budget_rich_overall')
    ).toBeNull();
    expect(
      within(screen.getByTestId('dashboard-budgets')).queryByRole('progressbar')
    ).toBeNull();

    await fireEvent.press(setBudget);
    expect(pushMock).toHaveBeenCalledWith('/budgets');

    await cleanup();

    await renderDashboard(nonMonthlyBudgetLedgerData);

    // Month has no monthly budget in this fixture.
    expect(screen.getByTestId('dashboard-set-budget')).toBeOnTheScreen();
    expect(
      screen.queryByTestId('dashboard-budget-budget_rich_daily')
    ).toBeNull();

    await fireEvent.press(screen.getByTestId('dashboard-period-day'));
    const daily = screen.getByTestId('dashboard-budget-budget_rich_daily');
    expect(
      within(daily).getByText(enText('home.budgets.overallLabel'))
    ).toBeOnTheScreen();
    expect(
      within(daily).getByText(
        enText('home.budgets.spentOfLimit', {
          spent: formatCurrency(0, 'en', 'toman'),
          limit: formatCurrency(500000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(
      within(daily).getByText(enText('home.budgets.status.ok'))
    ).toBeOnTheScreen();
    expect(
      within(daily).getByText(
        enText('home.budgets.remaining', {
          amount: formatCurrency(500000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(within(daily).getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 0,
    });

    await fireEvent.press(screen.getByTestId('dashboard-period-week'));
    const weeklyFood = screen.getByTestId(
      'dashboard-budget-budget_rich_weekly_food'
    );
    expect(
      within(weeklyFood).getByText(enText('categories.expense.food'))
    ).toBeOnTheScreen();
    expect(
      within(weeklyFood).getByText(enText('home.budgets.status.overBudget'))
    ).toBeOnTheScreen();
    expect(within(weeklyFood).getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 100,
    });
    expect(
      screen.queryByTestId('dashboard-budget-budget_rich_daily')
    ).toBeNull();
  });
});

describe('AC-5 due in the next 7 days and settlement refresh', () => {
  it('lists one row per active rule due within 7 days (including overdue) ordered by due date', async () => {
    await renderDashboard();

    expect(orderedTestIds('dashboard-due-row-')).toEqual([
      'dashboard-due-row-rule_rich_loan',
      'dashboard-due-row-rule_rich_receivable',
      'dashboard-due-row-rule_rich_bill',
      'dashboard-due-row-rule_rich_sub',
    ]);
    expect(
      screen.queryByTestId('dashboard-due-row-rule_rich_future')
    ).toBeNull();
    expect(
      screen.queryByTestId('dashboard-due-row-rule_rich_paused')
    ).toBeNull();
    expect(
      screen.queryByTestId('dashboard-due-row-rule_rich_archived')
    ).toBeNull();
    expect(
      screen.queryByTestId('dashboard-due-row-rule_rich_completed')
    ).toBeNull();

    const loan = screen.getByTestId('dashboard-due-info-rule_rich_loan');
    const receivable = screen.getByTestId(
      'dashboard-due-info-rule_rich_receivable'
    );
    const bill = screen.getByTestId('dashboard-due-info-rule_rich_bill');
    const subscription = screen.getByTestId(
      'dashboard-due-info-rule_rich_sub'
    );

    const loanDisplay = dueLabel({
      title: richRule('rule_rich_loan').title,
      kindKey: 'home.due.kind.debt',
      directionKey: 'home.due.direction.payable',
      dueDate: '2026-02-19',
      dayLabel: enText('home.due.overdue', { days: formatNumber(1, 'en') }),
      accountName: 'Bank',
      amount: 1500000,
      amountKind: 'expense',
    });
    expect(loan.props.accessibilityLabel).toBe(loanDisplay.label);
    expect(loanDisplay.metaLine).toBe(
      `${enText('home.due.kind.debt')} · ${enText('home.due.direction.payable')}`
    );
    expect(loanDisplay.dateLine).toContain(
      enText('home.due.overdue', { days: formatNumber(1, 'en') })
    );
    expect(
      screen.getByTestId('dashboard-due-date-rule_rich_loan')
    ).toHaveTextContent(loanDisplay.dateLine);
    expect(within(loan).getByText('Bank')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-due-row-rule_rich_loan')).getByText(
        '−1,500,000'
      )
    ).toBeOnTheScreen();

    const receivableDisplay = dueLabel({
      title: richRule('rule_rich_receivable').title,
      kindKey: 'home.due.kind.debt',
      directionKey: 'home.due.direction.receivable',
      dueDate: '2026-02-20',
      dayLabel: enText('home.due.today'),
      accountName: 'Cash',
      amount: 800000,
      amountKind: 'income',
    });
    expect(receivable.props.accessibilityLabel).toBe(receivableDisplay.label);
    expect(
      screen.getByTestId('dashboard-due-date-rule_rich_receivable')
    ).toHaveTextContent(
      `${mediumDate('2026-02-20')} · ${enText('home.due.today')}`
    );
    expect(
      within(
        screen.getByTestId('dashboard-due-row-rule_rich_receivable')
      ).getByText('+800,000')
    ).toBeOnTheScreen();

    const billDisplay = dueLabel({
      title: richRule('rule_rich_bill').title,
      kindKey: 'home.due.kind.bill',
      directionKey: 'home.due.direction.payable',
      dueDate: '2026-02-23',
      dayLabel: enText('home.due.inDays', { days: formatNumber(3, 'en') }),
      accountName: 'Bank',
      amount: 350000,
      amountKind: 'expense',
    });
    expect(bill.props.accessibilityLabel).toBe(billDisplay.label);
    expect(
      screen.getByTestId('dashboard-due-date-rule_rich_bill')
    ).toHaveTextContent(
      `${mediumDate('2026-02-23')} · ${enText('home.due.inDays', { days: formatNumber(3, 'en') })}`
    );
    expect(
      within(screen.getByTestId('dashboard-due-row-rule_rich_bill')).getByText(
        '−350,000'
      )
    ).toBeOnTheScreen();

    const subscriptionDisplay = dueLabel({
      title: richRule('rule_rich_sub').title,
      kindKey: 'home.due.kind.subscription',
      directionKey: 'home.due.direction.payable',
      dueDate: '2026-02-26',
      dayLabel: enText('home.due.inDays', { days: formatNumber(6, 'en') }),
      accountName: 'Card',
      amount: 120000,
      amountKind: 'expense',
    });
    expect(subscription.props.accessibilityLabel).toBe(
      subscriptionDisplay.label
    );
    expect(
      screen.getByTestId('dashboard-due-date-rule_rich_sub')
    ).toHaveTextContent(
      `${mediumDate('2026-02-26')} · ${enText('home.due.inDays', { days: formatNumber(6, 'en') })}`
    );
    expect(
      within(screen.getByTestId('dashboard-due-row-rule_rich_sub')).getByText(
        '−120,000'
      )
    ).toBeOnTheScreen();

    for (const id of [
      'rule_rich_loan',
      'rule_rich_receivable',
      'rule_rich_bill',
      'rule_rich_sub',
    ]) {
      const button = screen.getByTestId(`dashboard-due-mark-paid-${id}`);
      expect(button).toHaveTextContent(enText('home.due.markPaid'));
      expect(button.props.className).toContain('min-h-11');
    }
  });

  it('opens the shared settlement sheet prefilled for the selected rule', async () => {
    await renderDashboard();

    await fireEvent.press(
      screen.getByTestId('dashboard-due-mark-paid-rule_rich_loan')
    );

    expect(screen.getByTestId('settlement-sheet-occurrence')).toHaveTextContent(
      mediumDate('2026-02-19')
    );
    expect(screen.getByTestId('settlement-sheet-account')).toHaveTextContent(
      'Bank'
    );
    expect(screen.getByTestId('settlement-sheet-remaining')).toHaveTextContent(
      enText('settlement.remaining', {
        amount: formatCurrency(1500000, 'en', 'toman'),
      })
    );
    expect(
      screen.getByTestId('settlement-sheet-principal-input').props.value
    ).toBe('1500000');
    expect(
      screen.getByTestId('settlement-sheet-interest-input').props.value
    ).toBe('0');
    expect(screen.getByTestId('settlement-sheet-category')).toHaveTextContent(
      enText('categories.expense.bills')
    );
    expect(screen.getByTestId('settlement-sheet-confirm')).toHaveTextContent(
      enText('settlement.confirm')
    );

    await fireEvent.press(screen.getByTestId('settlement-sheet-cancel'));
    expect(screen.queryByTestId('settlement-sheet-confirm')).toBeNull();
    expect(hapticsMock).not.toHaveBeenCalled();
  });

  it('settling a due bill refreshes dues, balances, totals, budgets, and last 5', async () => {
    const { repository } = await renderDashboard();

    await fireEvent.press(
      screen.getByTestId('dashboard-due-mark-paid-rule_rich_bill')
    );
    expect(screen.getByTestId('settlement-sheet-confirm')).toBeOnTheScreen();
    expect(screen.getByTestId('settlement-sheet-amount-input').props.value).toBe(
      '350000'
    );

    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));

    await waitFor(() => {
      expect(screen.queryByTestId('settlement-sheet-confirm')).toBeNull();
    });
    await waitFor(() => {
      expect(
        screen.queryByTestId('dashboard-due-row-rule_rich_bill')
      ).toBeNull();
    });

    // Dues: settled bill advanced past the 7-day window.
    expect(orderedTestIds('dashboard-due-row-')).toEqual([
      'dashboard-due-row-rule_rich_loan',
      'dashboard-due-row-rule_rich_receivable',
      'dashboard-due-row-rule_rich_sub',
    ]);

    // Balances: total and the paying bank account dropped by the bill amount.
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17425000, 'en', 'toman'));
    expect(
      screen.getByTestId('dashboard-account-balance-acct_rich_bank').props
        .accessibilityLabel
    ).toBe(formatCurrency(21050000, 'en', 'toman'));

    // Month totals: expense +350,000, net accordingly.
    expect(
      within(screen.getByTestId('dashboard-period-expense')).getByText(
        `−${formatNumber(10250000, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        `+${formatNumber(7775000, 'en')}`
      )
    ).toBeOnTheScreen();

    // Budgets: bills crosses into over-budget; overall still on track.
    const bills = screen.getByTestId('dashboard-budget-budget_rich_bills');
    expect(
      within(bills).getByText(enText('home.budgets.status.overBudget'))
    ).toBeOnTheScreen();
    expect(
      within(bills).getByText(
        enText('home.budgets.overspent', {
          amount: formatCurrency(350000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    const overall = screen.getByTestId(
      'dashboard-budget-budget_rich_overall'
    );
    expect(
      within(overall).getByText(
        enText('home.budgets.remaining', {
          amount: formatCurrency(1750000, 'en', 'toman'),
        })
      )
    ).toBeOnTheScreen();
    expect(
      within(overall).getByRole('progressbar').props.accessibilityValue
    ).toEqual({ min: 0, max: 100, now: 85 });

    // Last 5: the new settlement expense is newest and transfer-in drops off.
    expect(orderedTestIds('transaction-row-')).toEqual([
      'transaction-row-txn_mock_1',
      'transaction-row-txn_rich_adjustment',
      'transaction-row-txn_rich_salary',
      'transaction-row-txn_rich_loan_payment',
      'transaction-row-txn_rich_transfer_out',
    ]);
    const settledRow = screen.getByTestId('transaction-row-txn_mock_1');
    expect(settledRow.props.accessibilityLabel).toBe(
      [
        enText('categories.expense.bills'),
        'Bank',
        enText('transactions.source.recurring'),
        signed(350000, 'expense'),
      ].join(', ')
    );

    // Debt summary is unaffected by paying a bill.
    expect(screen.getByTestId('dashboard-debt-payable')).toHaveTextContent(
      formatCurrency(1500000, 'en', 'toman'),
      { exact: false }
    );
    expect(screen.getByTestId('dashboard-debt-receivable')).toHaveTextContent(
      formatCurrency(800000, 'en', 'toman'),
      { exact: false }
    );

    // Repository state advanced the occurrence to March 23.
    const stored = repository.getStored();
    const billRule = stored?.recurringRules.find(
      (rule) => rule.id === 'rule_rich_bill'
    );
    expect(billRule?.currentDueDate).toBe('2026-03-23');
    expect(hapticsMock).toHaveBeenCalledTimes(1);
  });
});

describe('AC-6 debts summary', () => {
  it('shows payable and receivable remaining amounts and links to recurring debts', async () => {
    await renderDashboard();

    const payable = screen.getByTestId('dashboard-debt-payable');
    const receivable = screen.getByTestId('dashboard-debt-receivable');
    expect(payable).toHaveTextContent(enText('home.due.direction.payable'), {
      exact: false,
    });
    expect(payable).toHaveTextContent(formatCurrency(1500000, 'en', 'toman'), {
      exact: false,
    });
    expect(payable.props.accessibilityLabel).toBe(
      `${enText('home.due.direction.payable')}, ${formatCurrency(1500000, 'en', 'toman')}`
    );
    expect(receivable).toHaveTextContent(
      enText('home.due.direction.receivable'),
      { exact: false }
    );
    expect(receivable).toHaveTextContent(formatCurrency(800000, 'en', 'toman'), {
      exact: false,
    });
    expect(receivable.props.accessibilityLabel).toBe(
      `${enText('home.due.direction.receivable')}, ${formatCurrency(800000, 'en', 'toman')}`
    );

    await fireEvent.press(payable);
    expect(pushMock).toHaveBeenCalledWith({
      pathname: '/recurring',
      params: { kind: 'debt' },
    });

    await fireEvent.press(receivable);
    expect(pushMock).toHaveBeenCalledTimes(2);
    expect(pushMock).toHaveBeenLastCalledWith({
      pathname: '/recurring',
      params: { kind: 'debt' },
    });
  });

  it('shows the muted No debts state when nothing is outstanding', async () => {
    await renderDashboard(emptyLedgerData);

    expect(screen.getByTestId('dashboard-debts-empty')).toHaveTextContent(
      enText('home.debts.noDebts')
    );
    expect(screen.queryByTestId('dashboard-debt-payable')).toBeNull();
    expect(screen.queryByTestId('dashboard-debt-receivable')).toBeNull();
    expect(screen.queryByTestId('dashboard-debt-rows')).toBeNull();
  });
});

describe('AC-7 last 5 transactions', () => {
  it('renders the last 5 raw transactions across all types in date/createdAt order', async () => {
    await renderDashboard();

    expect(orderedTestIds('transaction-row-')).toEqual([
      'transaction-row-txn_rich_adjustment',
      'transaction-row-txn_rich_salary',
      'transaction-row-txn_rich_loan_payment',
      'transaction-row-txn_rich_transfer_out',
      'transaction-row-txn_rich_transfer_in',
    ]);
    for (const excluded of [
      'txn_rich_groceries',
      'txn_rich_shopping',
      'txn_rich_rent',
      'txn_rich_internet',
      'txn_rich_receivable_payment',
    ]) {
      expect(screen.queryByTestId(`transaction-row-${excluded}`)).toBeNull();
    }

    const adjustment = screen.getByTestId(
      'transaction-row-txn_rich_adjustment'
    );
    expect(adjustment.props.accessibilityLabel).toBe(
      [
        enText('accounts.history.adjustment'),
        'Cash · Wallet correction',
        signed(50000, 'expense'),
      ].join(', ')
    );
    expect(within(adjustment).getByText('−50,000')).toBeOnTheScreen();

    const salary = screen.getByTestId('transaction-row-txn_rich_salary');
    expect(salary.props.accessibilityLabel).toBe(
      [
        enText('categories.income.salary'),
        'Bank',
        enText('transactions.source.salary'),
        signed(18000000, 'income'),
      ].join(', ')
    );
    expect(within(salary).getByText('+18,000,000')).toBeOnTheScreen();

    const debtPayment = screen.getByTestId(
      'transaction-row-txn_rich_loan_payment'
    );
    const debtSplit = enText('transactions.row.debtSplit', {
      principal: formatNumber(500000, 'en'),
      interest: formatNumber(100000, 'en'),
    });
    expect(debtSplit).toBe('Principal 500,000 · Interest 100,000');
    expect(debtPayment.props.accessibilityLabel).toBe(
      [
        enText('categories.expense.bills'),
        `Bank · ${debtSplit}`,
        enText('transactions.source.recurring'),
        signed(600000, 'expense'),
      ].join(', ')
    );
    expect(within(debtPayment).getByText('−600,000')).toBeOnTheScreen();

    const transferOut = screen.getByTestId(
      'transaction-row-txn_rich_transfer_out'
    );
    const transferIn = screen.getByTestId(
      'transaction-row-txn_rich_transfer_in'
    );
    const transferBetween = enText('home.recent.transferBetween', {
      from: 'Bank',
      to: 'Cash',
    });
    expect(transferBetween).toBe('Bank to Cash');
    for (const transfer of [transferOut, transferIn]) {
      expect(transfer.props.accessibilityLabel).toBe(
        [
          enText('common.transfer'),
          transferBetween,
          signed(1500000, 'transfer'),
        ].join(', ')
      );
      expect(within(transfer).getByText('1,500,000')).toBeOnTheScreen();
      expect(within(transfer).getByText(transferBetween)).toBeOnTheScreen();
    }
  });

  it('opens transaction detail from a recent row and links to expense/income lists', async () => {
    await renderDashboard();

    await fireEvent.press(
      screen.getByTestId('transaction-row-txn_rich_adjustment')
    );
    expect(pushMock).toHaveBeenCalledWith({
      pathname: '/transactions/[id]',
      params: { id: 'txn_rich_adjustment' },
    });

    pushMock.mockClear();
    await fireEvent.press(
      screen.getByTestId('transaction-row-txn_rich_transfer_out')
    );
    expect(pushMock).toHaveBeenCalledWith({
      pathname: '/transactions/[id]',
      params: { id: 'txn_rich_transfer_out' },
    });

    const expensesLink = screen.getByTestId('dashboard-recent-expenses');
    expect(expensesLink.props.accessibilityRole).toBe('link');
    expect(expensesLink.props.className).toContain('min-h-11');
    expect(expensesLink.props.className).toContain('min-w-11');
    await fireEvent.press(expensesLink);
    expect(pushMock).toHaveBeenLastCalledWith('/expenses');

    const incomesLink = screen.getByTestId('dashboard-recent-incomes');
    expect(incomesLink.props.accessibilityRole).toBe('link');
    expect(incomesLink.props.className).toContain('min-h-11');
    expect(incomesLink.props.className).toContain('min-w-11');
    await fireEvent.press(incomesLink);
    expect(pushMock).toHaveBeenLastCalledWith('/incomes');

    expect(screen.queryByText(/see all/i)).toBeNull();
  });
});

describe('AC-8 quick add', () => {
  it('uses the iOS header + trigger and a three-row sheet navigating to the create form', async () => {
    await renderDashboard();

    expect(screen.getByTestId('mock-header-right')).toBeOnTheScreen();
    expect(screen.getByTestId('tab-add-header-button')).toBeOnTheScreen();
    expect(screen.queryByTestId('tab-add-fab')).toBeNull();

    await fireEvent.press(screen.getByTestId('tab-add-header-button'));
    expect(orderedTestIds('quick-add-')).toEqual([
      'quick-add-expense',
      'quick-add-income',
      'quick-add-transfer',
    ]);
    expect(screen.queryByTestId('quick-add-adjustment')).toBeNull();
    expect(
      within(screen.getByTestId('quick-add-expense')).getByText(
        enText('home.quickAdd.expense')
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('quick-add-income')).getByText(
        enText('home.quickAdd.income')
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('quick-add-transfer')).getByText(
        enText('home.quickAdd.transfer')
      )
    ).toBeOnTheScreen();
    expect(screen.getByTestId('quick-add-expense').props.className).toContain(
      'min-h-16'
    );

    await fireEvent.press(screen.getByTestId('quick-add-expense'));
    expect(pushMock).toHaveBeenLastCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'expense', from: 'quick-add' },
    });
    expect(screen.queryByTestId('quick-add-expense')).toBeNull();

    await fireEvent.press(screen.getByTestId('tab-add-header-button'));
    await fireEvent.press(screen.getByTestId('quick-add-income'));
    expect(pushMock).toHaveBeenLastCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'income', from: 'quick-add' },
    });

    await fireEvent.press(screen.getByTestId('tab-add-header-button'));
    await fireEvent.press(screen.getByTestId('quick-add-transfer'));
    expect(pushMock).toHaveBeenLastCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'transfer', from: 'quick-add' },
    });
    expect(pushMock).toHaveBeenCalledTimes(3);
  });

  it('uses the Android extended FAB trigger and opens the same three-row sheet', async () => {
    setPlatformOS('android');
    await renderDashboard();

    expect(screen.queryByTestId('mock-header-right')).toBeNull();
    expect(screen.queryByTestId('tab-add-header-button')).toBeNull();
    const fab = screen.getByTestId('tab-add-fab');
    expect(fab).toBeOnTheScreen();
    expect(within(fab).getByText(enText('home.quickAdd.title'))).toBeOnTheScreen();
    expect(fab.props.accessibilityLabel).toBe(enText('home.quickAdd.title'));
    expect(fab.props.className).toContain('min-h-14');

    await fireEvent.press(fab);
    expect(orderedTestIds('quick-add-')).toEqual([
      'quick-add-expense',
      'quick-add-income',
      'quick-add-transfer',
    ]);
    expect(screen.queryByTestId('quick-add-adjustment')).toBeNull();

    await fireEvent.press(screen.getByTestId('quick-add-income'));
    expect(pushMock).toHaveBeenCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'income', from: 'quick-add' },
    });
  });
});

describe('AC-9 loading, empty, and error states', () => {
  it('shows the loading skeleton until the repository resolves', async () => {
    const repository = createRepository();
    let release: (() => void) | null = null;
    jest.spyOn(repository, 'load').mockImplementation(
      () =>
        new Promise((resolve) => {
          release = () => resolve({ ok: true, data: richDashboardLedgerData });
        })
    );

    await renderFromRepository(repository);

    expect(screen.getByTestId('dashboard-loading')).toBeOnTheScreen();
    expect(
      screen.getByTestId('dashboard-loading').props.accessibilityLabel
    ).toBe(enText('common.loading'));
    expect(screen.queryByTestId('dashboard-hero')).toBeNull();

    await act(async () => {
      release?.();
    });

    await waitFor(() => {
      expect(screen.getByTestId('dashboard-hero')).toBeOnTheScreen();
    });
    expect(screen.queryByTestId('dashboard-loading')).toBeNull();
  });

  it('shows the translated empty states for no transactions, dues, and debts, and quick-add from the empty action', async () => {
    await renderDashboard(emptyLedgerData);

    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(0, 'en', 'toman'));
    expect(
      within(screen.getByTestId('dashboard-period-income')).getByText(
        `+${formatNumber(0, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-expense')).getByText(
        `−${formatNumber(0, 'en')}`
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        formatNumber(0, 'en')
      )
    ).toBeOnTheScreen();

    expect(screen.getByTestId('dashboard-set-budget')).toBeOnTheScreen();
    expect(screen.getByTestId('dashboard-due-empty')).toHaveTextContent(
      enText('home.due.empty')
    );
    expect(screen.queryByTestId('dashboard-due-rows')).toBeNull();
    expect(screen.getByTestId('dashboard-debts-empty')).toHaveTextContent(
      enText('home.debts.noDebts')
    );

    expect(screen.getByTestId('dashboard-recent-empty')).toBeOnTheScreen();
    expect(screen.getByText(enText('home.recent.empty'))).toBeOnTheScreen();
    expect(screen.getByText(enText('home.recent.emptyBody'))).toBeOnTheScreen();
    expect(screen.getByTestId('dashboard-recent-links')).toBeOnTheScreen();
    expect(screen.queryByTestId('dashboard-recent-rows')).toBeNull();

    await fireEvent.press(
      screen.getByText(enText('home.recent.emptyAction'))
    );
    expect(screen.getByTestId('quick-add-expense')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-add-income')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-add-transfer')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('quick-add-expense'));
    expect(pushMock).toHaveBeenCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'expense', from: 'quick-add' },
    });
  });

  it('shows the translated repository error state and retries to load the dashboard', async () => {
    const repository = createRepository();
    repository.failNextLoad('read_failed');

    await renderFromRepository(repository);

    const message = enText(getFinanceErrorKey('read_failed'));
    await waitFor(() => {
      expect(screen.getByText(message)).toBeOnTheScreen();
    });
    expect(screen.queryByTestId('dashboard-hero')).toBeNull();
    expect(screen.queryByTestId('dashboard-loading')).toBeNull();

    await fireEvent.press(screen.getByText(enText('common.retry')));

    await waitFor(() => {
      expect(screen.getByTestId('dashboard-hero')).toBeOnTheScreen();
    });
    expect(screen.queryByText(message)).toBeNull();
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17775000, 'en', 'toman'));
  });

  it('keeps stale dashboard content with an inline error banner when refresh fails, then recovers on retry', async () => {
    const { repository } = await renderDashboard();

    repository.failNextLoad('read_failed');
    await pullToRefresh();

    await waitFor(() => {
      expect(screen.getByTestId('dashboard-error-banner')).toBeOnTheScreen();
    });
    expect(screen.getByTestId('dashboard-hero')).toBeOnTheScreen();
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17775000, 'en', 'toman'));
    expect(
      screen.getByTestId('dashboard-error-banner')
    ).toHaveTextContent(enText(getFinanceErrorKey('read_failed')), {
      exact: false,
    });
    expect(
      screen
        .getByTestId('dashboard-scroll')
        .props.refreshControl.props.refreshing
    ).toBe(false);

    await fireEvent.press(screen.getByTestId('dashboard-retry'));

    await waitFor(() => {
      expect(screen.queryByTestId('dashboard-error-banner')).toBeNull();
    });
    expect(screen.getByTestId('dashboard-hero')).toBeOnTheScreen();
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17775000, 'en', 'toman'));
  });

  it('reloads from the repository on pull-to-refresh and on later focuses (first focus is skipped)', async () => {
    const repository = createRepository(richDashboardLedgerData);
    const { Wrapper: AppearanceWrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
    });

    await render(
      <AppearanceWrapper>
        <LedgerProvider initialData={emptyLedgerData} repository={repository}>
          <ToastProvider>
            <DashboardScreen />
          </ToastProvider>
        </LedgerProvider>
      </AppearanceWrapper>
    );

    // First focus skips reload: provider already loaded on mount.
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(0, 'en', 'toman'));

    await pullToRefresh();
    await waitFor(() => {
      expect(
        screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
      ).toBe(formatCurrency(17775000, 'en', 'toman'));
    });

    // Reset the provider's copy while the repository still holds the rich ledger, then refocus.
    await cleanup();
    await render(
      <AppearanceWrapper>
        <LedgerProvider initialData={emptyLedgerData} repository={repository}>
          <ToastProvider>
            <DashboardScreen />
          </ToastProvider>
        </LedgerProvider>
      </AppearanceWrapper>
    );
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(0, 'en', 'toman'));

    await act(async () => {
      triggerFocus();
    });
    await waitFor(() => {
      expect(
        screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
      ).toBe(formatCurrency(17775000, 'en', 'toman'));
    });
  });
});

describe('AC-10 Persian/RTL, dark, large font, Rial, and long text', () => {
  it('renders Persian labels and digits with Rial display, Jalali dates, and stacked large-font account rows', async () => {
    await renderDashboard(richDashboardFaData);

    // Fixture is scaled 1000× Toman, displayed ×10 as Rial.
    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17775000000, 'fa', 'rial'));

    expect(
      screen.getByTestId('dashboard-account-row-acct_rich_bank').props
        .accessibilityLabel
    ).toBe(
      [
        'حساب بانکی اصلی با نام بسیار طولانی برای آزمون نمایش',
        faText('accounts.type.bank'),
        formatCurrency(21400000000, 'fa', 'rial'),
      ].join('، ')
    );
    // Large font scale stacks account rows instead of forcing a single horizontal line.
    const bankRow = screen.getByTestId('dashboard-account-row-acct_rich_bank');
    expect(bankRow.props.className).toContain('gap-2');
    expect(bankRow.props.className).not.toContain('min-h-14 flex-row');

    expect(
      screen.getByText(faText('home.planDue.title'))
    ).toBeOnTheScreen();
    expect(
      screen.getByText(faText('home.budgets.title'))
    ).toBeOnTheScreen();

    // Jalali 1404 Esfand starts on 2026-02-20, so earlier February expenses
    // fall in the previous month and spend 0 against the monthly budgets.
    expect(
      within(screen.getByTestId('dashboard-period-income')).getByText(
        isolateLtrRun(`+${formatNumber(180000000000, 'fa')}`)
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-expense')).getByText(
        isolateLtrRun(`−${formatNumber(0, 'fa')}`)
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dashboard-period-net')).getByText(
        isolateLtrRun(`+${formatNumber(180000000000, 'fa')}`)
      )
    ).toBeOnTheScreen();

    const overallBudget = screen.getByTestId(
      'dashboard-budget-budget_rich_overall'
    );
    expect(
      within(overallBudget).getByText(
        faText('home.budgets.spentOfLimit', {
          spent: formatCurrency(0, 'fa', 'rial'),
          limit: formatCurrency(12000000000, 'fa', 'rial'),
        })
      )
    ).toBeOnTheScreen();

    // Overdue loan due row: Persian Jalali date, Persian digits, Rial amount, long account name.
    const loanInfo = screen.getByTestId(
      'dashboard-due-info-rule_rich_loan'
    );
    const loanDisplay = dueLabel({
      title: 'وام خرید لپ‌تاپ',
      kindKey: 'home.due.kind.debt',
      directionKey: 'home.due.direction.payable',
      dueDate: '2026-02-19',
      dayLabel: faText('home.due.overdue', { days: formatNumber(1, 'fa') }),
      accountName: 'حساب بانکی اصلی با نام بسیار طولانی برای آزمون نمایش',
      amount: 1500000000,
      amountKind: 'expense',
      locale: 'fa',
      calendar: 'jalali',
      display: 'rial',
      text: faText,
    });
    expect(loanInfo.props.accessibilityLabel).toBe(loanDisplay.label);
    expect(
      screen.getByTestId('dashboard-due-date-rule_rich_loan')
    ).toHaveTextContent(loanDisplay.dateLine);
    expect(loanInfo.props.accessibilityLabel).toContain(
      formatCurrency(1500000000, 'fa', 'rial')
    );

    // Recent salary row still uses the Persian category/source labels and Rial amount.
    const salaryRow = screen.getByTestId('transaction-row-txn_rich_salary');
    expect(salaryRow.props.accessibilityLabel).toBe(
      [
        faText('categories.income.salary'),
        'حساب بانکی اصلی با نام بسیار طولانی برای آزمون نمایش',
        faText('transactions.source.salary'),
        signed(18000000000, 'income', 'fa', 'rial'),
      ].join('، ')
    );
  });

  it('uses the appearance currency display for Rial even when stored ledger settings are Toman', async () => {
    await renderDashboard(richDashboardLedgerData, {
      settings: {
        ...defaultAppearance,
        currencyDisplay: 'rial',
        theme: 'dark',
        fontScale: 'large',
      },
    });

    expect(
      screen.getByTestId('dashboard-total-balance').props.accessibilityLabel
    ).toBe(formatCurrency(17775000, 'en', 'rial'));
    expect(
      screen.getByTestId('dashboard-due-info-rule_rich_bill').props
        .accessibilityLabel
    ).toContain(signed(350000, 'expense', 'en', 'rial'));
    expect(
      screen.getByTestId('transaction-row-txn_rich_salary').props
        .accessibilityLabel
    ).toContain(signed(18000000, 'income', 'en', 'rial'));
  });
});

describe('Nocturne / Daylight glass dashboard layout', () => {
  it('links each plan & due card header to its destination and keeps Recent title-only', async () => {
    await renderDashboard();

    const budgetsLink = screen.getByTestId('dashboard-budgets-view-all');
    expect(budgetsLink.props.accessibilityRole).toBe('link');
    expect(budgetsLink).toHaveTextContent(enText('home.viewAll'));
    await fireEvent.press(budgetsLink);
    expect(pushMock).toHaveBeenLastCalledWith('/budgets');

    const dueLink = screen.getByTestId('dashboard-due-view-all');
    expect(dueLink.props.accessibilityRole).toBe('link');
    expect(dueLink).toHaveTextContent(enText('home.viewAll'));
    await fireEvent.press(dueLink);
    expect(pushMock).toHaveBeenLastCalledWith('/recurring');

    const debtsLink = screen.getByTestId('dashboard-debts-view-all');
    expect(debtsLink.props.accessibilityRole).toBe('link');
    expect(debtsLink).toHaveTextContent(enText('home.viewAll'));
    await fireEvent.press(debtsLink);
    expect(pushMock).toHaveBeenLastCalledWith({
      pathname: '/recurring',
      params: { kind: 'debt' },
    });

    expect(screen.getByTestId('dashboard-recent')).toBeOnTheScreen();
    expect(screen.queryByTestId('dashboard-recent-view-all')).toBeNull();
  });

  it('renders the hero balance at 40/52 primary ink with an LTR-isolated number and 24-pt muted unit', async () => {
    await renderDashboard();

    const total = screen.getByTestId('dashboard-total-balance');
    const amount = within(total).getByText(formatNumber(17775000, 'en'));
    expect(StyleSheet.flatten(amount.props.style)).toMatchObject({
      writingDirection: 'ltr',
      fontSize: 40,
      lineHeight: 52,
    });
    expect(amount.props.numberOfLines).toBe(1);
    expect(amount.props.adjustsFontSizeToFit).toBe(true);
    expect(amount.props.minimumFontScale).toBe(0.5);
    expect(amount.props.className).toContain('text-primary');
    const unit = within(total).getByText('Toman');
    expect(StyleSheet.flatten(unit.props.style)).toMatchObject({
      fontSize: 24,
      lineHeight: 32,
    });
    expect(unit.props.className).toContain('text-text-muted');

    const accountBalance = screen.getByTestId(
      'dashboard-account-balance-acct_rich_bank'
    );
    const accountAmount = within(accountBalance).getByText(
      formatNumber(21400000, 'en')
    );
    expect(StyleSheet.flatten(accountAmount.props.style)).toMatchObject({
      writingDirection: 'ltr',
    });
  });

  it('keeps negative hero and period signs LTR-isolated in Persian', async () => {
    await renderDashboard(richDashboardFaData);

    const total = screen.getByTestId('dashboard-total-balance');
    const amount = within(total).getByText(
      isolateLtrRun(formatNumber(177750000000, 'fa'))
    );
    expect(StyleSheet.flatten(amount.props.style)).toMatchObject({
      writingDirection: 'ltr',
      // The Persian fixture runs at the large app font scale (1.15×).
      fontSize: 46,
      lineHeight: 59.8,
    });
    expect(amount.props.numberOfLines).toBe(1);
    expect(amount.props.adjustsFontSizeToFit).toBe(true);

    const expense = screen.getByTestId('dashboard-period-expense');
    const expenseAmount = within(expense).getByText(
      isolateLtrRun(`−${formatNumber(0, 'fa')}`)
    );
    expect(StyleSheet.flatten(expenseAmount.props.style)).toMatchObject({
      writingDirection: 'ltr',
    });
    expect(expenseAmount.props.numberOfLines).toBe(1);
    expect(expenseAmount.props.adjustsFontSizeToFit).toBe(true);
  });

  it('adds the overlay tab bar and safe-area inset to scroll clearance and FAB offset on iOS', async () => {
    await renderDashboard();

    const scroll = screen.getByTestId('dashboard-scroll');
    expect(StyleSheet.flatten(scroll.props.contentContainerStyle)).toMatchObject({
      gap: 24,
      paddingTop: 16,
      paddingBottom: BottomTabInset + 96,
    });
    // iOS uses the header + button instead of the Android FAB, but the shared
    // helper keeps the overlay formula for any platform-level FAB consumer.
    expect(screen.queryByTestId('tab-add-fab')).toBeNull();
    expect(getDashboardBottomScrollPadding(34)).toBe(BottomTabInset + 34 + 96);
    expect(getDashboardFabBottomOffset(34)).toBe(BottomTabInset + 34 + 16);
  });

  it('keeps the Android FAB and scroll clearance inside the inset scene without re-adding the tab bar', async () => {
    setPlatformOS('android');
    await renderDashboard();

    const scroll = screen.getByTestId('dashboard-scroll');
    expect(StyleSheet.flatten(scroll.props.contentContainerStyle)).toMatchObject({
      gap: 24,
      paddingTop: 16,
      paddingBottom: 96,
    });

    const fab = screen.getByTestId('tab-add-fab');
    expect(StyleSheet.flatten(fab.parent?.props.style)).toMatchObject({
      bottom: 16,
    });
    expect(getDashboardBottomScrollPadding(48)).toBe(96);
    expect(getDashboardFabBottomOffset(48)).toBe(16);
  });

  it('gives the skeleton the same band gaps, top padding, and bottom clearance as the loaded screen', async () => {
    const repository = createRepository();
    jest.spyOn(repository, 'load').mockImplementation(
      () => new Promise(() => {})
    );

    await renderFromRepository(repository);

    const skeleton = screen.getByTestId('dashboard-loading');
    expect(StyleSheet.flatten(skeleton.props.contentContainerStyle)).toEqual({
      gap: 24,
      paddingTop: 16,
      paddingBottom: BottomTabInset + 96,
    });
  });

  it('gives the Android skeleton the in-scene bottom clearance', async () => {
    setPlatformOS('android');
    const repository = createRepository();
    jest.spyOn(repository, 'load').mockImplementation(
      () => new Promise(() => {})
    );

    await renderFromRepository(repository);

    const skeleton = screen.getByTestId('dashboard-loading');
    expect(StyleSheet.flatten(skeleton.props.contentContainerStyle)).toEqual({
      gap: 24,
      paddingTop: 16,
      paddingBottom: 96,
    });
  });
});
