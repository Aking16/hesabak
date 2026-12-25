import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import { router } from 'expo-router';
import { Platform, Pressable } from 'react-native';

import { TransactionListScreen } from '@/features/transactions/screens/transaction-list-screen';
import { useTransactionList } from '@/features/transactions/hooks/use-transaction-list';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import {
  addPeriods,
  endOfPeriod,
  startOfPeriod,
  todayDateString,
} from '@/lib/finance/calendar';
import { LedgerProvider } from '@/lib/finance/ledger-context';
import { createMockFinanceRepository } from '@/lib/finance/mock/finance-repository.mock';
import {
  FIXTURE_TIMESTAMP,
  emptyLedgerData,
  populatedLedgerData,
} from '@/lib/finance/mock/fixtures';
import type {
  DateString,
  DebtPaymentTransaction,
  ExpenseTransaction,
  FinanceResult,
  IncomeTransaction,
  LedgerData,
  Transaction,
} from '@/lib/finance/types';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  translate,
} from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';

jest.mock('expo-router', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    router: {
      push: jest.fn(),
      back: jest.fn(),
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

  return {
    BottomSheet: (props: {
      isPresented?: boolean;
      testID?: string;
      children?: React.ReactNode;
    }) =>
      props.isPresented
        ? React.createElement(RN.View, { testID: props.testID }, props.children)
        : null,
    RNHostView: (props: { children?: React.ReactNode }) =>
      React.createElement(RN.View, null, props.children),
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

function text(key: TranslationKey, params?: TranslationParams): string {
  return translate(en, 'en', key, params);
}

function textFa(key: TranslationKey, params?: TranslationParams): string {
  return translate(fa, 'fa', key, params);
}

const ORIGINAL_PLATFORM_OS = Platform.OS;

function setPlatformOS(os: string) {
  (Platform as unknown as { OS: string }).OS = os;
}

const CALENDAR = 'gregorian' as const;
const TODAY = todayDateString();
const YESTERDAY = addPeriods(TODAY, 'day', -1, CALENDAR);
const PREVIOUS_MONTH_START = addPeriods(
  startOfPeriod(TODAY, 'month', CALENDAR),
  'month',
  -1,
  CALENDAR
);

function monthLabel(
  date: DateString,
  locale: 'en' | 'fa',
  calendarExtension: 'gregory' | 'persian' = 'gregory'
): string {
  const [year, month, day] = date.split('-').map(Number);
  const intlLocale = `${locale === 'fa' ? 'fa-IR' : 'en-US'}-u-ca-${calendarExtension}`;
  return new Intl.DateTimeFormat(intlLocale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day, 12));
}

function expenseTransaction(
  id: string,
  date: DateString,
  overrides: Partial<ExpenseTransaction> = {}
): ExpenseTransaction {
  return {
    id,
    type: 'expense',
    amount: 120000,
    accountId: 'acct_cash',
    categoryId: 'expense:food',
    recurringId: null,
    occurrenceDate: null,
    date,
    note: 'Groceries',
    createdAt: FIXTURE_TIMESTAMP,
    ...overrides,
  };
}

function incomeTransaction(
  id: string,
  date: DateString,
  overrides: Partial<IncomeTransaction> = {}
): IncomeTransaction {
  return {
    id,
    type: 'income',
    amount: 500000,
    accountId: 'acct_bank',
    categoryId: 'income:salary',
    recurringId: null,
    occurrenceDate: null,
    jobId: null,
    periodKey: null,
    hourLogId: null,
    date,
    note: null,
    createdAt: FIXTURE_TIMESTAMP,
    ...overrides,
  };
}

function debtPaymentTransaction(
  id: string,
  date: DateString,
  overrides: Partial<DebtPaymentTransaction> = {}
): DebtPaymentTransaction {
  return {
    id,
    type: 'debt_payment',
    principal: 100000,
    interest: 15000,
    accountId: 'acct_cash',
    recurringId: 'rule_debt_pay',
    direction: 'payable',
    categoryId: 'expense:bills',
    occurrenceDate: date,
    date,
    note: null,
    createdAt: FIXTURE_TIMESTAMP,
    ...overrides,
  };
}

function withTransactions(
  transactions: Transaction[],
  overrides: Partial<LedgerData> = {}
): LedgerData {
  return {
    ...populatedLedgerData,
    transactions,
    ...overrides,
  };
}

describe('<TransactionListScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setPlatformOS(ORIGINAL_PLATFORM_OS);
  });

  afterEach(() => {
    setPlatformOS(ORIGINAL_PLATFORM_OS);
  });

  it('renders current-month expenses grouped by day with total, a11y summaries and row navigation', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, {
        amount: 120000,
        note: 'Groceries',
      }),
      expenseTransaction('tx_books', TODAY, {
        amount: 50000,
        accountId: 'acct_bank',
        categoryId: 'cat_books',
        note: null,
      }),
      expenseTransaction('tx_prev', PREVIOUS_MONTH_START, {
        amount: 999000,
        note: 'Last month',
      }),
      incomeTransaction('tx_income', TODAY, { amount: 800000 }),
    ]);
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="expense" />);

    expect(screen.getByTestId('transaction-list')).toBeOnTheScreen();
    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(monthLabel(TODAY, 'en'));
    expect(
      screen.getByTestId('transaction-period-switcher-next').props
        .accessibilityState.disabled
    ).toBe(true);

    const totalBand = screen.getByTestId('transaction-list-total');
    expect(within(totalBand).getByText(text('transactions.total.expense'))).toBeOnTheScreen();
    expect(
      within(totalBand).getByText(`−${formatNumber(170000, 'en')}`)
    ).toBeOnTheScreen();

    const dayHeader = screen.getByTestId(`transaction-day-${TODAY}`);
    expect(within(dayHeader).getByText(text('common.today'))).toBeOnTheScreen();
    expect(
      within(dayHeader).getByText(
        text('transactions.day.count', { count: formatNumber(2, 'en') })
      )
    ).toBeOnTheScreen();
    expect(
      within(dayHeader).getByText(`−${formatNumber(170000, 'en')}`)
    ).toBeOnTheScreen();
    expect(dayHeader.props.accessibilityLabel).toBe(
      text('transactions.day.a11y', {
        date: text('common.today'),
        count: formatNumber(2, 'en'),
        total: `−${formatCurrency(170000, 'en', 'toman')}`,
      })
    );

    const foodRow = screen.getByTestId('transaction-row-tx_food');
    expect(within(foodRow).getByText(text('categories.expense.food'))).toBeOnTheScreen();
    expect(within(foodRow).getByText('Cash · Groceries')).toBeOnTheScreen();
    expect(
      within(foodRow).getByText(`−${formatNumber(120000, 'en')}`)
    ).toBeOnTheScreen();
    expect(foodRow.props.accessibilityLabel).toBe(
      `${text('categories.expense.food')}, Cash · Groceries, −${formatCurrency(
        120000,
        'en',
        'toman'
      )}`
    );

    const booksRow = screen.getByTestId('transaction-row-tx_books');
    expect(within(booksRow).getByText('Books')).toBeOnTheScreen();
    expect(within(booksRow).getByText('Bank')).toBeOnTheScreen();

    // Other periods and the other kind stay out of this list.
    expect(screen.queryByTestId('transaction-row-tx_prev')).toBeNull();
    expect(screen.queryByTestId('transaction-row-tx_income')).toBeNull();
    expect(screen.queryByTestId('transaction-row-tx_food')).toBeOnTheScreen();

    await fireEvent.press(foodRow);
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/transactions/[id]',
      params: { id: 'tx_food' },
    });
  });

  it('navigates previous/next periods and switches day/week/month resetting the anchor to today', async () => {
    const data = withTransactions([
      expenseTransaction('tx_today', TODAY, {
        amount: 100000,
        note: null,
      }),
      expenseTransaction('tx_yesterday', YESTERDAY, {
        amount: 30000,
        note: null,
      }),
      expenseTransaction('tx_prev_month', PREVIOUS_MONTH_START, {
        amount: 200000,
        note: null,
      }),
    ]);
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="expense" />);

    expect(screen.getByTestId('transaction-row-tx_today')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_prev_month')).toBeNull();

    await fireEvent.press(screen.getByTestId('transaction-period-switcher-previous'));
    expect(screen.getByTestId('transaction-row-tx_prev_month')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_today')).toBeNull();
    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(monthLabel(PREVIOUS_MONTH_START, 'en'));
    expect(
      screen.getByTestId('transaction-period-switcher-next').props
        .accessibilityState.disabled
    ).toBe(false);

    await fireEvent.press(screen.getByTestId('transaction-period-switcher-next'));
    expect(screen.getByTestId('transaction-row-tx_today')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_prev_month')).toBeNull();
    expect(
      screen.getByTestId('transaction-period-switcher-next').props
        .accessibilityState.disabled
    ).toBe(true);

    // Day period resets anchor to today and shows Today's header.
    await fireEvent.press(screen.getByTestId('transaction-period-day'));
    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(text('common.today'));
    expect(screen.getByTestId('transaction-row-tx_today')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_yesterday')).toBeNull();

    await fireEvent.press(screen.getByTestId('transaction-period-switcher-previous'));
    expect(screen.getByTestId('transaction-row-tx_yesterday')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_today')).toBeNull();
    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(
      formatDate(YESTERDAY, 'en', 'gregorian', { dateStyle: 'long' })
    );
    const yesterdayHeader = screen.getByTestId(`transaction-day-${YESTERDAY}`);
    expect(
      within(yesterdayHeader).getByText(text('transactions.day.yesterday'))
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('transaction-period-switcher-next'));
    expect(screen.getByTestId('transaction-row-tx_today')).toBeOnTheScreen();

    // Week and month switch back to an anchor of today.
    await fireEvent.press(screen.getByTestId('transaction-period-week'));
    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(
      `${formatDate(
        startOfPeriod(TODAY, 'week', 'gregorian'),
        'en',
        'gregorian',
        { dateStyle: 'medium' }
      )} – ${formatDate(
        endOfPeriod(TODAY, 'week', 'gregorian'),
        'en',
        'gregorian',
        { dateStyle: 'medium' }
      )}`
    );
    expect(screen.getByTestId('transaction-row-tx_today')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('transaction-period-month'));
    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(monthLabel(TODAY, 'en'));
    expect(screen.getByTestId('transaction-row-tx_today')).toBeOnTheScreen();
  });

  it('shows the never-recorded empty state with a localized add action', async () => {
    const { renderScreen } = createLedgerWrapper({ data: emptyLedgerData });
    await renderScreen(<TransactionListScreen kind="expense" />);

    const list = screen.getByTestId('transaction-list');
    expect(
      within(list).getByText(text('transactions.empty.expenseTitle'))
    ).toBeOnTheScreen();
    expect(
      within(list).getByText(text('transactions.empty.expenseBody'))
    ).toBeOnTheScreen();
    expect(
      within(list).queryByText(text('transactions.empty.filteredExpenseTitle'))
    ).toBeNull();

    await fireEvent.press(
      within(list).getByRole('button', {
        name: text('transactions.addExpense'),
      })
    );
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'expense' },
    });
  });

  it('shows the filtered empty state without a clear action until filters are active', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, { amount: 120000 }),
    ]);
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="expense" />);

    // Switch to a period with no transactions and no active filters.
    await fireEvent.press(screen.getByTestId('transaction-period-switcher-previous'));
    const list = screen.getByTestId('transaction-list');
    expect(
      within(list).getByText(text('transactions.empty.filteredExpenseTitle'))
    ).toBeOnTheScreen();
    expect(
      within(list).getByText(text('transactions.empty.filteredExpenseBody'))
    ).toBeOnTheScreen();
    expect(
      within(list).queryByRole('button', {
        name: text('transactions.empty.clearFilters'),
      })
    ).toBeNull();

    // Now apply a filter on the current month that matches nothing.
    await fireEvent.press(screen.getByTestId('transaction-period-switcher-next'));
    await fireEvent.press(screen.getByTestId('transaction-filter-button'));
    await fireEvent.press(
      screen.getByTestId('transaction-filter-sheet-account-acct_card')
    );
    await fireEvent.press(screen.getByTestId('transaction-filter-sheet-apply'));

    expect(
      within(list).getByText(text('transactions.empty.filteredExpenseTitle'))
    ).toBeOnTheScreen();
    await fireEvent.press(
      within(list).getByRole('button', {
        name: text('transactions.empty.clearFilters'),
      })
    );

    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();
    expect(screen.queryByTestId('filter-chip-account')).toBeNull();
    expect(
      screen.getByTestId('transaction-filter-button').props.accessibilityLabel
    ).toBe(text('transactions.filters.open'));
  });

  it('filters by account and category with removable chips, filtered total and clear behavior', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, {
        amount: 120000,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        note: 'Groceries',
      }),
      expenseTransaction('tx_books', TODAY, {
        amount: 50000,
        accountId: 'acct_bank',
        categoryId: 'cat_books',
        note: null,
      }),
    ]);
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="expense" />);

    await fireEvent.press(screen.getByTestId('transaction-filter-button'));
    expect(screen.getByTestId('transaction-filter-sheet')).toBeOnTheScreen();
    expect(
      screen.getByTestId('transaction-filter-sheet-account-all')
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('transaction-filter-sheet')).getByText(
        text('transactions.filters.allAccounts')
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('transaction-filter-sheet')).getByText(
        text('transactions.filters.allCategories')
      )
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByTestId('transaction-filter-sheet-account-acct_bank')
    );
    await fireEvent.press(screen.getByTestId('transaction-filter-sheet-apply'));

    expect(screen.queryByTestId('transaction-filter-sheet')).toBeNull();
    const accountChip = screen.getByTestId('filter-chip-account');
    expect(within(accountChip).getByText('Bank')).toBeOnTheScreen();
    expect(screen.getByTestId('transaction-row-tx_books')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_food')).toBeNull();
    expect(
      screen.getByTestId('transaction-filter-button').props.accessibilityLabel
    ).toBe(text('transactions.filters.openActive', { count: '1' }));
    expect(
      within(screen.getByTestId('transaction-filter-count')).getByText('1')
    ).toBeOnTheScreen();

    const totalBand = screen.getByTestId('transaction-list-total');
    expect(
      within(totalBand).getByText(text('transactions.total.filtered'))
    ).toBeOnTheScreen();
    expect(
      within(totalBand).getByText(`−${formatNumber(50000, 'en')}`)
    ).toBeOnTheScreen();

    // Remove the account chip.
    await fireEvent.press(
      within(accountChip).getByRole('button', {
        name: text('transactions.filters.remove', { label: 'Bank' }),
      })
    );
    expect(screen.queryByTestId('filter-chip-account')).toBeNull();
    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();
    expect(screen.getByTestId('transaction-row-tx_books')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('transaction-list-total')).getByText(
        text('transactions.total.expense')
      )
    ).toBeOnTheScreen();

    // Apply a category filter.
    await fireEvent.press(screen.getByTestId('transaction-filter-button'));
    await fireEvent.press(
      screen.getByTestId('transaction-filter-sheet-category-expense:food')
    );
    await fireEvent.press(screen.getByTestId('transaction-filter-sheet-apply'));

    const categoryChip = screen.getByTestId('filter-chip-category');
    expect(
      within(categoryChip).getByText(text('categories.expense.food'))
    ).toBeOnTheScreen();
    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-row-tx_books')).toBeNull();
    expect(
      within(screen.getByTestId('transaction-list-total')).getByText(
        `−${formatNumber(120000, 'en')}`
      )
    ).toBeOnTheScreen();

    // Clear from inside the sheet clears applied filters without closing it.
    await fireEvent.press(screen.getByTestId('transaction-filter-button'));
    await fireEvent.press(screen.getByTestId('transaction-filter-sheet-clear'));
    expect(screen.getByTestId('transaction-filter-sheet')).toBeOnTheScreen();
    expect(screen.queryByTestId('filter-chip-category')).toBeNull();
    expect(screen.getByTestId('transaction-row-tx_books')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('transaction-list-total')).getByText(
        text('transactions.total.expense')
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('transaction-filter-sheet-apply'));
    expect(screen.queryByTestId('transaction-filter-sheet')).toBeNull();
    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();
    expect(screen.getByTestId('transaction-row-tx_books')).toBeOnTheScreen();
  });

  it('maps expense rows: archived priority, source markers, debt split and fallback titles', async () => {
    const data = withTransactions([
      expenseTransaction('tx_arch_cat', TODAY, {
        amount: 25000,
        accountId: 'acct_cash',
        categoryId: 'cat_old',
        recurringId: 'rule_bill_cash',
        note: null,
      }),
      expenseTransaction('tx_arch_acct', TODAY, {
        amount: 40000,
        accountId: 'acct_old',
        categoryId: 'expense:shopping',
        note: null,
      }),
      expenseTransaction('tx_recurring', TODAY, {
        amount: 150000,
        accountId: 'acct_cash',
        categoryId: 'expense:bills',
        recurringId: 'rule_bill_cash',
        note: 'Rent',
      }),
      debtPaymentTransaction('tx_debt', TODAY, {
        principal: 100000,
        interest: 15000,
        accountId: 'acct_cash',
        categoryId: 'expense:bills',
        recurringId: 'rule_debt_pay',
      }),
      expenseTransaction('tx_uncat', TODAY, {
        amount: 1000,
        accountId: 'acct_cash',
        categoryId: null,
        note: null,
      }),
    ]);
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="expense" />);

    const archivedByCategory = screen.getByTestId('transaction-row-tx_arch_cat');
    expect(within(archivedByCategory).getByText('Old hobby')).toBeOnTheScreen();
    expect(within(archivedByCategory).getByText('Cash')).toBeOnTheScreen();
    expect(
      within(archivedByCategory).getByText(text('categories.archivedBadge'))
    ).toBeOnTheScreen();
    expect(
      within(archivedByCategory).queryByText(text('transactions.source.recurring'))
    ).toBeNull();
    expect(
      within(archivedByCategory).getByTestId('symbol-archivebox.fill')
    ).toBeOnTheScreen();

    const archivedByAccount = screen.getByTestId('transaction-row-tx_arch_acct');
    expect(within(archivedByAccount).getByText('Shopping')).toBeOnTheScreen();
    expect(within(archivedByAccount).getByText('Old wallet')).toBeOnTheScreen();
    expect(
      within(archivedByAccount).getByText(text('categories.archivedBadge'))
    ).toBeOnTheScreen();

    const recurringRow = screen.getByTestId('transaction-row-tx_recurring');
    expect(within(recurringRow).getByText('Bills')).toBeOnTheScreen();
    expect(within(recurringRow).getByText('Cash · Rent')).toBeOnTheScreen();
    expect(
      within(recurringRow).getByText(text('transactions.source.recurring'))
    ).toBeOnTheScreen();
    expect(within(recurringRow).getByTestId('symbol-tag.fill')).toBeOnTheScreen();

    const debtRow = screen.getByTestId('transaction-row-tx_debt');
    expect(within(debtRow).getByText('Bills')).toBeOnTheScreen();
    expect(
      within(debtRow).getByText('Cash · Principal 100,000 · Interest 15,000')
    ).toBeOnTheScreen();
    expect(
      within(debtRow).getByText(`−${formatNumber(115000, 'en')}`)
    ).toBeOnTheScreen();
    expect(
      within(debtRow).getByText(text('transactions.source.recurring'))
    ).toBeOnTheScreen();
    expect(debtRow.props.accessibilityLabel).toBe(
      `Bills, Cash · Principal 100,000 · Interest 15,000, ${text(
        'transactions.source.recurring'
      )}, −${formatCurrency(115000, 'en', 'toman')}`
    );

    const uncategorizedRow = screen.getByTestId('transaction-row-tx_uncat');
    expect(within(uncategorizedRow).getByText(text('common.expense'))).toBeOnTheScreen();
    expect(within(uncategorizedRow).getByText('Cash')).toBeOnTheScreen();
  });

  it('maps income rows with hourly/salary/project sources and receivable debt fallback title', async () => {
    const data = withTransactions([
      incomeTransaction('tx_hourly', TODAY, {
        amount: 500000,
        accountId: 'acct_cash',
        categoryId: 'income:freelance',
        jobId: 'job_hourly',
        hourLogId: 'hour_1',
      }),
      incomeTransaction('tx_salary', TODAY, {
        amount: 8000000,
        accountId: 'acct_bank',
        categoryId: 'income:salary',
        jobId: 'job_monthly',
      }),
      incomeTransaction('tx_project', TODAY, {
        amount: 1000000,
        accountId: 'acct_bank',
        categoryId: 'income:business',
        jobId: 'job_project',
      }),
      incomeTransaction('tx_sub', TODAY, {
        amount: 50000,
        accountId: 'acct_bank',
        categoryId: 'income:gift',
        recurringId: 'rule_sub_bank',
      }),
      debtPaymentTransaction('tx_receivable', TODAY, {
        principal: 50000,
        interest: 5000,
        accountId: 'acct_bank',
        categoryId: null,
        recurringId: 'rule_debt_rec',
        direction: 'receivable',
      }),
    ]);
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="income" />);

    expect(
      within(screen.getByTestId('transaction-list-total')).getByText(
        text('transactions.total.income')
      )
    ).toBeOnTheScreen();

    const hourlyRow = screen.getByTestId('transaction-row-tx_hourly');
    expect(within(hourlyRow).getByText('Freelance')).toBeOnTheScreen();
    expect(
      within(hourlyRow).getByText(text('transactions.source.hourly'))
    ).toBeOnTheScreen();
    expect(
      within(hourlyRow).getByText(`+${formatNumber(500000, 'en')}`)
    ).toBeOnTheScreen();

    const salaryRow = screen.getByTestId('transaction-row-tx_salary');
    // Category title and source marker both read "Salary" for this fixture.
    expect(
      within(salaryRow).getAllByText(text('transactions.source.salary')).length
    ).toBeGreaterThanOrEqual(1);
    expect(within(salaryRow).getByTestId('symbol-tag.fill')).toBeOnTheScreen();

    const projectRow = screen.getByTestId('transaction-row-tx_project');
    expect(
      within(projectRow).getByText(text('transactions.source.project'))
    ).toBeOnTheScreen();

    const subRow = screen.getByTestId('transaction-row-tx_sub');
    expect(
      within(subRow).getByText(text('transactions.source.recurring'))
    ).toBeOnTheScreen();

    const receivableRow = screen.getByTestId('transaction-row-tx_receivable');
    expect(
      within(receivableRow).getByText(text('accounts.history.debtReceivable'))
    ).toBeOnTheScreen();
    expect(
      within(receivableRow).getByText('Bank · Principal 50,000 · Interest 5,000')
    ).toBeOnTheScreen();
    expect(
      within(receivableRow).getByText(`+${formatNumber(55000, 'en')}`)
    ).toBeOnTheScreen();
    expect(receivableRow.props.accessibilityLabel).toBe(
      `${text('accounts.history.debtReceivable')}, Bank · Principal 50,000 · Interest 5,000, ${text(
        'transactions.source.recurring'
      )}, +${formatCurrency(55000, 'en', 'toman')}`
    );
  });

  it('formats Persian/RTL labels, digits and currency display with the canonical Jalali calendar', async () => {
    const data = withTransactions(
      [
        expenseTransaction('tx_fa', TODAY, {
          amount: 120000,
          accountId: 'acct_cash',
          categoryId: 'expense:food',
          note: null,
        }),
      ],
      {
        ledger: { ...populatedLedgerData.ledger, calendar: 'jalali' },
        settings: {
          ...populatedLedgerData.settings,
          language: 'fa',
          currencyDisplay: 'rial',
          digits: 'persian',
        },
      }
    );
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<TransactionListScreen kind="expense" />);

    expect(
      screen.getByTestId('transaction-period-switcher-label')
    ).toHaveTextContent(monthLabel(TODAY, 'fa', 'persian'));

    const dayHeader = screen.getByTestId(`transaction-day-${TODAY}`);
    expect(within(dayHeader).getByText(textFa('common.today'))).toBeOnTheScreen();

    const row = screen.getByTestId('transaction-row-tx_fa');
    expect(within(row).getByText(textFa('categories.expense.food'))).toBeOnTheScreen();
    expect(row.props.accessibilityLabel).toBe(
      `${textFa('categories.expense.food')}، Cash، −${formatCurrency(
        120000,
        'fa',
        'rial'
      )}`
    );
    expect(
      within(screen.getByTestId('transaction-list-total')).getByText(
        textFa('transactions.total.expense')
      )
    ).toBeOnTheScreen();
  });

  it('renders an iOS header add button targeting the new route', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, { amount: 120000 }),
    ]);

    setPlatformOS('ios');
    const ios = createLedgerWrapper({ data });
    await ios.renderScreen(<TransactionListScreen kind="expense" />);
    const headerButton = screen.getByTestId('tab-add-header-button');
    expect(headerButton).toBeOnTheScreen();
    expect(screen.queryByTestId('tab-add-fab')).toBeNull();
    await fireEvent.press(headerButton);
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'expense' },
    });
  });

  it('renders an Android quick-add FAB targeting the new route', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, { amount: 120000 }),
    ]);

    setPlatformOS('android');
    const android = createLedgerWrapper({ data });
    await android.renderScreen(<TransactionListScreen kind="income" />);
    expect(screen.queryByTestId('tab-add-header-button')).toBeNull();
    const fab = screen.getByTestId('tab-add-fab');
    expect(fab).toBeOnTheScreen();
    await fireEvent.press(fab);
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/transactions/new',
      params: { kind: 'income' },
    });
  });

  it('shows a loading skeleton while the ledger loads', async () => {
    const pending = new Promise<FinanceResult<LedgerData>>(() => {});
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
    });
    repository.load = jest.fn(() => pending);
    const { Wrapper: AppearanceWrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
    });

    await render(
      <AppearanceWrapper>
        <LedgerProvider repository={repository}>
          <TransactionListScreen kind="expense" />
        </LedgerProvider>
      </AppearanceWrapper>
    );

    expect(screen.getByTestId('transaction-list-loading')).toBeOnTheScreen();
  });

  it('shows a translated load error and recovers after retry', async () => {
    const { renderScreen } = createLedgerWrapper({ loadError: 'read_failed' });
    await renderScreen(<TransactionListScreen kind="expense" />);

    expect(
      screen.getByText(text('finance.error.read_failed'))
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: text('common.retry') })
    );

    await waitFor(() =>
      expect(screen.getByTestId('transaction-list')).toBeOnTheScreen()
    );
  });

  it('keeps list content and shows an inline retry banner when refresh fails', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, { amount: 120000 }),
    ]);
    const { renderScreen, repository } = createLedgerWrapper({ data });
    repository.failNextLoad('read_failed');

    function RefreshHarness() {
      const { refresh } = useTransactionList({ kind: 'expense' });
      return (
        <>
          <Pressable
            testID="trigger-refresh"
            onPress={() => {
              void refresh();
            }}
          />
          <TransactionListScreen kind="expense" />
        </>
      );
    }

    await renderScreen(<RefreshHarness />);

    expect(screen.getByTestId('transaction-list')).toBeOnTheScreen();
    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('trigger-refresh'));

    await waitFor(() =>
      expect(
        within(screen.getByTestId('transaction-list-error-banner')).getByText(
          text('finance.error.read_failed')
        )
      ).toBeOnTheScreen()
    );
    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('transaction-list-retry'));
    await waitFor(() =>
      expect(
        screen.queryByTestId('transaction-list-error-banner')
      ).toBeNull()
    );
    expect(screen.getByTestId('transaction-row-tx_food')).toBeOnTheScreen();
  });

  it('refreshes the ledger through the list hook pull-to-refresh action', async () => {
    const data = withTransactions([
      expenseTransaction('tx_food', TODAY, { amount: 120000 }),
    ]);
    const { Wrapper, repository } = createLedgerWrapper({ data });
    const loadSpy = jest.spyOn(repository, 'load');
    const { result } = await renderHook(
      () => useTransactionList({ kind: 'expense' }),
      { wrapper: Wrapper }
    );
    expect(result.current.refreshing).toBe(false);

    await act(async () => {
      await result.current.refresh();
    });
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(result.current.refreshing).toBe(false);
    expect(result.current.list?.count).toBe(1);
  });
});
