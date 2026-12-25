import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import { populatedLedgerData } from '@/lib/finance/mock/fixtures';
import type { LedgerData } from '@/lib/finance/types';
import { formatCurrency, translate } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';

import { QuickAddSheet } from '../quick-add-sheet';

jest.mock('expo-symbols', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    SymbolView: (props: {
      name: { ios: string };
      testID?: string;
      style?: StyleProp<ViewStyle>;
    }) =>
      React.createElement(RN.View, {
        testID: props.testID ?? `symbol-${props.name.ios}`,
        style: props.style,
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
        ? React.createElement(
            RN.View,
            { testID: props.testID },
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

function text(key: TranslationKey): string {
  return translate(en, 'en', key);
}

function textFa(key: TranslationKey): string {
  return translate(fa, 'fa', key);
}

async function renderSheet(options?: {
  data?: LedgerData;
  visible?: boolean;
  onDismiss?: jest.Mock;
}) {
  const data = options?.data ?? populatedLedgerData;
  const harness = createLedgerWrapper({ data });
  const onDismiss = options?.onDismiss ?? jest.fn();
  const view = await harness.renderScreen(
    <QuickAddSheet visible={options?.visible ?? true} onDismiss={onDismiss} />
  );
  return { ...harness, ...view, onDismiss };
}

async function pressKeys(...keys: string[]) {
  for (const key of keys) {
    await fireEvent.press(screen.getByTestId(`quick-log-key-${key}`));
  }
}

describe('<QuickAddSheet />', () => {
  it('stays hidden while not presented and mounts a clean keypad when opened', async () => {
    const harness = createLedgerWrapper({ data: populatedLedgerData });
    const onDismiss = jest.fn();
    const view = await render(
      <harness.Wrapper>
        <QuickAddSheet visible={false} onDismiss={onDismiss} />
      </harness.Wrapper>
    );

    expect(screen.queryByTestId('quick-log-keypad')).toBeNull();

    await view.rerender(
      <harness.Wrapper>
        <QuickAddSheet visible onDismiss={onDismiss} />
      </harness.Wrapper>
    );

    expect(screen.getByTestId('quick-add-sheet')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-keypad')).toBeOnTheScreen();
    expect(screen.getByText(text('quickLog.title'))).toBeOnTheScreen();
  });

  it('assembles an amount on the keypad with leading-zero guard, backspace, and clear', async () => {
    await renderSheet();

    // LTR leaves the directional backspace icon unmirrored.
    expect(
      StyleSheet.flatten(
        screen.getByTestId('symbol-delete.left').props.style
      )?.transform
    ).toBeUndefined();

    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(0, 'en', 'toman', 'latin')
    );

    // Leading zeros are ignored before any non-zero digit.
    await pressKeys('0', '00');
    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(0, 'en', 'toman', 'latin')
    );

    await pressKeys('1', '2', '3', '00');
    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(12300, 'en', 'toman', 'latin')
    );

    await fireEvent.press(screen.getByTestId('quick-log-key-backspace'));
    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(1230, 'en', 'toman', 'latin')
    );

    await fireEvent.press(screen.getByTestId('quick-log-clear-button'));
    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(0, 'en', 'toman', 'latin')
    );
  });

  it('offers only active accounts and matching-kind active categories, sorted', async () => {
    await renderSheet();

    expect(screen.getByTestId('quick-log-account-acct_cash')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-account-acct_bank')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-account-acct_card')).toBeOnTheScreen();
    expect(screen.queryByTestId('quick-log-account-acct_old')).toBeNull();

    // Expense categories exist; income categories and archived ones do not.
    expect(screen.getByTestId('quick-log-category-expense:food')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-category-cat_books')).toBeOnTheScreen();
    expect(screen.queryByTestId('quick-log-category-cat_old')).toBeNull();
    expect(screen.queryByTestId('quick-log-category-income:salary')).toBeNull();

    await fireEvent.press(screen.getByTestId('quick-log-type-income'));
    expect(screen.getByTestId('quick-log-category-income:salary')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-category-cat_side')).toBeOnTheScreen();
    expect(screen.queryByTestId('quick-log-category-expense:food')).toBeNull();
    expect(screen.queryByTestId('quick-log-category-cat_old')).toBeNull();
  });

  it('validates amount, account, and category locally and clears errors as fields change', async () => {
    const { repository } = await renderSheet();
    const before = repository.getStored()!.transactions.length;

    await fireEvent.press(screen.getByTestId('quick-log-save-button'));
    expect(screen.getByTestId('quick-log-amount-error')).toHaveTextContent(
      text('quickLog.amountRequired')
    );
    expect(screen.getByTestId('quick-log-account-error')).toHaveTextContent(
      text('quickLog.accountRequired')
    );
    expect(screen.getByTestId('quick-log-category-error')).toHaveTextContent(
      text('quickLog.categoryRequired')
    );
    expect(repository.getStored()!.transactions).toHaveLength(before);

    await pressKeys('5');
    expect(screen.queryByTestId('quick-log-amount-error')).toBeNull();

    await fireEvent.press(screen.getByTestId('quick-log-account-acct_cash'));
    expect(screen.queryByTestId('quick-log-account-error')).toBeNull();

    await fireEvent.press(screen.getByTestId('quick-log-category-expense:food'));
    expect(screen.queryByTestId('quick-log-category-error')).toBeNull();

    expect(repository.getStored()!.transactions).toHaveLength(before);
  });

  it('saves a quick expense with keypad amount, account, category, and note', async () => {
    const { repository, onDismiss } = await renderSheet();
    const beforeIds = new Set(
      repository.getStored()!.transactions.map((transaction) => transaction.id)
    );

    await pressKeys('1', '2', '3', '00');
    await fireEvent.press(screen.getByTestId('quick-log-account-acct_cash'));
    await fireEvent.press(screen.getByTestId('quick-log-category-expense:food'));
    await fireEvent.changeText(
      screen.getByTestId('quick-log-note-input'),
      'Team lunch'
    );

    await fireEvent.press(screen.getByTestId('quick-log-save-button'));

    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const saved = repository
      .getStored()!
      .transactions.filter((transaction) => !beforeIds.has(transaction.id));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      type: 'expense',
      amount: 12300,
      accountId: 'acct_cash',
      categoryId: 'expense:food',
      note: 'Team lunch',
    });
    expect(
      await screen.findByText(text('transactions.form.savedExpense'))
    ).toBeOnTheScreen();
  });

  it('saves a quick income under an income category', async () => {
    const { repository, onDismiss } = await renderSheet();
    const beforeIds = new Set(
      repository.getStored()!.transactions.map((transaction) => transaction.id)
    );

    await fireEvent.press(screen.getByTestId('quick-log-type-income'));
    await pressKeys('5', '0', '0');
    await fireEvent.press(screen.getByTestId('quick-log-account-acct_bank'));
    await fireEvent.press(screen.getByTestId('quick-log-category-income:salary'));

    await fireEvent.press(screen.getByTestId('quick-log-save-button'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const saved = repository
      .getStored()!
      .transactions.filter((transaction) => !beforeIds.has(transaction.id));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      type: 'income',
      amount: 500,
      accountId: 'acct_bank',
      categoryId: 'income:salary',
    });
    expect(
      await screen.findByText(text('transactions.form.savedIncome'))
    ).toBeOnTheScreen();
  });

  it('switches to transfer mode with from/to chips, hides categories, and validates destination', async () => {
    const { repository, onDismiss } = await renderSheet();
    const beforeIds = new Set(
      repository.getStored()!.transactions.map((transaction) => transaction.id)
    );

    await fireEvent.press(screen.getByTestId('quick-log-type-transfer'));
    expect(screen.queryByTestId('quick-log-category-grid')).toBeNull();
    expect(screen.getByTestId('quick-log-account-chips')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-to-account-chips')).toBeOnTheScreen();

    await pressKeys('2', '0', '0');
    await fireEvent.press(screen.getByTestId('quick-log-account-acct_cash'));

    await fireEvent.press(screen.getByTestId('quick-log-save-button'));
    expect(screen.getByTestId('quick-log-to-account-error')).toHaveTextContent(
      text('quickLog.toAccountRequired')
    );
    expect(onDismiss).not.toHaveBeenCalled();

    // Same source and destination is rejected by the shared form schema.
    await fireEvent.press(screen.getByTestId('quick-log-to-account-acct_cash'));
    await fireEvent.press(screen.getByTestId('quick-log-save-button'));
    await waitFor(() =>
      expect(screen.getByTestId('quick-log-to-account-error')).toHaveTextContent(
        text('finance.error.transaction_transfer_same_account')
      )
    );
    expect(onDismiss).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('quick-log-to-account-acct_bank'));
    await fireEvent.press(screen.getByTestId('quick-log-save-button'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const legs = repository
      .getStored()!
      .transactions.filter((transaction) => !beforeIds.has(transaction.id));
    expect(legs).toHaveLength(2);
    expect(legs.every((leg) => leg.type === 'transfer')).toBe(true);
    if (legs[0].type === 'transfer' && legs[1].type === 'transfer') {
      expect(legs[0].transferId).toBe(legs[1].transferId);
      expect(legs[0].amount).toBe(200);
      expect(legs[1].amount).toBe(200);
    }
    const byDirection = new Map(
      legs.map((leg) =>
        leg.type === 'transfer' ? [leg.direction, leg.accountId] : ['', '']
      )
    );
    expect(byDirection.get('out')).toBe('acct_cash');
    expect(byDirection.get('in')).toBe('acct_bank');
    expect(
      await screen.findByText(text('transactions.form.savedTransfer'))
    ).toBeOnTheScreen();
  });

  it('keeps the sheet open and reports a repository failure', async () => {
    const { repository, onDismiss } = await renderSheet();
    repository.failNextMutation('write_failed');
    const before = JSON.stringify(repository.getStored());

    await pressKeys('9', '0');
    await fireEvent.press(screen.getByTestId('quick-log-account-acct_cash'));
    await fireEvent.press(screen.getByTestId('quick-log-category-expense:food'));

    await fireEvent.press(screen.getByTestId('quick-log-save-button'));
    await waitFor(() =>
      expect(screen.getByTestId('quick-log-form-error')).toHaveTextContent(
        text('finance.error.write_failed')
      )
    );
    expect(onDismiss).not.toHaveBeenCalled();
    expect(JSON.stringify(repository.getStored())).toBe(before);
    expect(screen.getByTestId('quick-log-save-button').props.accessibilityState).toMatchObject({
      disabled: false,
      busy: false,
    });
  });

  it('shows the empty state when there are no active accounts', async () => {
    const noAccounts: LedgerData = {
      ...populatedLedgerData,
      accounts: populatedLedgerData.accounts.map((account) => ({
        ...account,
        archived: true,
      })),
    };
    await renderSheet({ data: noAccounts });

    expect(
      screen.getByText(text('transactions.form.noAccountsTitle'))
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('quick-log-keypad')).toBeNull();
  });

  it('shows no category tiles and blocks save when the kind has no categories', async () => {
    const noExpenseCategories: LedgerData = {
      ...populatedLedgerData,
      categories: populatedLedgerData.categories.filter(
        (category) => category.kind !== 'expense'
      ),
    };
    const { repository, onDismiss } = await renderSheet({
      data: noExpenseCategories,
    });
    const before = repository.getStored()!.transactions.length;

    expect(screen.getByText(text('quickLog.noCategories'))).toBeOnTheScreen();
    await pressKeys('1', '0');
    await fireEvent.press(screen.getByTestId('quick-log-account-acct_cash'));
    await fireEvent.press(screen.getByTestId('quick-log-save-button'));

    expect(screen.getByTestId('quick-log-category-error')).toHaveTextContent(
      text('quickLog.categoryRequired')
    );
    expect(repository.getStored()!.transactions).toHaveLength(before);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('formats Persian RTL labels, digits, and Rial display and mirrors the backspace icon', async () => {
    const faData: LedgerData = {
      ...populatedLedgerData,
      ledger: { ...populatedLedgerData.ledger, calendar: 'jalali' },
      settings: {
        ...populatedLedgerData.settings,
        language: 'fa',
        digits: 'persian',
        currencyDisplay: 'rial',
      },
    };
    await renderSheet({ data: faData });

    const title = screen.getByText(textFa('quickLog.title'));
    expect(StyleSheet.flatten(title.props.style)).toMatchObject({
      writingDirection: 'rtl',
      textAlign: 'start',
    });
    expect(screen.getByText(textFa('quickLog.amount'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('common.expense'))).toBeOnTheScreen();

    // Keypad labels use the Persian digit preference independently of the key.
    expect(screen.getByTestId('quick-log-key-1').props.accessibilityLabel).toBe('۱');
    expect(screen.getByTestId('quick-log-key-00').props.accessibilityLabel).toBe('۰۰');
    expect(
      screen.getByTestId('quick-log-key-backspace').props.accessibilityLabel
    ).toBe(textFa('quickLog.keypad.backspace'));

    await pressKeys('1', '2', '3');
    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(123, 'fa', 'rial', 'persian')
    );

    const backspaceIcon = screen.getByTestId('symbol-delete.left');
    expect(StyleSheet.flatten(backspaceIcon.props.style)).toMatchObject({
      transform: [{ scaleX: -1 }],
    });
  });

  it('supports Latin digits while in Persian copy', async () => {
    const faLatinDigits: LedgerData = {
      ...populatedLedgerData,
      settings: {
        ...populatedLedgerData.settings,
        language: 'fa',
        digits: 'latin',
      },
    };
    await renderSheet({ data: faLatinDigits });

    expect(screen.getByText(textFa('quickLog.title'))).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-key-1').props.accessibilityLabel).toBe('1');
    await pressKeys('4', '2');
    expect(screen.getByTestId('quick-log-amount-display')).toHaveTextContent(
      formatCurrency(42, 'fa', 'toman', 'latin')
    );
  });
});