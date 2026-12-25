import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAppearance } from '@/lib/appearance/appearance-context';
import { AccountDetailScreen } from '@/features/accounts/screens/account-detail-screen';
import { AccountsScreen } from '@/features/accounts/screens/accounts-screen';
import {
  formatDate,
  formatNumber,
  getCurrencyLabel,
  toDisplayAmount,
  translate,
  useI18n,
} from '@/lib/i18n';
import type {
  Locale,
  TranslationKey,
  TranslationParams,
} from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import {
  emptyLedgerData,
  longTextLedgerData,
  populatedLedgerData,
  rtlLedgerData,
} from '@/lib/finance/mock/fixtures';
import type { AccountInput, LedgerData } from '@/lib/finance/types';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
  },
}));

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
      children?: import('react').ReactNode;
    }) =>
      props.isPresented
        ? React.createElement(RN.View, { testID: props.testID }, props.children)
        : null,
    RNHostView: (props: {
      children?: import('react').ReactNode;
    }) => React.createElement(RN.View, null, props.children),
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

function DirectionProbe() {
  const { direction, locale } = useI18n();
  const appearance = useAppearance();
  return (
    <View
      testID="direction-probe"
      accessibilityLabel={`${locale}-${direction}-${
        appearance.isRtl ? 'rtl' : 'ltr'
      }-${appearance.fontScale}`}
    />
  );
}

function formatAmountForLocale(
  amount: number,
  locale: Locale,
  display: 'toman' | 'rial'
): string {
  return `${formatNumber(toDisplayAmount(amount, display), locale)} ${getCurrencyLabel(
    locale,
    display
  )}`;
}

describe('<AccountsScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('AC-3: renders active and archived accounts, active-only total, and a distinct negative balance cue', async () => {
    const { renderScreen } = createLedgerWrapper();
    await renderScreen(<AccountsScreen />);

    const active = screen.getByTestId('accounts-active-section');
    expect(within(active).getByTestId('account-row-acct_cash')).toBeOnTheScreen();
    expect(within(active).getByTestId('account-row-acct_bank')).toBeOnTheScreen();
    expect(within(active).getByTestId('account-row-acct_card')).toBeOnTheScreen();
    expect(within(active).queryByTestId('account-row-acct_old')).toBeNull();

    const archived = screen.getByTestId('accounts-archived-section');
    expect(within(archived).getByTestId('account-row-acct_old')).toBeOnTheScreen();
    expect(
      within(within(archived).getByTestId('account-row-acct_old')).getByText(
        text('accounts.archivedBadge')
      )
    ).toBeOnTheScreen();

    const archivedToggle = within(archived).getByTestId(
      'accounts-archived-toggle'
    );
    expect(archivedToggle.props.accessibilityState).toMatchObject({
      expanded: true,
    });
    expect(archivedToggle.props.className).toContain('min-h-11');
    expect(archivedToggle.props.className).toContain('min-w-11');
    await fireEvent.press(archivedToggle);
    expect(
      screen.getByTestId('accounts-archived-toggle').props.accessibilityState
    ).toMatchObject({
      expanded: false,
    });
    expect(
      within(screen.getByTestId('accounts-archived-section')).queryByTestId(
        'account-row-acct_old'
      )
    ).toBeNull();
    await fireEvent.press(screen.getByTestId('accounts-archived-toggle'));
    expect(
      within(screen.getByTestId('accounts-archived-section')).getByTestId(
        'account-row-acct_old'
      )
    ).toBeOnTheScreen();

    // 560,000 + 2,055,000 − 250,000 = 2,365,000; archived 160,000 excluded.
    expect(screen.getByTestId('accounts-total-balance').props.accessibilityLabel).toBe(
      '2,365,000 Toman'
    );

    const negativeRow = screen.getByTestId('account-row-acct_card');
    const negativeBalance = within(negativeRow).getByTestId(
      'account-balance-acct_card'
    );
    expect(negativeBalance.props.accessibilityLabel).toBe(
      `Negative balance \u2212250,000 Toman`
    );
    expect(
      within(negativeRow).getByTestId('account-balance-acct_card-negative-marker')
    ).toHaveTextContent(text('accounts.negativeBalance'));
    expect(
      within(negativeRow).getByTestId('account-balance-acct_card-warning-icon')
    ).toBeOnTheScreen();

    const positiveRow = screen.getByTestId('account-row-acct_cash');
    expect(
      within(positiveRow).queryByTestId('account-balance-acct_cash-negative-marker')
    ).toBeNull();

    await fireEvent.press(screen.getByTestId('account-row-acct_cash'));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/accounts/[id]',
      params: { id: 'acct_cash' },
    });
  });

  it('AC-3: renders an error-safe empty state with an add-account action', async () => {
    const data: LedgerData = { ...emptyLedgerData, accounts: [] };
    const { renderScreen } = createLedgerWrapper({ data });
    await renderScreen(<AccountsScreen />);

    expect(screen.getByText(text('accounts.emptyTitle'))).toBeOnTheScreen();
    expect(screen.getByText(text('accounts.emptyBody'))).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', { name: text('accounts.add') })
    );
    expect(screen.getByTestId('account-form-sheet')).toBeOnTheScreen();
    expect(screen.getByLabelText(text('accounts.form.nameLabel'))).toBeOnTheScreen();
  });

  it('shows a translated load error and recovers when retry succeeds', async () => {
    const { renderScreen } = createLedgerWrapper({ loadError: 'read_failed' });
    await renderScreen(<AccountsScreen />);

    expect(
      screen.getByText(text('finance.error.read_failed'))
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: text('common.retry') })
    );

    await waitFor(() =>
      expect(screen.getByTestId('accounts-add-button')).toBeOnTheScreen()
    );
  });

  it('AC-1/AC-4: validates the add form inline and saves a trimmed negative opening balance in Persian digits', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<AccountsScreen />);

    await fireEvent.press(screen.getByTestId('accounts-add-button'));
    expect(screen.getByTestId('account-form-sheet')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('account-save-button'));
    await waitFor(() => {
      expect(
        screen.getByText(text('finance.error.account_name_required'))
      ).toBeOnTheScreen();
      expect(
        screen.getByText(text('finance.error.opening_balance_required'))
      ).toBeOnTheScreen();
    });
    expect(repository.getStored()?.accounts).toHaveLength(4);

    await fireEvent.changeText(
      screen.getByTestId('account-name-input'),
      'a'.repeat(61)
    );
    expect(
      screen.getByText(text('finance.error.account_name_too_long'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('account-opening-balance-input'),
      '12.5'
    );
    expect(
      screen.getByText(text('finance.error.opening_balance_invalid'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('account-name-input'),
      '  Wallet  '
    );
    await fireEvent.changeText(
      screen.getByTestId('account-opening-balance-input'),
      '\u2212\u06F1\u06F2\u06F3\u066C\u06F4\u06F5\u06F0'
    );
    await fireEvent.press(screen.getByTestId('account-type-bank'));

    expect(
      screen.queryByText(text('finance.error.account_name_too_long'))
    ).toBeNull();
    expect(
      screen.queryByText(text('finance.error.opening_balance_invalid'))
    ).toBeNull();

    await fireEvent.press(screen.getByTestId('account-save-button'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.accounts.find((item) => item.id === 'acct_mock_1')
      ).toEqual(
        expect.objectContaining({
          id: 'acct_mock_1',
          name: 'Wallet',
          type: 'bank',
          openingBalance: -123450,
          archived: false,
        })
      )
    );

    await waitFor(() =>
      expect(screen.getByTestId('account-row-acct_mock_1')).toBeOnTheScreen()
    );
    expect(
      screen.getByTestId('account-balance-acct_mock_1-negative-marker')
    ).toHaveTextContent(text('accounts.negativeBalance'));
    expect(screen.queryByTestId('account-name-input')).toBeNull();
    expect(screen.getByText(text('accounts.saved'))).toBeOnTheScreen();
  });

  it('AC-1: blocks a double submit while the save is pending', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    const originalSave = repository.saveAccount.bind(repository);
    const calls: AccountInput[] = [];
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    repository.saveAccount = async (input) => {
      calls.push(input);
      await gate;
      return originalSave(input);
    };

    await renderScreen(<AccountsScreen />);
    await fireEvent.press(screen.getByTestId('accounts-add-button'));
    await fireEvent.changeText(
      screen.getByTestId('account-name-input'),
      'Pending'
    );
    await fireEvent.changeText(
      screen.getByTestId('account-opening-balance-input'),
      '1000'
    );

    await fireEvent.press(screen.getByTestId('account-save-button'));
    expect(calls).toHaveLength(1);
    expect(
      screen.getByTestId('account-save-button').props.accessibilityState
    ).toMatchObject({ disabled: true, busy: true });

    await fireEvent.press(screen.getByTestId('account-save-button'));
    expect(calls).toHaveLength(1);

    await act(async () => {
      release();
      await gate;
    });
    await waitFor(() =>
      expect(
        repository.getStored()?.accounts.some((item) => item.name === 'Pending')
      ).toBe(true)
    );
  });

  it('AC-1: a failed write keeps the data unchanged and shows the translated error', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    repository.failNextMutation('write_failed');
    await renderScreen(<AccountsScreen />);

    await fireEvent.press(screen.getByTestId('accounts-add-button'));
    await fireEvent.changeText(
      screen.getByTestId('account-name-input'),
      'Should fail'
    );
    await fireEvent.changeText(
      screen.getByTestId('account-opening-balance-input'),
      '5000'
    );
    await fireEvent.press(screen.getByTestId('account-save-button'));

    await waitFor(() =>
      expect(
        screen.getByTestId('account-form-error')
      ).toHaveTextContent(text('finance.error.write_failed'))
    );
    expect(repository.getStored()?.accounts).toHaveLength(4);
    expect(screen.queryByTestId('account-row-acct_mock_1')).toBeNull();
    expect(screen.getByTestId('account-name-input')).toBeOnTheScreen();
  });
});

describe('<AccountDetailScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('AC-4: locks the opening balance and explains why once transactions exist', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<AccountDetailScreen accountId="acct_cash" />);

    expect(screen.getByTestId('opening-balance-lock')).toBeOnTheScreen();
    expect(screen.getByTestId('opening-balance-hint')).toHaveTextContent(
      text('accounts.form.openingBalanceLocked')
    );

    await fireEvent.press(screen.getByTestId('account-action-edit'));
    expect(screen.getByTestId('account-edit-sheet')).toBeOnTheScreen();
    const balanceInput = screen.getByTestId('account-opening-balance-input');
    expect(balanceInput.props.editable).toBe(false);
    expect(balanceInput.props.value).toBe('500000');

    await fireEvent.changeText(
      screen.getByTestId('account-name-input'),
      '  Cash wallet  '
    );
    await fireEvent.press(screen.getByTestId('account-save-button'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.accounts.find((item) => item.id === 'acct_cash')
      ).toEqual(
        expect.objectContaining({
          name: 'Cash wallet',
          openingBalance: 500000,
        })
      )
    );
    await waitFor(() =>
      expect(screen.queryByTestId('account-edit-sheet')).toBeNull()
    );
    expect(screen.getByTestId('account-detail-name')).toHaveTextContent(
      'Cash wallet'
    );
  });

  it('AC-4: edits the opening balance with Persian digits while the account has no transactions', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<AccountDetailScreen accountId="acct_card" />);

    expect(screen.queryByTestId('opening-balance-lock')).toBeNull();
    expect(screen.getByTestId('opening-balance-hint')).toHaveTextContent(
      text('accounts.form.openingBalanceHint')
    );
    expect(
      screen.getByTestId('account-detail-balance-negative-marker')
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('account-action-edit'));
    const balanceInput = screen.getByTestId('account-opening-balance-input');
    expect(balanceInput.props.editable).toBe(true);
    expect(balanceInput.props.value).toBe('-250000');

    await fireEvent.changeText(
      balanceInput,
      '\u2212\u06F3\u06F0\u06F0\u066C\u06F0\u06F0\u06F0'
    );
    await fireEvent.press(screen.getByTestId('account-save-button'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.accounts.find((item) => item.id === 'acct_card')
      ).toEqual(expect.objectContaining({ openingBalance: -300000 }))
    );
    await waitFor(() =>
      expect(
        screen.getByTestId('account-detail-balance').props.accessibilityLabel
      ).toContain('300,000 Toman')
    );
  });

  it('AC-5: deletes an eligible empty account and hides delete when transactions exist', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<AccountDetailScreen accountId="acct_card" />);

    await fireEvent.press(screen.getByTestId('account-action-delete'));
    expect(screen.getByTestId('account-delete-sheet')).toBeOnTheScreen();
    expect(screen.getByText(text('accounts.delete.confirmMessage'))).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('account-delete-confirm'));
    await waitFor(() =>
      expect(
        repository.getStored()?.accounts.some((item) => item.id === 'acct_card')
      ).toBe(false)
    );
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('AC-5: hides delete when transactions exist and shows the translated error when archiving the last active account', async () => {
    const first = createLedgerWrapper();
    const firstRender = await first.renderScreen(
      <AccountDetailScreen accountId="acct_cash" />
    );
    expect(screen.queryByTestId('account-action-delete')).toBeNull();
    expect(screen.getByTestId('account-action-archive')).toBeOnTheScreen();
    await firstRender.unmount();

    const lastActive = createLedgerWrapper({ data: emptyLedgerData });
    await lastActive.renderScreen(
      <AccountDetailScreen accountId="acct_main" />
    );
    await fireEvent.press(screen.getByTestId('account-action-archive'));
    await fireEvent.press(screen.getByTestId('account-archive-confirm'));

    await waitFor(() =>
      expect(screen.getByTestId('account-archive-error')).toHaveTextContent(
        text('finance.error.last_active_account')
      )
    );
    expect(
      lastActive.repository
        .getStored()
        ?.accounts.find((item) => item.id === 'acct_main')?.archived
    ).toBe(false);
  });

  it('AC-6: lists bound active rules/jobs, archives and pauses/deactivates them, and does not resume on unarchive', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<AccountDetailScreen accountId="acct_cash" />);

    await fireEvent.press(screen.getByTestId('account-action-archive'));
    expect(screen.getByTestId('account-archive-sheet')).toBeOnTheScreen();
    expect(screen.getByTestId('account-archive-bound-rules')).toHaveTextContent(
      text('accounts.archive.boundRules', { items: 'Rent, Laptop loan' })
    );
    expect(screen.getByTestId('account-archive-bound-jobs')).toHaveTextContent(
      text('accounts.archive.boundJobs', { items: 'Tutoring' })
    );
    expect(screen.queryByText(/Old membership/)).toBeNull();
    expect(screen.queryByText(/Finished bill/)).toBeNull();

    await fireEvent.press(screen.getByTestId('account-archive-cancel'));
    await waitFor(() =>
      expect(screen.queryByTestId('account-archive-sheet')).toBeNull()
    );
    expect(
      repository
        .getStored()
        ?.accounts.find((item) => item.id === 'acct_cash')?.archived
    ).toBe(false);

    await fireEvent.press(screen.getByTestId('account-action-archive'));
    await fireEvent.press(screen.getByTestId('account-archive-confirm'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.accounts.find((item) => item.id === 'acct_cash')?.archived
      ).toBe(true)
    );
    const archivedData = repository.getStored();
    expect(
      archivedData?.recurringRules.find((item) => item.id === 'rule_bill_cash')
        ?.paused
    ).toBe(true);
    expect(
      archivedData?.recurringRules.find((item) => item.id === 'rule_debt_pay')
        ?.paused
    ).toBe(true);
    expect(
      archivedData?.recurringRules.find((item) => item.id === 'rule_completed')
        ?.paused
    ).toBe(false);
    expect(
      archivedData?.jobs.find((item) => item.id === 'job_hourly')?.active
    ).toBe(false);

    await waitFor(() =>
      expect(screen.getByText(text('accounts.archive.done'))).toBeOnTheScreen()
    );
    expect(screen.getByTestId('account-action-unarchive')).toBeOnTheScreen();
    expect(screen.queryByTestId('account-action-archive')).toBeNull();

    await fireEvent.press(screen.getByTestId('account-action-unarchive'));
    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.accounts.find((item) => item.id === 'acct_cash')?.archived
      ).toBe(false)
    );
    const unarchivedData = repository.getStored();
    expect(
      unarchivedData?.recurringRules.find((item) => item.id === 'rule_bill_cash')
        ?.paused
    ).toBe(true);
    expect(
      unarchivedData?.recurringRules.find((item) => item.id === 'rule_debt_pay')
        ?.paused
    ).toBe(true);
    expect(
      unarchivedData?.jobs.find((item) => item.id === 'job_hourly')?.active
    ).toBe(false);
    await waitFor(() =>
      expect(
        screen.getByText(text('accounts.unarchive.done'))
      ).toBeOnTheScreen()
    );
    expect(screen.getByTestId('account-action-archive')).toBeOnTheScreen();
  });

  it('AC-9: groups history by date descending and marks transactions using archived categories', async () => {
    const { renderScreen } = createLedgerWrapper();
    await renderScreen(<AccountDetailScreen accountId="acct_cash" />);

    const dateHeaders = screen.getAllByTestId(/^account-history-date-/);
    expect(dateHeaders.map((node) => node.props.testID)).toEqual([
      'account-history-date-2026-02-10',
      'account-history-date-2026-01-10',
      'account-history-date-2026-01-08',
      'account-history-date-2026-01-07',
      'account-history-date-2026-01-05',
      'account-history-date-2026-01-04',
      'account-history-date-2026-01-03',
    ]);
    expect(
      screen.getByTestId('account-history-date-2026-02-10')
    ).toHaveTextContent(formatDate('2026-02-10', 'en', 'gregorian'));

    const archivedCategoryRow = screen.getByTestId(
      'account-transaction-txn_old_category'
    );
    expect(
      within(archivedCategoryRow).getByText("Old hobby")
    ).toBeOnTheScreen();
    expect(
      within(archivedCategoryRow).getByText(text('categories.archivedBadge'))
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('account-transaction-txn_food')).getByText(
        'Food'
      )
    ).toBeOnTheScreen();
    expect(
      within(
        screen.getByTestId('account-transaction-txn_transfer_out')
      ).getByText(text('accounts.history.transferOut'))
    ).toBeOnTheScreen();
  });

  it('AC-6: unarchives from the detail screen and shows the translated not-found error for a missing account', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    const view = await renderScreen(
      <AccountDetailScreen accountId="acct_old" />
    );

    expect(screen.getByTestId('account-action-unarchive')).toBeOnTheScreen();
    expect(screen.queryByTestId('account-action-delete')).toBeNull();
    await fireEvent.press(screen.getByTestId('account-action-unarchive'));
    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.accounts.find((item) => item.id === 'acct_old')?.archived
      ).toBe(false)
    );
    await view.unmount();

    await renderScreen(<AccountDetailScreen accountId="acct_missing" />);
    expect(
      screen.getByText(text('finance.error.account_not_found'))
    ).toBeOnTheScreen();
  });

  it('AC-4: adjusting an account balance is explicitly deferred with a disabled action', async () => {
    const { renderScreen } = createLedgerWrapper();
    await renderScreen(<AccountDetailScreen accountId="acct_cash" />);

    const adjustment = screen.getByTestId('account-action-adjustment');
    expect(adjustment.props.accessibilityState).toMatchObject({
      disabled: true,
    });
    expect(
      screen.getByText(text('accounts.adjustment.unavailable'))
    ).toBeOnTheScreen();
  });
});

describe('Accounts feature localization and accessibility (AC-10)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('AC-10: renders English LTR copy, long names and large-scale typography', async () => {
    const { renderScreen } = createLedgerWrapper({
      data: populatedLedgerData,
      settings: {
        language: 'en',
        theme: 'light',
        fontScale: 'medium',
        currencyDisplay: 'toman',
      },
    });
    const view = await renderScreen(
      <>
        <AccountsScreen />
        <DirectionProbe />
      </>
    );

    expect(screen.getByTestId('direction-probe').props.accessibilityLabel).toBe(
      'en-ltr-ltr-medium'
    );
    expect(screen.getByText(text('accounts.totalBalance'))).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: text('accounts.add') })
    ).toBeOnTheScreen();
    await view.unmount();

    const rtl = createLedgerWrapper({ data: rtlLedgerData });
    const rtlList = await rtl.renderScreen(
      <>
        <AccountsScreen />
        <DirectionProbe />
      </>
    );

    expect(screen.getByTestId('direction-probe').props.accessibilityLabel).toBe(
      'fa-rtl-rtl-large'
    );
    expect(screen.queryByText(text('accounts.totalBalance'))).toBeNull();
    expect(screen.getByText(textFa('accounts.totalBalance'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('accounts.activeSection'))).toBeOnTheScreen();
    expect(screen.getByText('کیف پول نقدی')).toBeOnTheScreen();
    expect(screen.getByText('حساب بانکی')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: textFa('accounts.add') })
    ).toBeOnTheScreen();

    // 2,500,000 − 350,000 + 12,000,000 + 1,500,000 = 15,650,000 Toman,
    // shown ×10 as Rial for the fa/rial fixture.
    expect(
      screen.getByTestId('accounts-total-balance').props.accessibilityLabel
    ).toBe(formatAmountForLocale(15650000, 'fa', 'rial'));
    await rtlList.unmount();

    const rtlDetail = await rtl.renderScreen(
      <>
        <AccountDetailScreen accountId="acct_rtl_cash" />
        <DirectionProbe />
      </>
    );
    expect(screen.getByTestId('direction-probe').props.accessibilityLabel).toBe(
      'fa-rtl-rtl-large'
    );
    const titleMetrics = StyleSheet.flatten(
      screen.getByTestId('account-detail-name').props.style
    );
    expect(titleMetrics).toMatchObject({ fontSize: 27.6, lineHeight: 39.1 });
    expect(
      screen.getByTestId('account-history-date-2026-01-03')
    ).toHaveTextContent(formatDate('2026-01-03', 'fa', 'jalali'));
    await rtlDetail.unmount();
  });

  it('AC-10: renders the Persian account form with translated labels, Persian inputs and accessible controls', async () => {
    const { renderScreen } = createLedgerWrapper({ data: rtlLedgerData });
    await renderScreen(
      <>
        <AccountsScreen />
        <DirectionProbe />
      </>
    );

    expect(screen.getByTestId('direction-probe').props.accessibilityLabel).toBe(
      'fa-rtl-rtl-large'
    );
    await fireEvent.press(screen.getByTestId('accounts-add-button'));

    expect(
      screen.getByLabelText(textFa('accounts.form.nameLabel'))
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText(textFa('accounts.form.openingBalanceLabel'))
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('account-type-control')).getByText(
        textFa('accounts.type.cash')
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('account-type-control')).getByText(
        textFa('accounts.type.bank')
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('account-type-control')).getByText(
        textFa('accounts.type.card')
      )
    ).toBeOnTheScreen();
    expect(screen.getByText(textFa('accounts.form.openingBalanceHint'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('common.toman'))).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: textFa('common.save') })
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: textFa('common.cancel') })
    ).toBeOnTheScreen();
    expect(screen.queryByText(text('accounts.form.nameLabel'))).toBeNull();
  });

  it('AC-10: keeps 44 pt touch targets, scaled wrapping text, and flexible widths for narrow layouts', async () => {
    const { renderScreen } = createLedgerWrapper({ data: longTextLedgerData });
    await renderScreen(<AccountsScreen />);

    const root = screen.getByTestId('accounts-screen');
    expect(root.props.className).toContain('flex-1');
    expect(root.props.className).not.toMatch(/\bw-\[/);

    const addButton = screen.getByTestId('accounts-add-button');
    expect(addButton.props.className).toContain('min-h-11');
    expect(addButton.props.className).not.toMatch(/\bw-\[/);

    // Row targets are at least 56 pt and never pin a fixed width.
    const row = screen.getByTestId('account-row-acct_long');
    expect(row.props.className).toContain('min-h-14');
    expect(row.props.className).toContain('flex-row');
    expect(row.props.className).not.toMatch(/\bw-\[/);

    // Long names wrap instead of clipping and still compose OS font scaling
    // (the large app font scale is already reflected in the metrics).
    const longName = longTextLedgerData.accounts[0]?.name ?? '';
    const nameText = screen.getByText(longName);
    expect(nameText.props.numberOfLines).toBeUndefined();
    expect(nameText.props.allowFontScaling).not.toBe(false);
    // Row titles use the 15/22 `row-title` role (×1.15 large font scale).
    expect(StyleSheet.flatten(nameText.props.style)).toMatchObject({
      fontSize: 17.25,
      lineHeight: 25.3,
    });

    await fireEvent.press(addButton);
    expect(screen.getByTestId('account-type-control').props.className).toContain(
      'flex-row'
    );
    for (const type of ['cash', 'bank', 'card']) {
      const tab = screen.getByTestId(`account-type-${type}`);
      expect(tab.props.className).toContain('min-h-11');
      expect(tab.props.className).toContain('flex-1');
    }
    expect(
      screen.getByTestId('account-save-button').props.className
    ).toContain('min-h-11');
    expect(
      screen.getByTestId('account-cancel-button').props.className
    ).toContain('min-h-11');

    const nameInput = screen.getByTestId('account-name-input');
    expect(nameInput.props.allowFontScaling).not.toBe(false);
    expect(StyleSheet.flatten(nameInput.props.style)).toMatchObject({
      fontSize: 18.4,
      lineHeight: 29.9,
    });
    const amountInput = screen.getByTestId('account-opening-balance-input');
    expect(amountInput.props.allowFontScaling).not.toBe(false);
    expect(StyleSheet.flatten(amountInput.props.style)).toMatchObject({
      fontSize: 27.6,
      lineHeight: 39.1,
    });
    expect(screen.queryByText(/accounts\.[a-zA-Z.]+/)).toBeNull();
  });
});
