import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SettlementSheet } from '@/components/ledger/settlement-sheet';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import { addPeriods, todayDateString } from '@/lib/finance/calendar';
import { createMockFinanceRepository } from '@/lib/finance/mock/finance-repository.mock';
import { populatedLedgerData } from '@/lib/finance/mock/fixtures';
import type {
  DateString,
  FinanceResult,
  ISODateTime,
  LedgerData,
  RecurringRule,
} from '@/lib/finance/types';
import { formatCurrency, formatDate, translate } from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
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
      onDismiss?: () => void;
      testID?: string;
      children?: import('react').ReactNode;
    }) =>
      props.isPresented
        ? React.createElement(
            RN.View,
            { testID: props.testID },
            React.createElement(RN.Pressable, {
              testID: props.testID ? `${props.testID}-dismiss` : undefined,
              onPress: props.onDismiss,
            }),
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

const NOW = new Date().toISOString() as ISODateTime;
const TODAY = todayDateString();
const YESTERDAY = addPeriods(TODAY, 'day', -1, 'gregorian');
const [YESTERDAY_YEAR, YESTERDAY_MONTH, YESTERDAY_DAY] = YESTERDAY.split(
  '-'
).map(Number);

const notificationAsyncMock = Haptics.notificationAsync as jest.MockedFunction<
  typeof Haptics.notificationAsync
>;

function text(key: TranslationKey, params?: TranslationParams): string {
  return translate(en, 'en', key, params);
}

function fixtureRule(id: string): RecurringRule {
  const rule = populatedLedgerData.recurringRules.find((item) => item.id === id);
  if (!rule) throw new Error(`Missing fixture rule ${id}`);
  return rule;
}

function createSheetRepository() {
  return createMockFinanceRepository({
    initial: populatedLedgerData,
    now: () => NOW,
    today: () => TODAY,
  });
}

function SheetHost({
  rule,
  initialVisible = true,
  onDismiss,
  onSettled,
}: {
  rule: RecurringRule;
  initialVisible?: boolean;
  onDismiss?: () => void;
  onSettled?: () => void;
}) {
  const [visible, setVisible] = useState(initialVisible);
  return (
    <View>
      <Pressable
        testID="settlement-open"
        accessibilityRole="button"
        onPress={() => setVisible(true)}>
        <Text>Open settlement</Text>
      </Pressable>
      <SettlementSheet
        visible={visible}
        rule={rule}
        onDismiss={() => {
          onDismiss?.();
          setVisible(false);
        }}
        onSettled={onSettled}
      />
    </View>
  );
}

async function setupSheet(
  rule: RecurringRule,
  options: { initialVisible?: boolean } = {}
) {
  const repository = createSheetRepository();
  const wrapper = createLedgerWrapper({
    data: populatedLedgerData,
    repository,
  });
  const { Wrapper } = wrapper;
  const onDismiss = jest.fn();
  const onSettled = jest.fn();

  const tree = (currentRule: RecurringRule) => (
    <Wrapper>
      <SheetHost
        rule={currentRule}
        initialVisible={options.initialVisible}
        onDismiss={onDismiss}
        onSettled={onSettled}
      />
    </Wrapper>
  );

  const view = await render(tree(rule));

  return {
    ...wrapper,
    view,
    repository,
    onDismiss,
    onSettled,
    rerenderRule: async (nextRule: RecurringRule) => {
      await view.rerender(tree(nextRule));
    },
  };
}

beforeEach(() => {
  notificationAsyncMock.mockReset();
  notificationAsyncMock.mockImplementation(() => Promise.resolve());
});

describe('SettlementSheet bill and subscription settlement', () => {
  it('shows fixed occurrence/account/category and settles a bill with an override and note', async () => {
    const bill = fixtureRule('rule_bill_cash');
    const { repository, onDismiss, onSettled } = await setupSheet(bill);

    expect(
      screen.getByRole('header', { name: text('settlement.title') })
    ).toBeOnTheScreen();
    expect(screen.getByTestId('settlement-sheet-occurrence')).toHaveTextContent(
      formatDate(bill.currentDueDate, 'en', 'gregorian', {
        dateStyle: 'medium',
      })
    );
    expect(screen.getByTestId('settlement-sheet-account')).toHaveTextContent(
      'Cash'
    );
    expect(screen.getByTestId('settlement-sheet-category')).toHaveTextContent(
      text('categories.expense.bills')
    );
    expect(screen.getByText(text('settlement.amountHelper'))).toBeOnTheScreen();
    expect(
      screen.getByTestId('settlement-sheet-date-trigger')
    ).toHaveTextContent(
      formatDate(TODAY, 'en', 'gregorian', { dateStyle: 'medium' })
    );
    expect(
      screen.getByTestId('settlement-sheet-amount-input').props.value
    ).toBe('150000');
    expect(
      screen.queryByTestId('settlement-sheet-principal-input')
    ).toBeNull();

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      '175000'
    );
    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-note-input'),
      '  Landlord share  '
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));

    await waitFor(() => expect(onSettled).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId('settlement-sheet')).toBeNull();
    expect(screen.getByText(text('settlement.saved'))).toBeOnTheScreen();
    expect(notificationAsyncMock).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Success
    );

    const stored = repository.getStored()!;
    expect(stored.transactions[stored.transactions.length - 1]).toEqual({
      id: 'txn_mock_1',
      type: 'expense',
      amount: 175000,
      accountId: 'acct_cash',
      categoryId: 'expense:bills',
      recurringId: 'rule_bill_cash',
      occurrenceDate: '2026-02-15',
      date: TODAY,
      note: 'Landlord share',
      createdAt: NOW,
    });
    expect(
      stored.recurringRules.find((item) => item.id === 'rule_bill_cash')
    ).toMatchObject({
      currentDueDate: '2026-03-15',
      updatedAt: NOW,
    });
  });

  it('records a receivable subscription as an income transaction', async () => {
    const subscription = fixtureRule('rule_sub_bank');
    const { repository, onDismiss } = await setupSheet(subscription);

    expect(screen.getByTestId('settlement-sheet-account')).toHaveTextContent(
      'Bank'
    );
    expect(screen.getByTestId('settlement-sheet-category')).toHaveTextContent(
      text('categories.income.gift')
    );
    expect(
      screen.getByTestId('settlement-sheet-amount-input').props.value
    ).toBe('50000');

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      '60000'
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const stored = repository.getStored()!;
    expect(stored.transactions[stored.transactions.length - 1]).toEqual({
      id: 'txn_mock_1',
      type: 'income',
      amount: 60000,
      accountId: 'acct_bank',
      categoryId: 'income:gift',
      recurringId: 'rule_sub_bank',
      occurrenceDate: '2026-02-20',
      jobId: null,
      periodKey: null,
      hourLogId: null,
      date: TODAY,
      note: null,
      createdAt: NOW,
    });
    expect(
      stored.recurringRules.find((item) => item.id === 'rule_sub_bank')
    ).toMatchObject({
      currentDueDate: '2026-03-20',
      completedAt: null,
      updatedAt: NOW,
    });
  });

  it('shows archived account/category markers and missing-account fallbacks', async () => {
    const archivedBound = {
      ...fixtureRule('rule_bill_cash'),
      accountId: 'acct_old',
      categoryId: 'cat_old',
    };
    const { rerenderRule } = await setupSheet(archivedBound);

    expect(screen.getByTestId('settlement-sheet-account')).toHaveTextContent(
      `Old wallet · ${text('settlement.archived')}`
    );
    expect(
      screen.getByTestId('settlement-sheet-account-hint')
    ).toHaveTextContent(text('finance.error.recurring_account_archived'));
    expect(screen.getByTestId('settlement-sheet-category')).toHaveTextContent(
      `Old hobby · ${text('settlement.archived')}`
    );

    await rerenderRule({
      ...archivedBound,
      accountId: 'acct_missing',
      categoryId: null,
    });

    expect(screen.getByTestId('settlement-sheet-account')).toHaveTextContent(
      '—'
    );
    expect(
      screen.getByTestId('settlement-sheet-account-hint')
    ).toHaveTextContent(text('finance.error.recurring_account_mismatch'));
    expect(screen.getByTestId('settlement-sheet-category')).toHaveTextContent(
      text('settlement.noCategory')
    );
  });
});

describe('SettlementSheet debt settlement', () => {
  it('prefills principal from the remaining balance and completes the debt on payoff', async () => {
    const debt = fixtureRule('rule_debt_pay');
    const { repository, onDismiss } = await setupSheet(debt);

    expect(screen.getByTestId('settlement-sheet-remaining')).toHaveTextContent(
      text('settlement.remaining', {
        amount: formatCurrency(200000, 'en', 'toman'),
      })
    );
    expect(
      screen.getByTestId('settlement-sheet-principal-input').props.value
    ).toBe('200000');
    expect(
      screen.getByTestId('settlement-sheet-interest-input').props.value
    ).toBe('0');
    expect(screen.queryByTestId('settlement-sheet-amount-input')).toBeNull();
    expect(screen.getByText(text('settlement.principalHelper'))).toBeOnTheScreen();
    expect(screen.getByText(text('settlement.interestHelper'))).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const stored = repository.getStored()!;
    expect(stored.transactions[stored.transactions.length - 1]).toEqual({
      id: 'txn_mock_1',
      type: 'debt_payment',
      principal: 200000,
      interest: 0,
      accountId: 'acct_cash',
      recurringId: 'rule_debt_pay',
      direction: 'payable',
      categoryId: 'expense:bills',
      occurrenceDate: '2026-02-05',
      date: TODAY,
      note: null,
      createdAt: NOW,
    });
    expect(
      stored.recurringRules.find((item) => item.id === 'rule_debt_pay')
    ).toMatchObject({
      currentDueDate: '2026-03-05',
      completedAt: NOW,
      updatedAt: NOW,
    });
  });

  it('submits a partial principal and interest split without completing the debt', async () => {
    const receivableDebt = fixtureRule('rule_debt_rec');
    const { repository, onDismiss } = await setupSheet(receivableDebt);

    expect(screen.getByTestId('settlement-sheet-remaining')).toHaveTextContent(
      text('settlement.remaining', {
        amount: formatCurrency(50000, 'en', 'toman'),
      })
    );
    expect(
      screen.getByTestId('settlement-sheet-principal-input').props.value
    ).toBe('50000');

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-principal-input'),
      '20000'
    );
    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-interest-input'),
      '2500'
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const stored = repository.getStored()!;
    expect(stored.transactions[stored.transactions.length - 1]).toEqual({
      id: 'txn_mock_1',
      type: 'debt_payment',
      principal: 20000,
      interest: 2500,
      accountId: 'acct_bank',
      recurringId: 'rule_debt_rec',
      direction: 'receivable',
      categoryId: 'income:gift',
      occurrenceDate: '2026-02-06',
      date: TODAY,
      note: null,
      createdAt: NOW,
    });
    expect(
      stored.recurringRules.find((item) => item.id === 'rule_debt_rec')
    ).toMatchObject({
      currentDueDate: '2026-03-06',
      completedAt: null,
      updatedAt: NOW,
    });
  });
});

describe('SettlementSheet validation and date picking', () => {
  it('validates bill amount and note locally without calling the repository', async () => {
    const { repository, onDismiss, onSettled } = await setupSheet(
      fixtureRule('rule_bill_cash')
    );
    const settleSpy = jest.spyOn(repository, 'settleRecurringOccurrence');

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      ''
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.recurring_amount_invalid'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      '0'
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.recurring_amount_invalid'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      '150000'
    );
    expect(
      screen.queryByText(text('finance.error.recurring_amount_invalid'))
    ).toBeNull();
    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-note-input'),
      'x'.repeat(281)
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.transaction_note_too_long'))
    ).toBeOnTheScreen();

    expect(settleSpy).not.toHaveBeenCalled();
    expect(onDismiss).not.toHaveBeenCalled();
    expect(onSettled).not.toHaveBeenCalled();
    expect(repository.getStored()).toBe(populatedLedgerData);
  });

  it('validates debt principal, interest, and zero-payment combinations locally', async () => {
    const { repository, onDismiss } = await setupSheet(fixtureRule('rule_debt_pay'));
    const settleSpy = jest.spyOn(repository, 'settleRecurringOccurrence');

    const principalInput = () =>
      screen.getByTestId('settlement-sheet-principal-input');
    const interestInput = () =>
      screen.getByTestId('settlement-sheet-interest-input');

    await fireEvent.changeText(principalInput(), '');
    await fireEvent.changeText(interestInput(), '');
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.recurring_payment_zero'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(principalInput(), '250000');
    await fireEvent.changeText(interestInput(), '0');
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.recurring_principal_invalid'))
    ).toBeOnTheScreen();
    expect(
      screen.queryByText(text('finance.error.recurring_payment_zero'))
    ).toBeNull();

    await fireEvent.changeText(principalInput(), 'abc');
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.recurring_principal_invalid'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(principalInput(), '100000');
    await fireEvent.changeText(interestInput(), 'xyz');
    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    expect(
      screen.getByText(text('finance.error.recurring_interest_invalid'))
    ).toBeOnTheScreen();
    expect(
      screen.queryByText(text('finance.error.recurring_principal_invalid'))
    ).toBeNull();

    expect(settleSpy).not.toHaveBeenCalled();
    expect(onDismiss).not.toHaveBeenCalled();
    expect(repository.getStored()).toBe(populatedLedgerData);
  });

  it('picks a past settlement date through the date picker and submits it', async () => {
    const { repository, onDismiss } = await setupSheet(
      fixtureRule('rule_bill_cash')
    );

    await fireEvent.press(
      screen.getByTestId('settlement-sheet-date-trigger')
    );
    const pickerSheet = screen.getByTestId('settlement-sheet-date-picker');
    expect(pickerSheet).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByTestId(
        `settlement-sheet-date-picker-year-item-${YESTERDAY_YEAR}`
      )
    );
    await fireEvent.press(
      screen.getByTestId(
        `settlement-sheet-date-picker-month-item-${YESTERDAY_MONTH}`
      )
    );
    await fireEvent.press(
      screen.getByTestId(
        `settlement-sheet-date-picker-day-item-${YESTERDAY_DAY}`
      )
    );
    await fireEvent.press(
      within(pickerSheet).getByRole('button', { name: text('common.done') })
    );

    expect(
      screen.queryByTestId('settlement-sheet-date-picker')
    ).toBeNull();
    expect(
      screen.getByTestId('settlement-sheet-date-trigger')
    ).toHaveTextContent(
      formatDate(YESTERDAY, 'en', 'gregorian', { dateStyle: 'medium' })
    );

    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

    const stored = repository.getStored()!;
    expect(stored.transactions[stored.transactions.length - 1]).toMatchObject({
      id: 'txn_mock_1',
      type: 'expense',
      recurringId: 'rule_bill_cash',
      occurrenceDate: '2026-02-15',
      date: YESTERDAY,
    });
  });

  it('resets draft fields when reopened or when the rule occurrence changes', async () => {
    const bill = fixtureRule('rule_bill_cash');
    const { onDismiss, rerenderRule } = await setupSheet(bill);

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      '175000'
    );
    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-note-input'),
      'Draft note'
    );
    await fireEvent.press(screen.getByTestId('settlement-sheet-cancel'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('settlement-sheet')).toBeNull();

    await fireEvent.press(screen.getByTestId('settlement-open'));
    expect(
      screen.getByTestId('settlement-sheet-amount-input').props.value
    ).toBe('150000');
    expect(
      screen.getByTestId('settlement-sheet-note-input').props.value
    ).toBe('');

    await fireEvent.changeText(
      screen.getByTestId('settlement-sheet-amount-input'),
      '180000'
    );
    await rerenderRule({ ...bill, currentDueDate: '2026-03-15' as DateString });
    expect(
      screen.getByTestId('settlement-sheet-amount-input').props.value
    ).toBe('150000');
    expect(
      screen.getByTestId('settlement-sheet-occurrence')
    ).toHaveTextContent(
      formatDate('2026-03-15', 'en', 'gregorian', { dateStyle: 'medium' })
    );

    await rerenderRule(fixtureRule('rule_debt_pay'));
    expect(screen.queryByTestId('settlement-sheet-amount-input')).toBeNull();
    expect(
      screen.getByTestId('settlement-sheet-principal-input').props.value
    ).toBe('200000');
    expect(
      screen.getByTestId('settlement-sheet-interest-input').props.value
    ).toBe('0');
  });
});

describe('SettlementSheet failure, retry, and duplicate-submit handling', () => {
  it('keeps the sheet open with a mapped server error and allows cancel afterwards', async () => {
    const { repository, onDismiss, onSettled } = await setupSheet(
      fixtureRule('rule_archived')
    );

    await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
    await waitFor(() =>
      expect(screen.getByTestId('settlement-sheet-error')).toHaveTextContent(
        text('finance.error.recurring_archived')
      )
    );

    expect(screen.getByTestId('settlement-sheet')).toBeOnTheScreen();
    expect(onDismiss).not.toHaveBeenCalled();
    expect(onSettled).not.toHaveBeenCalled();
    expect(notificationAsyncMock).not.toHaveBeenCalled();
    expect(
      screen.queryByText(text('settlement.saved'))
    ).toBeNull();
    expect(
      screen.getByTestId('settlement-sheet-confirm').props.accessibilityState
    ).toMatchObject({ disabled: false, busy: false });
    expect(repository.getStored()).toBe(populatedLedgerData);

    await fireEvent.press(screen.getByTestId('settlement-sheet-cancel'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('settlement-sheet')).toBeNull();
  });

  it('blocks duplicate submissions and dismissal while a settlement is pending', async () => {
    const { repository, onDismiss, onSettled } = await setupSheet(
      fixtureRule('rule_bill_cash')
    );
    let resolveSettle!: (result: FinanceResult<LedgerData>) => void;
    const pending = new Promise<FinanceResult<LedgerData>>((resolve) => {
      resolveSettle = resolve;
    });
    const settleSpy = jest
      .spyOn(repository, 'settleRecurringOccurrence')
      .mockImplementation(() => pending);

    const confirm = screen.getByTestId('settlement-sheet-confirm');
    await fireEvent.press(confirm);
    await fireEvent.press(confirm);

    await waitFor(() => expect(settleSpy).toHaveBeenCalledTimes(1));
    expect(
      screen.getByTestId('settlement-sheet-confirm').props.accessibilityState
    ).toMatchObject({ disabled: true, busy: true });
    expect(
      screen.getByTestId('settlement-sheet-cancel').props.accessibilityState
        .disabled
    ).toBe(true);

    await fireEvent.press(screen.getByTestId('settlement-sheet-cancel'));
    await fireEvent.press(screen.getByTestId('settlement-sheet-dismiss'));
    expect(onDismiss).not.toHaveBeenCalled();

    await act(async () => {
      resolveSettle({ ok: false, error: 'write_failed' });
    });
    await waitFor(() =>
      expect(screen.getByTestId('settlement-sheet-error')).toHaveTextContent(
        text('finance.error.write_failed')
      )
    );

    expect(
      screen.getByTestId('settlement-sheet-confirm').props.accessibilityState
    ).toMatchObject({ disabled: false, busy: false });
    expect(
      screen.getByTestId('settlement-sheet-cancel').props.accessibilityState
        .disabled
    ).toBe(false);
    expect(onSettled).not.toHaveBeenCalled();
    expect(onDismiss).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('settlement-sheet-dismiss'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('settlement-sheet')).toBeNull();
  });

  it.each(['throw', 'reject'] as const)(
    'still records the payment when haptics %s fails',
    async (mode) => {
      const { repository, onDismiss, onSettled } = await setupSheet(
        fixtureRule('rule_bill_cash')
      );
      if (mode === 'throw') {
        notificationAsyncMock.mockImplementationOnce(() => {
          throw new Error('Haptics unavailable');
        });
      } else {
        notificationAsyncMock.mockRejectedValueOnce(
          new Error('Haptics unavailable')
        );
      }

      await fireEvent.press(screen.getByTestId('settlement-sheet-confirm'));
      await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));

      expect(onSettled).toHaveBeenCalledTimes(1);
      expect(screen.getByText(text('settlement.saved'))).toBeOnTheScreen();
      expect(
        repository
          .getStored()
          ?.transactions.some(
            (item) =>
              item.id === 'txn_mock_1' &&
              item.type === 'expense' &&
              item.recurringId === 'rule_bill_cash'
          )
      ).toBe(true);
    }
  );
});
