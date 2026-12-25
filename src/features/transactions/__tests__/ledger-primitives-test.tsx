import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { TransactionRow } from '@/components/ledger/transaction-row';
import { icon } from '@/components/ui/app-icon';
import { Button } from '@/components/ui/button';
import { PeriodSwitcher } from '@/components/ui/period-switcher';
import { TransactionDayHeader } from '@/components/ui/transaction-day-header';
import { formatNumber, I18nProvider, isolateLtrRun } from '@/lib/i18n';

import { FilterSheet, type FilterSheetOption } from '../components/filter-sheet';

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
      children?: ReactNode;
    }) =>
      props.isPresented
        ? React.createElement(RN.View, { testID: props.testID }, props.children)
        : null,
    RNHostView: (props: { children?: ReactNode }) =>
      React.createElement(RN.View, null, props.children),
  };
});

function WithLocale({
  locale = 'en',
  children,
}: {
  locale?: 'fa' | 'en';
  children: ReactNode;
}) {
  return <I18nProvider initialLocale={locale}>{children}</I18nProvider>;
}

// ─── PeriodSwitcher ─────────────────────────────────────────────────────────

type Period = 'day' | 'week' | 'month';

const PERIOD_OPTIONS: readonly { value: Period; label: string; testID: string }[] = [
  { value: 'day', label: 'Day', testID: 'period-day' },
  { value: 'week', label: 'Week', testID: 'period-week' },
  { value: 'month', label: 'Month', testID: 'period-month' },
];

function buildSwitcherProps(
  overrides: Partial<ComponentProps<typeof PeriodSwitcher<Period>>> = {}
): ComponentProps<typeof PeriodSwitcher<Period>> {
  return {
    options: PERIOD_OPTIONS,
    value: 'month',
    onPeriodChange: jest.fn(),
    periodLabel: 'December 2026',
    onPrevious: jest.fn(),
    onNext: jest.fn(),
    previousLabel: 'Previous period',
    nextLabel: 'Next period',
    accessibilityLabel: 'Period',
    testID: 'period-switcher',
    ...overrides,
  };
}

describe('<PeriodSwitcher />', () => {
  it('changes period segments and keeps the period label untruncated', async () => {
    const props = buildSwitcherProps();
    await render(
      <WithLocale>
        <PeriodSwitcher {...props} />
      </WithLocale>
    );

    const segments = screen.getByTestId('period-switcher-segments');
    expect(segments.props.accessibilityRole).toBe('tablist');
    expect(segments.props.accessibilityLabel).toBe('Period');
    expect(screen.getByTestId('period-month').props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(screen.getByTestId('period-day').props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });

    expect(screen.getByText('December 2026').props.numberOfLines).toBeUndefined();

    await fireEvent.press(screen.getByRole('tab', { name: 'Week' }));
    expect(props.onPeriodChange).toHaveBeenCalledTimes(1);
    expect(props.onPeriodChange).toHaveBeenCalledWith('week');
  });

  it('wires previous/next navigation and exposes disabled ends', async () => {
    const props = buildSwitcherProps({ canGoPrevious: false, canGoNext: true });
    await render(
      <WithLocale>
        <PeriodSwitcher {...props} />
      </WithLocale>
    );

    const previous = screen.getByRole('button', { name: 'Previous period' });
    const next = screen.getByRole('button', { name: 'Next period' });
    expect(previous.props.accessibilityState).toEqual({ disabled: true });
    expect(next.props.accessibilityState).toEqual({ disabled: false });

    await fireEvent.press(previous);
    expect(props.onPrevious).not.toHaveBeenCalled();

    await fireEvent.press(next);
    expect(props.onNext).toHaveBeenCalledTimes(1);
  });

  it('blocks next navigation when canGoNext is false', async () => {
    const props = buildSwitcherProps({ canGoNext: false });
    await render(
      <WithLocale>
        <PeriodSwitcher {...props} />
      </WithLocale>
    );

    const next = screen.getByRole('button', { name: 'Next period' });
    expect(next.props.accessibilityState).toEqual({ disabled: true });
    await fireEvent.press(next);
    expect(props.onNext).not.toHaveBeenCalled();
  });

  it('renders the trailing action slot beside the segments', async () => {
    const onFilter = jest.fn();
    const props = buildSwitcherProps({
      trailing: <Button onPress={onFilter}>Filters</Button>,
    });
    await render(
      <WithLocale>
        <PeriodSwitcher {...props} />
      </WithLocale>
    );

    const filter = screen.getByRole('button', { name: 'Filters' });
    await fireEvent.press(filter);
    expect(onFilter).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('tab', { name: 'Month' })).toBeOnTheScreen();
  });

  it('mirrors the chevrons in RTL and leaves them unmirrored in LTR', async () => {
    const { unmount } = await render(
      <WithLocale locale="fa">
        <PeriodSwitcher
          {...buildSwitcherProps({
            periodLabel: 'آذر ۱۴۰۵',
            previousLabel: 'دوره قبل',
            nextLabel: 'دوره بعد',
          })}
        />
      </WithLocale>
    );

    expect(screen.getByText('آذر ۱۴۰۵')).toBeOnTheScreen();
    for (const symbol of ['chevron.backward', 'chevron.forward']) {
      expect(StyleSheet.flatten(screen.getByTestId(`symbol-${symbol}`).props.style)).toMatchObject({
        transform: [{ scaleX: -1 }],
      });
    }

    await unmount();

    await render(
      <WithLocale locale="en">
        <PeriodSwitcher {...buildSwitcherProps()} />
      </WithLocale>
    );

    for (const symbol of ['chevron.backward', 'chevron.forward']) {
      expect(
        StyleSheet.flatten(screen.getByTestId(`symbol-${symbol}`).props.style)?.transform
      ).toBeUndefined();
    }
  });
});

// ─── TransactionDayHeader ───────────────────────────────────────────────────

describe('<TransactionDayHeader />', () => {
  it('renders the localized day label, helper text and signed expense total', async () => {
    await render(
      <WithLocale locale="fa">
        <TransactionDayHeader
          label="امروز"
          helperText="۳ تراکنش"
          total={480000}
          amountKind="expense"
          testID="day-header"
        />
      </WithLocale>
    );

    expect(screen.getByRole('header', { name: 'امروز' })).toBeOnTheScreen();
    expect(screen.getByText('۳ تراکنش')).toBeOnTheScreen();

    const formatted = `−${formatNumber(480000, 'fa')}`;
    expect(screen.getByLabelText(`هزینه ${formatted}`)).toBeOnTheScreen();
    const amount = screen.getByText(isolateLtrRun(formatted));
    expect(amount.props.numberOfLines).toBe(1);
    expect(amount.props.adjustsFontSizeToFit).toBe(true);
  });

  it('merges a caller-provided header label for the whole day header', async () => {
    await render(
      <WithLocale locale="en">
        <TransactionDayHeader
          label="Today"
          total={1250000}
          amountKind="income"
          accessibilityLabel="Today, income +1,250,000"
        />
      </WithLocale>
    );

    expect(screen.getByRole('header', { name: 'Today, income +1,250,000' })).toBeOnTheScreen();
    expect(screen.getByLabelText(`Income +${formatNumber(1250000, 'en')}`)).toBeOnTheScreen();
  });

  it('omits the helper line when no helper text is supplied', async () => {
    await render(
      <WithLocale locale="en">
        <TransactionDayHeader label="Yesterday" total={0} amountKind="expense" />
      </WithLocale>
    );

    expect(screen.getByRole('header', { name: 'Yesterday' })).toBeOnTheScreen();
    expect(screen.getByLabelText(`Expense −${formatNumber(0, 'en')}`)).toBeOnTheScreen();
  });
});

// ─── TransactionRow ─────────────────────────────────────────────────────────

describe('<TransactionRow />', () => {
  it('renders title, subtitle, marker badge and signed amount, and uses the screen-composed summary label', async () => {
    const onPress = jest.fn();
    const signedAmount = `−${formatNumber(480000, 'fa')}`;
    const summary = `قهوه، کارت هدیه · خرید صبحگاهی، بایگانی‌شده، ${signedAmount}`;
    await render(
      <WithLocale locale="fa">
        <TransactionRow
          id="tx-1"
          title="قهوه"
          subtitle="کارت هدیه · خرید صبحگاهی"
          categoryIcon={icon('cup.and.saucer.fill', 'local_cafe')}
          categoryTone="expense"
          amount={480000}
          amountKind="expense"
          metaLabel="بایگانی‌شده"
          archived
          onPress={onPress}
          accessibilityLabel={summary}
        />
      </WithLocale>
    );

    const row = screen.getByTestId('transaction-row-tx-1');
    const title = screen.getByText('قهوه');

    expect(title).toBeOnTheScreen();
    expect(screen.getByText('کارت هدیه · خرید صبحگاهی')).toBeOnTheScreen();
    expect(screen.getByText('بایگانی‌شده')).toBeOnTheScreen();
    const amount = screen.getByText(isolateLtrRun(signedAmount));
    expect(amount).toBeOnTheScreen();
    // Title wraps; money stays on one line and shrinks to fit instead of
    // wrapping or truncating mid-number.
    expect(title.props.numberOfLines).toBeUndefined();
    expect(amount.props.numberOfLines).toBe(1);
    expect(amount.props.adjustsFontSizeToFit).toBe(true);

    expect(row.props.accessible).toBe(true);
    expect(row.props.accessibilityRole).toBe('button');
    expect(row.props.accessibilityLabel).toBe(summary);

    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('announces the localized kind and signed amount through AmountText when no summary is supplied', async () => {
    const onPress = jest.fn();
    await render(
      <WithLocale locale="en">
        <TransactionRow
          id="tx-2"
          title="Groceries"
          subtitle="Wallet · weekly shop"
          categoryIcon={icon('cart.fill', 'shopping_cart')}
          categoryTone="expense"
          amount={1250000}
          amountKind="expense"
          metaLabel="Archived"
          archived
          onPress={onPress}
        />
      </WithLocale>
    );

    const row = screen.getByTestId('transaction-row-tx-2');
    const signedAmount = `−${formatNumber(1250000, 'en')}`;

    // Without a screen-composed label, children stay individually readable:
    // the AmountText label carries the kind word and the signed amount.
    expect(row.props.accessible).toBe(false);
    expect(row.props.accessibilityRole).toBeUndefined();
    expect(screen.getByText('Groceries')).toBeOnTheScreen();
    expect(screen.getByText('Wallet · weekly shop')).toBeOnTheScreen();
    expect(screen.getByText('Archived')).toBeOnTheScreen();
    expect(screen.getByLabelText(`Expense ${signedAmount}`)).toBeOnTheScreen();

    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('summarizes a read-only income row with its source marker in English', async () => {
    const summary = `Salary, Bank account, Auto-posted, +${formatNumber(12500000, 'en')}`;
    await render(
      <WithLocale locale="en">
        <TransactionRow
          id="tx-4"
          title="Salary"
          subtitle="Bank account"
          categoryIcon={icon('banknote.fill', 'payments')}
          categoryTone="income"
          amount={12500000}
          amountKind="income"
          metaLabel="Auto-posted"
          accessibilityLabel={summary}
        />
      </WithLocale>
    );

    const row = screen.getByTestId('transaction-row-tx-4');
    expect(screen.getByText('Auto-posted')).toBeOnTheScreen();
    expect(row.props.accessible).toBe(true);
    expect(row.props.accessibilityLabel).toBe(summary);
    expect(row.props.accessibilityRole).toBeUndefined();
  });

  it('honours a caller-provided label and keeps transfer amounts unsigned', async () => {
    await render(
      <WithLocale locale="en">
        <TransactionRow
          id="tx-3"
          title="Transfer"
          subtitle="Wallet to Bank"
          categoryIcon={icon('arrow.left.arrow.right', 'swap_horiz')}
          categoryTone="primary"
          amount={500000}
          amountKind="transfer"
          accessibilityLabel="Transfer 500,000 from Wallet to Bank"
        />
      </WithLocale>
    );

    expect(screen.getByTestId('transaction-row-tx-3').props.accessibilityLabel).toBe(
      'Transfer 500,000 from Wallet to Bank'
    );
    expect(screen.getByLabelText(`Transfer ${formatNumber(500000, 'en')}`)).toBeOnTheScreen();
  });
});

// ─── FilterSheet ────────────────────────────────────────────────────────────

const ACCOUNT_OPTIONS: readonly FilterSheetOption[] = [
  { id: 'acc_wallet', label: 'Wallet' },
  { id: 'acc_old', label: 'Old bank', archived: true },
];

const CATEGORY_OPTIONS: readonly FilterSheetOption[] = [
  { id: 'cat_coffee', label: 'Coffee' },
  { id: 'cat_old', label: 'Old groceries', archived: true },
];

function buildFilterProps(overrides: Partial<ComponentProps<typeof FilterSheet>> = {}) {
  const callbacks = {
    onDismiss: jest.fn(),
    onSelectAccount: jest.fn(),
    onSelectCategory: jest.fn(),
    onClear: jest.fn(),
    onApply: jest.fn(),
  };
  const props: ComponentProps<typeof FilterSheet> = {
    visible: true,
    title: 'Filter transactions',
    accountSectionLabel: 'Account',
    accountOptions: ACCOUNT_OPTIONS,
    selectedAccountId: null,
    categorySectionLabel: 'Category',
    categoryOptions: CATEGORY_OPTIONS,
    selectedCategoryId: null,
    allLabel: 'All',
    archivedLabel: 'Archived',
    clearLabel: 'Clear',
    applyLabel: 'Apply',
    testID: 'filter-sheet',
    ...callbacks,
    ...overrides,
  };
  return { props, ...callbacks };
}

describe('<FilterSheet />', () => {
  it('renders options with an All choice, archived markers and announced selection', async () => {
    const { props } = buildFilterProps({ selectedAccountId: 'acc_wallet' });
    await render(<FilterSheet {...props} />);

    expect(screen.getByText('Filter transactions')).toBeOnTheScreen();
    expect(screen.getByText('Account')).toBeOnTheScreen();
    expect(screen.getByText('Category')).toBeOnTheScreen();

    const wallet = screen.getByTestId('filter-sheet-account-acc_wallet');
    expect(wallet.props.accessibilityRole).toBe('radio');
    expect(wallet.props.accessibilityState).toEqual({ selected: true, checked: true });

    // Selection is shown with a check glyph, not colour alone.
    expect(within(wallet).getByTestId('symbol-checkmark')).toBeOnTheScreen();
    expect(within(screen.getByTestId('filter-sheet-account-all')).queryByTestId('symbol-checkmark')).toBeNull();

    expect(screen.getByTestId('filter-sheet-account-all').props.accessibilityState).toEqual({
      selected: false,
      checked: false,
    });
    expect(screen.getByTestId('filter-sheet-category-all').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });

    const archived = screen.getByTestId('filter-sheet-account-acc_old');
    expect(within(archived).getByText('Archived')).toBeOnTheScreen();
    expect(archived.props.accessibilityLabel).toBe('Old bank Archived');
  });

  it('keeps options in a local draft and commits them only on Apply', async () => {
    const { props } = buildFilterProps();
    await render(<FilterSheet {...props} />);

    await fireEvent.press(screen.getByTestId('filter-sheet-account-acc_wallet'));
    await fireEvent.press(screen.getByTestId('filter-sheet-category-cat_coffee'));

    expect(screen.getByTestId('filter-sheet-account-acc_wallet').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
    expect(screen.getByTestId('filter-sheet-account-all').props.accessibilityState).toEqual({
      selected: false,
      checked: false,
    });
    expect(screen.getByTestId('filter-sheet-category-cat_coffee').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });

    // Picking another account replaces the draft account.
    await fireEvent.press(screen.getByTestId('filter-sheet-account-acc_old'));
    expect(screen.getByTestId('filter-sheet-account-acc_old').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
    expect(screen.getByTestId('filter-sheet-account-acc_wallet').props.accessibilityState).toEqual({
      selected: false,
      checked: false,
    });

    expect(props.onSelectAccount).toHaveBeenCalledWith('acc_wallet');
    expect(props.onSelectAccount).toHaveBeenLastCalledWith('acc_old');
    expect(props.onSelectCategory).toHaveBeenCalledWith('cat_coffee');
    expect(props.onApply).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('filter-sheet-apply'));
    expect(props.onApply).toHaveBeenCalledTimes(1);
    expect(props.onApply).toHaveBeenCalledWith({ accountId: 'acc_old', categoryId: 'cat_coffee' });
  });

  it('resets the draft to all/all on Clear and clears applied filters', async () => {
    const { props } = buildFilterProps({
      selectedAccountId: 'acc_wallet',
      selectedCategoryId: 'cat_coffee',
    });
    await render(<FilterSheet {...props} />);

    await fireEvent.press(screen.getByTestId('filter-sheet-account-acc_old'));
    await fireEvent.press(screen.getByTestId('filter-sheet-clear'));

    expect(props.onClear).toHaveBeenCalledTimes(1);
    expect(props.onApply).not.toHaveBeenCalled();
    expect(screen.getByTestId('filter-sheet-account-all').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
    expect(screen.getByTestId('filter-sheet-category-all').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
    expect(screen.getByTestId('filter-sheet-account-acc_old').props.accessibilityState).toEqual({
      selected: false,
      checked: false,
    });

    await fireEvent.press(screen.getByTestId('filter-sheet-apply'));
    expect(props.onApply).toHaveBeenCalledWith({ accountId: null, categoryId: null });
  });

  it('discards the draft on dismiss so the next open shows applied filters', async () => {
    const { props } = buildFilterProps({ selectedAccountId: 'acc_wallet' });
    const { rerender } = await render(<FilterSheet {...props} />);

    await fireEvent.press(screen.getByTestId('filter-sheet-account-acc_old'));
    await fireEvent.press(screen.getByTestId('filter-sheet-category-cat_old'));
    expect(screen.getByTestId('filter-sheet-account-acc_old').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });

    await rerender(<FilterSheet {...props} visible={false} />);
    expect(screen.queryByTestId('filter-sheet-account-acc_old')).toBeNull();

    await rerender(<FilterSheet {...props} visible />);
    expect(screen.getByTestId('filter-sheet-account-acc_wallet').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
    expect(screen.getByTestId('filter-sheet-account-acc_old').props.accessibilityState).toEqual({
      selected: false,
      checked: false,
    });
    expect(screen.getByTestId('filter-sheet-category-all').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
    expect(props.onApply).not.toHaveBeenCalled();
  });

  it('does not duplicate the All choice when options already include it', async () => {
    const { props } = buildFilterProps({
      accountOptions: [
        { id: null, label: 'All accounts' },
        { id: 'acc_wallet', label: 'Wallet' },
      ],
    });
    await render(<FilterSheet {...props} />);

    expect(screen.getAllByTestId('filter-sheet-account-all')).toHaveLength(1);
    expect(within(screen.getByTestId('filter-sheet-account-all')).getByText('All accounts')).toBeOnTheScreen();
  });

  it('keeps long Persian option labels untruncated so they can wrap at narrow widths', async () => {
    const longLabel = 'خریدهای خانه و سوپرمارکت هفتگی برای خانواده';
    const { props } = buildFilterProps({
      accountOptions: [{ id: 'acc_long', label: longLabel }],
      selectedAccountId: 'acc_long',
    });
    await render(<FilterSheet {...props} />);

    const label = screen.getByText(longLabel);
    expect(label.props.numberOfLines).toBeUndefined();
    expect(screen.getByTestId('filter-sheet-account-acc_long').props.accessibilityState).toEqual({
      selected: true,
      checked: true,
    });
  });
});
