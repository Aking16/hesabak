import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { ComponentProps, ReactElement } from 'react';
import { Platform, StyleSheet } from 'react-native';

import NewTransactionRoute from '@/app/transactions/new';
import { ToastProvider } from '@/components/ui/toast';
import { TransactionForm } from '@/features/transactions/components/transaction-form';
import {
  DeleteTransactionSheet,
  getTransactionDeleteMessageKey,
} from '@/features/transactions/components/delete-transaction-sheet';
import {
  getTransactionEditAllowances,
  useTransactionForm,
} from '@/features/transactions/hooks/use-transaction-form';
import { TransactionFormScreen } from '@/features/transactions/screens/transaction-form-screen';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import {
  addPeriods,
  toCalendarDate,
  todayDateString,
} from '@/lib/finance/calendar';
import { LedgerProvider } from '@/lib/finance/ledger-context';
import { createMockFinanceRepository } from '@/lib/finance/mock/finance-repository.mock';
import {
  FIXTURE_TIMESTAMP,
  populatedLedgerData,
} from '@/lib/finance/mock/fixtures';
import type {
  CreateTransactionInput,
  DateString,
  ExpenseTransaction,
  FinanceResult,
  IncomeTransaction,
  LedgerData,
  Transaction,
  TransferLegTransaction,
} from '@/lib/finance/types';
import { formatDate, translate } from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import type { TransactionInputType } from '@/lib/finance/schemas';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
  },
  useLocalSearchParams: jest.fn(() => ({})),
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

  type MockPickerItemProps = {
    label: string;
    value: string | number;
    __onValueChange?: (value: string | number) => void;
    __pickerTestID?: string;
  };

  function Host(props: { children?: import('react').ReactNode }) {
    return React.createElement(RN.View, { testID: 'expo-ui-host' }, props.children);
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
        ? React.createElement(RN.View, { testID: props.testID }, props.children)
        : null,
    RNHostView: (props: { children?: import('react').ReactNode }) =>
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

const TODAY = todayDateString();
const ORIGINAL_PLATFORM_OS = Platform.OS;
const TRANSFER_OUT = populatedLedgerData.transactions.find(
  (item): item is TransferLegTransaction => item.id === 'txn_transfer_out'
)!;
const TRANSFER_IN = populatedLedgerData.transactions.find(
  (item): item is TransferLegTransaction => item.id === 'txn_transfer_in'
)!;
const FOOD_EXPENSE = populatedLedgerData.transactions.find(
  (item): item is ExpenseTransaction => item.id === 'txn_food'
)!;
const HOURLY_INCOME = populatedLedgerData.transactions.find(
  (item): item is IncomeTransaction => item.id === 'txn_hourly'
)!;

function setPlatformOS(os: string) {
  (Platform as unknown as { OS: string }).OS = os;
}

function okSubmit() {
  const onSubmit = jest.fn(
    async (_input: CreateTransactionInput): Promise<FinanceResult<unknown>> => ({
      ok: true,
      data: null,
    })
  );
  const onSuccess = jest.fn();
  return { onSubmit, onSuccess };
}

async function renderInLedger(
  element: ReactElement,
  data: LedgerData = populatedLedgerData
) {
  const wrapper = createLedgerWrapper({ data });
  await wrapper.renderScreen(element);
  return wrapper;
}

type CreateFormOverrides = {
  data?: LedgerData;
  initialType?: TransactionInputType;
  allowTypeSwitch?: boolean;
  onSubmit?: ComponentProps<typeof TransactionForm>['onSubmit'];
  onSuccess?: ComponentProps<typeof TransactionForm>['onSuccess'];
  onCancel?: () => void;
};

async function renderCreateForm(overrides: CreateFormOverrides = {}) {
  const data = overrides.data ?? populatedLedgerData;
  const fallbackSubmit: ComponentProps<typeof TransactionForm>['onSubmit'] =
    async () => ({ ok: true, data: null });
  await renderInLedger(
    <TransactionForm
      mode="create"
      initialType={overrides.initialType ?? 'expense'}
      allowTypeSwitch={overrides.allowTypeSwitch}
      data={data}
      onSubmit={overrides.onSubmit ?? fallbackSubmit}
      onSuccess={overrides.onSuccess}
      onCancel={overrides.onCancel}
    />,
    data
  );
}

async function pressSheetDone(sheetTestID: string) {
  const sheet = screen.getByTestId(sheetTestID);
  await fireEvent.press(
    within(sheet).getByRole('button', { name: text('common.done') })
  );
}

async function pickFromOpenSheet(itemValue: string) {
  await fireEvent.press(screen.getByTestId(`picker-item-${itemValue}`));
}

async function chooseAccount(
  value: string,
  triggerTestID = 'transaction-account-trigger',
  sheetTestID = 'transaction-account-picker-sheet'
) {
  await fireEvent.press(screen.getByTestId(triggerTestID));
  expect(screen.getByTestId(sheetTestID)).toBeOnTheScreen();
  await pickFromOpenSheet(value);
  await pressSheetDone(sheetTestID);
}

async function chooseCategory(value: string) {
  await fireEvent.press(screen.getByTestId('transaction-category-trigger'));
  expect(
    screen.getByTestId('transaction-category-picker-sheet')
  ).toBeOnTheScreen();
  await pickFromOpenSheet(value);
  await pressSheetDone('transaction-category-picker-sheet');
}

function recurringExpense(): ExpenseTransaction {
  return { ...FOOD_EXPENSE, recurringId: 'rule_bill_cash' };
}

function salaryIncome(): IncomeTransaction {
  return {
    ...HOURLY_INCOME,
    id: 'txn_salary_fixture',
    jobId: 'job_monthly',
    hourLogId: null,
    periodKey: '2026-01',
    recurringId: null,
  };
}

describe('<TransactionForm /> create mode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setPlatformOS(ORIGINAL_PLATFORM_OS);
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });

  afterEach(() => {
    setPlatformOS(ORIGINAL_PLATFORM_OS);
  });

  it('shows localized inline validation errors, keeps input, and rejects invalid amounts and long notes', async () => {
    const { onSubmit, onSuccess } = okSubmit();
    await renderCreateForm({ onSubmit, onSuccess });

    const saveButton = screen.getByTestId('transaction-save-button');
    await fireEvent.press(saveButton);

    expect(
      screen.getByText(text('finance.error.transaction_amount_required'))
    ).toBeOnTheScreen();
    expect(
      screen.getByText(text('finance.error.transaction_account_not_found'))
    ).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();

    await chooseAccount('acct_cash');
    expect(
      screen.getByTestId('transaction-account-trigger')
    ).toHaveTextContent('Cash');
    expect(
      screen.queryByText(text('finance.error.transaction_account_not_found'))
    ).toBeNull();

    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '0'
    );
    expect(
      screen.getByText(text('finance.error.transaction_amount_zero'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '12.5'
    );
    expect(
      screen.getByText(text('finance.error.transaction_amount_invalid'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '120000'
    );
    await fireEvent.changeText(
      screen.getByTestId('transaction-note-input'),
      'x'.repeat(281)
    );
    await fireEvent.press(saveButton);

    expect(
      screen.getByText(text('finance.error.transaction_note_too_long'))
    ).toBeOnTheScreen();
    expect(
      screen.queryByText(text('finance.error.transaction_amount_invalid'))
    ).toBeNull();
    expect(screen.getByTestId('transaction-amount-input').props.value).toBe(
      '120000'
    );
    expect(screen.getByTestId('transaction-note-input').props.value).toBe(
      'x'.repeat(281)
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a normalized expense with account, category, date, note and calls onSuccess', async () => {
    const { onSubmit, onSuccess } = okSubmit();
    await renderCreateForm({ onSubmit, onSuccess });

    // Amount-first entry: autofocused numeric field with a Toman suffix.
    const amountInput = screen.getByTestId('transaction-amount-input');
    expect(amountInput.props.autoFocus).toBe(true);
    expect(amountInput.props.keyboardType).toBe('number-pad');
    expect(amountInput.props.inputMode).toBe('numeric');
    expect(screen.getByText(text('common.toman'))).toBeOnTheScreen();

    // Only active accounts are offered on create.
    await fireEvent.press(screen.getByTestId('transaction-account-trigger'));
    const accountSheet = screen.getByTestId(
      'transaction-account-picker-sheet'
    );
    expect(
      within(accountSheet).queryByTestId('picker-item-acct_old')
    ).toBeNull();
    expect(
      within(accountSheet).getByTestId('picker-item-acct_cash')
    ).toBeOnTheScreen();
    await pickFromOpenSheet('acct_cash');
    await pressSheetDone('transaction-account-picker-sheet');

    await chooseCategory('cat_books');
    expect(
      screen.getByTestId('transaction-category-trigger')
    ).toHaveTextContent('Books');

    // Persian digits and thousands separators normalize to an integer.
    await fireEvent.changeText(amountInput, '۱۵۰٬۰۰۰');
    await fireEvent.changeText(
      screen.getByTestId('transaction-note-input'),
      '  Weekly groceries  '
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    const expected: CreateTransactionInput = {
      type: 'expense',
      amount: 150000,
      accountId: 'acct_cash',
      categoryId: 'cat_books',
      date: TODAY,
      note: 'Weekly groceries',
    };
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(expected);
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(expected));
  });

  it('lets income pick only matching active categories plus No category and submits a null category', async () => {
    const { onSubmit } = okSubmit();
    await renderCreateForm({ initialType: 'income', onSubmit });

    await fireEvent.press(screen.getByTestId('transaction-category-trigger'));
    const sheet = screen.getByTestId('transaction-category-picker-sheet');
    expect(
      within(sheet).getByTestId('picker-item-none')
    ).toHaveTextContent(text('transactions.form.noCategory'));
    expect(
      within(sheet).getByTestId('picker-item-cat_side')
    ).toBeOnTheScreen();
    expect(
      within(sheet).queryByTestId('picker-item-cat_books')
    ).toBeNull();
    expect(
      within(sheet).queryByTestId('picker-item-cat_old')
    ).toBeNull();
    expect(
      within(sheet).queryByTestId('picker-item-expense:food')
    ).toBeNull();

    await pickFromOpenSheet('none');
    await pressSheetDone('transaction-category-picker-sheet');
    expect(
      within(screen.getByTestId('transaction-category-trigger')).getByText(
        text('transactions.form.categoryPlaceholder')
      )
    ).toBeOnTheScreen();

    await chooseAccount('acct_bank');
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '500000'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'income',
      amount: 500000,
      accountId: 'acct_bank',
      categoryId: null,
      date: TODAY,
      note: null,
    });
  });

  it('creates a transfer between two distinct active accounts', async () => {
    const { onSubmit } = okSubmit();
    await renderCreateForm({ initialType: 'transfer', onSubmit });

    expect(
      screen.queryByTestId('transaction-category-trigger')
    ).toBeNull();
    expect(
      screen.getByTestId('transaction-from-account-trigger')
    ).toHaveTextContent(text('transactions.form.accountPlaceholder'));
    expect(
      screen.getByTestId('transaction-to-account-trigger')
    ).toHaveTextContent(text('transactions.form.accountPlaceholder'));
    expect(
      screen.getByText(text('transactions.form.fromAccountLabel'))
    ).toBeOnTheScreen();
    expect(
      screen.getByText(text('transactions.form.toAccountLabel'))
    ).toBeOnTheScreen();

    await chooseAccount(
      'acct_cash',
      'transaction-from-account-trigger',
      'transaction-account-picker-sheet'
    );
    await chooseAccount(
      'acct_bank',
      'transaction-to-account-trigger',
      'transaction-to-account-picker-sheet'
    );
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '250000'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'transfer',
      fromAccountId: 'acct_cash',
      toAccountId: 'acct_bank',
      amount: 250000,
      date: TODAY,
      note: null,
    });
  });

  it('blocks transfer to the same account inline', async () => {
    const { onSubmit } = okSubmit();
    await renderCreateForm({ initialType: 'transfer', onSubmit });

    await chooseAccount(
      'acct_cash',
      'transaction-from-account-trigger',
      'transaction-account-picker-sheet'
    );
    await chooseAccount(
      'acct_cash',
      'transaction-to-account-trigger',
      'transaction-to-account-picker-sheet'
    );
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '250000'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    expect(
      screen.getByTestId('transaction-to-account-trigger-error')
    ).toHaveTextContent(
      text('finance.error.transaction_transfer_same_account')
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('only shows the type switch from generic quick-add create and resets the category on switch', async () => {
    const { onSubmit } = okSubmit();
    await renderCreateForm({ allowTypeSwitch: true, onSubmit });

    expect(screen.getByTestId('transaction-type-control')).toBeOnTheScreen();
    expect(
      screen.getByTestId('transaction-type-expense').props.accessibilityState
    ).toMatchObject({ selected: true });

    await chooseCategory('cat_books');
    await fireEvent.press(screen.getByTestId('transaction-type-income'));

    expect(
      screen.getByTestId('transaction-type-income').props.accessibilityState
    ).toMatchObject({ selected: true });
    expect(
      within(screen.getByTestId('transaction-category-trigger')).getByText(
        text('transactions.form.categoryPlaceholder')
      )
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('transaction-account-trigger')
    ).toHaveTextContent(text('transactions.form.accountPlaceholder'));

    await fireEvent.press(screen.getByTestId('transaction-type-transfer'));
    expect(
      screen.queryByTestId('transaction-category-trigger')
    ).toBeNull();
    expect(
      screen.getByTestId('transaction-to-account-trigger')
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('transaction-type-income'));
    await chooseCategory('cat_side');
    await chooseAccount('acct_bank');
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '75000'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'income',
      amount: 75000,
      accountId: 'acct_bank',
      categoryId: 'cat_side',
      date: TODAY,
      note: null,
    });
  });

  it('hides the type switch unless explicitly allowed', async () => {
    await renderCreateForm();
    expect(screen.queryByTestId('transaction-type-control')).toBeNull();
    expect(screen.queryByTestId('transaction-type-income')).toBeNull();
  });

  it('supports signed adjustments without category or type switch', async () => {
    const { onSubmit } = okSubmit();
    await renderCreateForm({
      initialType: 'adjustment',
      allowTypeSwitch: true,
      onSubmit,
    });

    expect(screen.queryByTestId('transaction-type-control')).toBeNull();
    expect(screen.queryByTestId('transaction-category-trigger')).toBeNull();

    await chooseAccount('acct_cash');
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '−۵۰۰۰۰'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'adjustment',
      amount: -50000,
      accountId: 'acct_cash',
      date: TODAY,
      note: null,
    });
  });

  it('shows a calendar-aware date picker blocking future years', async () => {
    await renderCreateForm();

    await fireEvent.press(screen.getByTestId('transaction-date-trigger'));
    expect(
      screen.getByTestId('transaction-date-picker-sheet')
    ).toBeOnTheScreen();
    const currentYear = Number(TODAY.slice(0, 4));
    expect(
      screen.getByTestId(
        `transaction-date-picker-sheet-year-item-${currentYear}`
      )
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(
        `transaction-date-picker-sheet-year-item-${currentYear + 1}`
      )
    ).toBeNull();

    await fireEvent.press(
      screen.getByRole('button', { name: text('common.cancel') })
    );
    expect(
      screen.queryByTestId('transaction-date-picker-sheet')
    ).toBeNull();
  });

  it('shows a no-active-accounts empty state with cancel in create mode', async () => {
    const allArchived: LedgerData = {
      ...populatedLedgerData,
      accounts: populatedLedgerData.accounts.map((account) => ({
        ...account,
        archived: true,
      })),
    };
    const onCancel = jest.fn();
    await renderCreateForm({ data: allArchived, onCancel });

    expect(
      screen.getByTestId('transaction-form-no-accounts')
    ).toBeOnTheScreen();
    expect(
      screen.getByText(text('transactions.form.noAccountsTitle'))
    ).toBeOnTheScreen();
    expect(
      screen.getByText(text('transactions.form.noAccountsBody'))
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-save-button')).toBeNull();

    await fireEvent.press(screen.getByTestId('transaction-cancel-button'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('guards against double submit while pending and restores the button after success', async () => {
    let resolveSubmit!: (value: FinanceResult<unknown>) => void;
    const onSubmit = jest.fn(
      (_input: CreateTransactionInput) =>
        new Promise<FinanceResult<unknown>>((resolve) => {
          resolveSubmit = resolve;
        })
    );
    const onSuccess = jest.fn();
    await renderCreateForm({ onSubmit, onSuccess });

    await chooseAccount('acct_cash');
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '1000'
    );

    const saveButton = screen.getByTestId('transaction-save-button');
    await fireEvent.press(saveButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(
      screen.getByTestId('transaction-save-button').props.accessibilityState
    ).toMatchObject({ disabled: true, busy: true });

    await fireEvent.press(saveButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();

    await act(async () => {
      resolveSubmit({ ok: true, data: null });
    });

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(
        screen.getByTestId('transaction-save-button').props.accessibilityState
      ).toMatchObject({ disabled: false, busy: false })
    );
  });

  it('renders RTL Persian labels, Jalali date format and Toman suffix', async () => {
    const faData: LedgerData = {
      ...populatedLedgerData,
      ledger: { ...populatedLedgerData.ledger, calendar: 'jalali' },
      settings: {
        ...populatedLedgerData.settings,
        language: 'fa',
        digits: 'persian',
      },
    };
    await renderCreateForm({ data: faData });

    const amountLabel = screen.getByText(textFa('transactions.form.amountLabel'));
    expect(amountLabel).toBeOnTheScreen();
    expect(StyleSheet.flatten(amountLabel.props.style).writingDirection).toBe(
      'rtl'
    );
    expect(screen.getByText(textFa('common.toman'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('transactions.form.save'))).toBeOnTheScreen();

    const dateTrigger = screen.getByTestId('transaction-date-trigger');
    expect(
      within(dateTrigger).getByText(
        formatDate(TODAY, 'fa', 'jalali', { dateStyle: 'medium' })
      )
    ).toBeOnTheScreen();

    await fireEvent.press(dateTrigger);
    const sheet = screen.getByTestId('transaction-date-picker-sheet');
    expect(
      within(sheet).getByText(textFa('transactions.form.datePickerTitle'))
    ).toBeOnTheScreen();
    const jalaliYear = toCalendarDate(TODAY, 'jalali').year;
    expect(
      within(sheet).getByTestId('transaction-date-picker-sheet-year').props
        .accessibilityValue
    ).toEqual({ text: String(jalaliYear) });
    expect(
      within(sheet).getByTestId(
        `transaction-date-picker-sheet-year-item-${jalaliYear}`
      )
    ).toBeOnTheScreen();
  });
});

describe('<TransactionForm /> edit mode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setPlatformOS(ORIGINAL_PLATFORM_OS);
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });

  afterEach(() => {
    setPlatformOS(ORIGINAL_PLATFORM_OS);
  });

  it('prefills an existing expense, hides the type switch, and saves through updateTransaction', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(
      <TransactionFormScreen mode="edit" transactionId="txn_food" />
    );

    expect(
      screen.getByTestId('transaction-amount-input').props.value
    ).toBe('120000');
    expect(
      screen.getByTestId('transaction-account-trigger')
    ).toHaveTextContent('Cash');
    expect(
      screen.getByTestId('transaction-category-trigger')
    ).toHaveTextContent(text('categories.expense.food'));
    expect(screen.getByTestId('transaction-note-input').props.value).toBe(
      'Groceries'
    );
    expect(screen.getByTestId('transaction-date-trigger')).toHaveTextContent(
      formatDate('2026-01-03', 'en', 'gregorian', { dateStyle: 'medium' })
    );
    expect(screen.queryByTestId('transaction-type-control')).toBeNull();
    expect(screen.getByText(text('transactions.form.saveChanges'))).toBeOnTheScreen();
    expect(screen.getByTestId('transaction-delete-button')).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '130000'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() => {
      const updated = repository
        .getStored()
        ?.transactions.find((item) => item.id === 'txn_food');
      expect(updated).toMatchObject({
        id: 'txn_food',
        type: 'expense',
        amount: 130000,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        note: 'Groceries',
      });
    });
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText(text('transactions.form.updated'))
    ).toBeOnTheScreen();
  });

  it('retains an archived existing account and category with archived markers', async () => {
    const archivedAccountTx = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_old_expense'
    )!;
    const onSubmitAccount = jest.fn(
      async (_input: CreateTransactionInput): Promise<FinanceResult<unknown>> => ({
        ok: true,
        data: null,
      })
    );
    await renderInLedger(
      <TransactionForm
        mode="edit"
        transaction={archivedAccountTx}
        data={populatedLedgerData}
        onSubmit={onSubmitAccount}
      />
    );

    const accountTrigger = screen.getByTestId('transaction-account-trigger');
    expect(accountTrigger).toHaveTextContent(
      `Old wallet · ${text('transactions.form.archivedAccount')}`
    );
    expect(
      screen.getByText(text('transactions.form.archivedAccountHint'))
    ).toBeOnTheScreen();

    await fireEvent.press(accountTrigger);
    const accountSheet = screen.getByTestId(
      'transaction-account-picker-sheet'
    );
    expect(
      within(accountSheet).getByTestId('picker-item-acct_old')
    ).toHaveTextContent(
      `Old wallet · ${text('transactions.form.archivedAccount')}`
    );
    expect(
      within(accountSheet).getByTestId('picker-item-acct_cash')
    ).toBeOnTheScreen();
    await fireEvent.press(
      within(accountSheet).getByRole('button', {
        name: text('common.done'),
      })
    );

    await fireEvent.press(screen.getByTestId('transaction-save-button'));
    await waitFor(() => expect(onSubmitAccount).toHaveBeenCalledTimes(1));
    expect(onSubmitAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'expense',
        accountId: 'acct_old',
        categoryId: 'expense:shopping',
      })
    );
  });

  it('retains an archived existing category with its marker', async () => {
    const archivedCategoryTx = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_old_category'
    )!;
    const onSubmit = jest.fn(
      async (_input: CreateTransactionInput): Promise<FinanceResult<unknown>> => ({
        ok: true,
        data: null,
      })
    );
    await renderInLedger(
      <TransactionForm
        mode="edit"
        transaction={archivedCategoryTx}
        data={populatedLedgerData}
        onSubmit={onSubmit}
      />
    );

    const categoryTrigger = screen.getByTestId('transaction-category-trigger');
    expect(categoryTrigger).toHaveTextContent(
      `Old hobby · ${text('transactions.form.archivedCategory')}`
    );
    expect(
      screen.getByText(text('transactions.form.archivedCategoryHint'))
    ).toBeOnTheScreen();

    await fireEvent.press(categoryTrigger);
    const categorySheet = screen.getByTestId(
      'transaction-category-picker-sheet'
    );
    expect(
      within(categorySheet).getByTestId('picker-item-cat_old')
    ).toHaveTextContent(
      `Old hobby · ${text('transactions.form.archivedCategory')}`
    );
    await fireEvent.press(
      within(categorySheet).getByRole('button', {
        name: text('common.done'),
      })
    );

    await fireEvent.press(screen.getByTestId('transaction-save-button'));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'expense',
        categoryId: 'cat_old',
      })
    );
  });

  it('allows the type switch to be passed on edit but never renders it', async () => {
    await renderInLedger(
      <TransactionForm
        mode="edit"
        allowTypeSwitch
        transaction={FOOD_EXPENSE}
        data={populatedLedgerData}
        onSubmit={async () => ({ ok: true, data: null })}
      />
    );
    expect(screen.queryByTestId('transaction-type-control')).toBeNull();
  });

  it('edits either transfer leg as the shared pair and preserves directions', async () => {
    expect(getTransactionEditAllowances(populatedLedgerData, TRANSFER_OUT)).toEqual({
      accountId: 'acct_cash',
      toAccountId: 'acct_bank',
      categoryId: null,
    });
    expect(getTransactionEditAllowances(populatedLedgerData, TRANSFER_IN)).toEqual({
      accountId: 'acct_cash',
      toAccountId: 'acct_bank',
      categoryId: null,
    });

    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(
      <TransactionFormScreen mode="edit" transactionId="txn_transfer_in" />
    );

    expect(
      screen.getByTestId('transaction-from-account-trigger')
    ).toHaveTextContent('Cash');
    expect(
      screen.getByTestId('transaction-to-account-trigger')
    ).toHaveTextContent('Bank');
    expect(
      screen.getByTestId('transaction-amount-input').props.value
    ).toBe('200000');
    expect(screen.queryByTestId('transaction-category-trigger')).toBeNull();

    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '260000'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() => {
      const legs = repository
        .getStored()
        ?.transactions.filter(
          (item): item is TransferLegTransaction =>
            item.type === 'transfer' && item.transferId === 'transfer_1'
        );
      expect(legs).toHaveLength(2);
      expect(legs?.map((leg) => leg.amount)).toEqual([260000, 260000]);
      expect(legs?.find((leg) => leg.direction === 'out')?.accountId).toBe(
        'acct_cash'
      );
      expect(legs?.find((leg) => leg.direction === 'in')?.accountId).toBe(
        'acct_bank'
      );
    });
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe('<TransactionFormScreen /> route states', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setPlatformOS(ORIGINAL_PLATFORM_OS);
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });

  afterEach(() => {
    setPlatformOS(ORIGINAL_PLATFORM_OS);
  });

  it('persists create values and shows the saved toast after a failed mutation', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    repository.failNextMutation('write_failed');
    await renderScreen(
      <TransactionFormScreen mode="create" kind="expense" />
    );

    expect(
      screen.getByTestId('transaction-amount-input').props.autoFocus
    ).toBe(true);

    await chooseAccount('acct_cash');
    await fireEvent.changeText(
      screen.getByTestId('transaction-amount-input'),
      '42000'
    );
    await fireEvent.changeText(
      screen.getByTestId('transaction-note-input'),
      'Keep me'
    );
    await fireEvent.press(screen.getByTestId('transaction-save-button'));

    await waitFor(() =>
      expect(
        screen.getByTestId('transaction-form-error')
      ).toHaveTextContent(text('finance.error.write_failed'))
    );
    expect(screen.getByTestId('transaction-amount-input').props.value).toBe(
      '42000'
    );
    expect(screen.getByTestId('transaction-note-input').props.value).toBe(
      'Keep me'
    );
    expect(
      screen.getByTestId('transaction-account-trigger')
    ).toHaveTextContent('Cash');
    expect(router.back).not.toHaveBeenCalled();
    expect(
      screen.getByTestId('transaction-save-button').props.accessibilityState
        .disabled
    ).toBe(false);

    await fireEvent.press(screen.getByTestId('transaction-save-button'));
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(
      await screen.findByText(text('transactions.form.savedExpense'))
    ).toBeOnTheScreen();

    const created = repository
      .getStored()
      ?.transactions.find(
        (item) =>
          item.type === 'expense' &&
          item.amount === 42000 &&
          item.note === 'Keep me'
      );
    expect(created).toMatchObject({
      type: 'expense',
      amount: 42000,
      accountId: 'acct_cash',
      categoryId: null,
      date: TODAY,
      note: 'Keep me',
    });
  });

  it('shows missing-transaction and non-editable debt-payment states with back action', async () => {
    const missing = createLedgerWrapper();
    await missing.renderScreen(
      <TransactionFormScreen mode="edit" transactionId="txn_missing" />
    );
    expect(screen.getByTestId('transaction-form-missing')).toHaveTextContent(
      text('finance.error.transaction_not_found')
    );
    await fireEvent.press(screen.getByTestId('transaction-form-back'));
    expect(router.back).toHaveBeenCalledTimes(1);

    await missing.renderScreen(
      <TransactionFormScreen mode="edit" transactionId="txn_debt_pay" />
    );
    expect(screen.getByTestId('transaction-form-missing')).toHaveTextContent(
      text('finance.error.transaction_type_mismatch')
    );
  });

  it('renders loading skeleton, load error and recovers on retry', async () => {
    const pending = new Promise<FinanceResult<LedgerData>>(() => {});
    const loadingRepository = createMockFinanceRepository({
      initial: populatedLedgerData,
    });
    loadingRepository.load = jest.fn(() => pending);
    const { Wrapper: AppearanceWrapper } = createAppearanceWrapper({
      settings: defaultAppearance,
    });

    const loadingRender = await render(
      <AppearanceWrapper>
        <LedgerProvider repository={loadingRepository}>
          <ToastProvider>
            <TransactionFormScreen mode="create" kind="expense" />
          </ToastProvider>
        </LedgerProvider>
      </AppearanceWrapper>
    );
    expect(screen.getByTestId('transaction-form-loading')).toBeOnTheScreen();
    await loadingRender.unmount();

    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
    });
    const errorWrapper = createLedgerWrapper({
      data: null,
      loadError: 'read_failed',
      repository,
    });
    await errorWrapper.renderScreen(
      <TransactionFormScreen mode="create" kind="expense" />
    );

    expect(
      screen.getByText(text('finance.error.read_failed'))
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: text('common.retry') })
    );
    await waitFor(() =>
      expect(
        screen.getByTestId('transaction-amount-input')
      ).toBeOnTheScreen()
    );
  });

  it('shows the Android inline header and close action while iOS relies on the native header', async () => {
    setPlatformOS('android');
    const android = createLedgerWrapper();
    await android.renderScreen(
      <TransactionFormScreen mode="create" kind="income" />
    );
    expect(
      screen.getByText(text('transactions.form.titleIncome'))
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('transaction-close-button'));
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('wires quick-add creation to the form type switch route', async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({
      kind: 'expense',
      from: 'quick-add',
    });
    await renderInLedger(<NewTransactionRoute />);
    expect(screen.getByTestId('transaction-type-control')).toBeOnTheScreen();
  });

  it('does not expose the type switch for a non-quick-add route', async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ kind: 'expense' });
    await renderInLedger(<NewTransactionRoute />);
    expect(screen.queryByTestId('transaction-type-control')).toBeNull();
  });
});

describe('delete transaction confirmation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ['plain expense', FOOD_EXPENSE, 'transactions.form.deleteConfirmMessage'],
    [
      'recurring expense',
      recurringExpense(),
      'transactions.form.deleteConfirmRecurring',
    ],
    [
      'transfer leg',
      TRANSFER_OUT,
      'transactions.form.deleteConfirmTransfer',
    ],
    [
      'hourly income',
      HOURLY_INCOME,
      'transactions.form.deleteConfirmHourly',
    ],
    ['salary income', salaryIncome(), 'transactions.form.deleteConfirmSalary'],
  ])('picks the %s side-effect message', (_label, transaction, expectedKey) => {
    expect(getTransactionDeleteMessageKey(transaction as Transaction)).toBe(
      expectedKey
    );
  });

  it('confirms deletion through the screen, calls the repository and backs out', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(
      <TransactionFormScreen mode="edit" transactionId="txn_food" />
    );

    await fireEvent.press(screen.getByTestId('transaction-delete-button'));
    const sheet = screen.getByTestId('transaction-delete-sheet');
    expect(
      within(sheet).getByText(text('transactions.form.deleteConfirmMessage'))
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('transaction-delete-cancel'));
    expect(screen.queryByTestId('transaction-delete-sheet')).toBeNull();
    expect(
      repository
        .getStored()
        ?.transactions.some((item) => item.id === 'txn_food')
    ).toBe(true);

    await fireEvent.press(screen.getByTestId('transaction-delete-button'));
    await fireEvent.press(screen.getByTestId('transaction-delete-confirm'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.transactions.some((item) => item.id === 'txn_food')
      ).toBe(false)
    );
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(
      await screen.findByText(text('transactions.form.deleted'))
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('transaction-delete-sheet')).toBeNull();
  });

  it('keeps the delete sheet open with a translated error on failure and allows retry', async () => {
    const onConfirm = jest.fn(
      async (): Promise<FinanceResult<unknown>> => ({
        ok: false,
        error: 'write_failed',
      })
    );
    const onDeleted = jest.fn();
    const onDismiss = jest.fn();
    await renderInLedger(
      <DeleteTransactionSheet
        visible
        onDismiss={onDismiss}
        transaction={FOOD_EXPENSE}
        onConfirm={onConfirm}
        onDeleted={onDeleted}
      />
    );

    await fireEvent.press(screen.getByTestId('transaction-delete-confirm'));
    await waitFor(() =>
      expect(screen.getByTestId('transaction-delete-error')).toHaveTextContent(
        text('finance.error.write_failed')
      )
    );
    expect(onDeleted).not.toHaveBeenCalled();
    expect(
      screen.getByTestId('transaction-delete-confirm').props.accessibilityState
        .disabled
    ).toBe(false);

    onConfirm.mockResolvedValueOnce({ ok: true, data: null });
    await fireEvent.press(screen.getByTestId('transaction-delete-confirm'));
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  });
});

describe('useTransactionForm validation edge cases', () => {
  it('rejects future dates and mismatched categories and maps field errors', async () => {
    const onSubmit = jest.fn(
      async (_input: CreateTransactionInput): Promise<FinanceResult<unknown>> => ({
        ok: true,
        data: null,
      })
    );
    const { Wrapper } = createLedgerWrapper();
    const { result } = await renderHook(
      () =>
        useTransactionForm({
          mode: 'create',
          initialType: 'expense',
          data: populatedLedgerData,
          onSubmit,
        }),
      { wrapper: Wrapper }
    );

    const tomorrow: DateString = addPeriods(
      TODAY,
      'day',
      1,
      'gregorian'
    );
    await act(async () => {
      result.current.handleAmountChange('1000');
      result.current.handleAccountChange('acct_cash');
      result.current.handleDateChange(tomorrow);
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errors.date).toBe(
      'finance.error.transaction_date_future'
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleDateChange(TODAY);
      result.current.handleCategoryChange('income:salary');
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errors.categoryId).toBe(
      'finance.error.transaction_category_kind_mismatch'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('trims notes to null and accepts exactly 280 characters', async () => {
    const onSubmit = jest.fn(
      async (_input: CreateTransactionInput): Promise<FinanceResult<unknown>> => ({
        ok: true,
        data: null,
      })
    );
    const { Wrapper } = createLedgerWrapper();
    const { result } = await renderHook(
      () =>
        useTransactionForm({
          mode: 'create',
          initialType: 'expense',
          data: populatedLedgerData,
          onSubmit,
        }),
      { wrapper: Wrapper }
    );

    const maxNote = 'n'.repeat(280);
    await act(async () => {
      result.current.handleAmountChange('5000');
      result.current.handleAccountChange('acct_cash');
      result.current.handleNoteChange(`  ${maxNote}  `);
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ note: maxNote, categoryId: null })
    );
  });
});

// Keep fixture timestamps referenced so unused type imports stay intentional.
void FIXTURE_TIMESTAMP;
