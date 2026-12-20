import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import { I18nManager, StyleSheet, View } from 'react-native';

import { useAppearance } from '@/lib/appearance/appearance-context';
import { CategoriesScreen } from '@/features/categories/screens/categories-screen';
import { Button } from '@/components/ui/button';
import { translate, useI18n } from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import {
  FIXTURE_TIMESTAMP,
  longTextLedgerData,
  populatedLedgerData,
  rtlLedgerData,
} from '@/lib/finance/mock/fixtures';
import type { Category, LedgerData } from '@/lib/finance/types';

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

function LanguageSwitch() {
  const { updateAppearance } = useAppearance();
  return (
    <Button
      testID="test-switch-language"
      onPress={() => {
        void updateAppearance({ language: 'fa' });
      }}>
      switch
    </Button>
  );
}

const duplicateCustomCategory: Category = {
  id: 'cat_food_custom',
  kind: 'expense',
  nameKey: null,
  name: 'Food',
  color: 'chart-2',
  icon: 'coffee',
  archived: false,
  sortOrder: 12,
  createdAt: FIXTURE_TIMESTAMP,
};

const duplicateData: LedgerData = {
  ...populatedLedgerData,
  categories: [...populatedLedgerData.categories, duplicateCustomCategory],
};

describe('<CategoriesScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('AC-7: separates expense and income lists, translates seeded names live, and keeps custom names literal', async () => {
    const allowRTL = jest
      .spyOn(I18nManager, 'allowRTL')
      .mockImplementation(() => {});
    const forceRTL = jest
      .spyOn(I18nManager, 'forceRTL')
      .mockImplementation(() => {});

    const { renderScreen } = createLedgerWrapper({ data: duplicateData });
    await renderScreen(
      <>
        <CategoriesScreen />
        <LanguageSwitch />
      </>
    );

    const expenseTab = screen.getByTestId('categories-kind-expense');
    expect(expenseTab.props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(
      within(screen.getByTestId('category-row-expense:food')).getByTestId(
        'category-name-expense:food'
      )
    ).toHaveTextContent('Food');
    // A custom category with seeded-looking text keeps its literal name and
    // separate row; seeded income categories are not in the expense list.
    expect(
      screen.getByTestId('category-name-cat_food_custom')
    ).toHaveTextContent('Food');
    expect(screen.getByTestId('category-name-cat_books')).toHaveTextContent(
      'Books'
    );
    expect(screen.queryByTestId('category-row-income:salary')).toBeNull();
    expect(screen.queryByTestId('category-row-cat_side')).toBeNull();
    expect(screen.getByTestId('categories-archived-section')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('categories-archived-section')).getByTestId(
        'category-row-cat_old'
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('category-row-cat_old')).getByText(
        text('categories.archivedBadge')
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('categories-kind-income'));
    expect(screen.getByTestId('categories-kind-income').props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(
      screen.getByTestId('category-name-income:salary')
    ).toHaveTextContent('Salary');
    expect(screen.getByTestId('category-name-cat_side')).toHaveTextContent(
      'Side projects'
    );
    expect(screen.queryByTestId('category-row-expense:food')).toBeNull();
    expect(screen.queryByTestId('categories-archived-section')).toBeNull();

    await fireEvent.press(screen.getByTestId('test-switch-language'));
    await waitFor(() =>
      expect(
        screen.getByTestId('category-name-income:salary')
      ).toHaveTextContent(textFa('categories.income.salary'))
    );
    expect(screen.getByTestId('category-name-cat_side')).toHaveTextContent(
      'Side projects'
    );
    expect(screen.queryByText('Salary')).toBeNull();
    expect(allowRTL).toHaveBeenCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);

    await fireEvent.press(screen.getByTestId('categories-kind-expense'));
    expect(
      screen.getByTestId('category-name-expense:food')
    ).toHaveTextContent(textFa('categories.expense.food'));
    expect(
      screen.getByTestId('category-name-cat_food_custom')
    ).toHaveTextContent('Food');
    expect(screen.getByTestId('category-name-cat_books')).toHaveTextContent(
      'Books'
    );
    expect(screen.getByText(textFa('categories.kind.expense'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('categories.activeSection'))).toBeOnTheScreen();
  });

  it('AC-8: keeps seeded categories read-only and edits a custom category name, icon, and color', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<CategoriesScreen />);

    expect(screen.queryByTestId('category-edit-expense:food')).toBeNull();
    expect(screen.queryByTestId('category-edit-cat_old')).toBeNull();
    expect(screen.getByTestId('category-edit-cat_books')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('category-edit-cat_books'));
    expect(screen.getByTestId('category-form-sheet')).toBeOnTheScreen();
    expect(screen.getByTestId('category-name-input').props.value).toBe('Books');
    expect(
      screen.getByTestId('category-icon-book').props.accessibilityState
    ).toMatchObject({ selected: true });
    expect(
      screen.getByTestId('category-color-chart-5').props.accessibilityState
    ).toMatchObject({ selected: true });

    await fireEvent.changeText(
      screen.getByTestId('category-name-input'),
      '  Novels  '
    );
    await fireEvent.press(screen.getByTestId('category-icon-star'));
    await fireEvent.press(screen.getByTestId('category-color-chart-1'));
    await fireEvent.press(screen.getByTestId('category-save-button'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.categories.find((item) => item.id === 'cat_books')
      ).toEqual(
        expect.objectContaining({
          kind: 'expense',
          nameKey: null,
          name: 'Novels',
          icon: 'star',
          color: 'chart-1',
        })
      )
    );
    await waitFor(() =>
      expect(screen.getByTestId('category-name-cat_books')).toHaveTextContent(
        'Novels'
      )
    );
    expect(screen.queryByTestId('category-name-input')).toBeNull();
    expect(screen.getByText(text('categories.saved'))).toBeOnTheScreen();
  });

  it('AC-8: validates a custom category name 1–40 and saves it with the current segment kind', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<CategoriesScreen />);

    await fireEvent.press(screen.getByTestId('categories-add-button'));
    expect(screen.getByTestId('category-form-sheet')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('category-icon-grid')).getAllByRole('button')
    ).toHaveLength(24);
    expect(
      within(screen.getByTestId('category-color-grid')).getAllByRole('button')
    ).toHaveLength(6);
    expect(
      screen.getByTestId('category-icon-other').props.accessibilityState
    ).toMatchObject({ selected: true });
    expect(
      screen.getByTestId('category-color-chart-1').props.accessibilityState
    ).toMatchObject({ selected: true });

    await fireEvent.press(screen.getByTestId('category-save-button'));
    await waitFor(() =>
      expect(
        screen.getByText(text('finance.error.category_name_required'))
      ).toBeOnTheScreen()
    );

    await fireEvent.changeText(screen.getByTestId('category-name-input'), '   ');
    expect(
      screen.getByText(text('finance.error.category_name_required'))
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('category-name-input'),
      'a'.repeat(41)
    );
    expect(
      screen.getByText(text('finance.error.category_name_too_long'))
    ).toBeOnTheScreen();
    expect(repository.getStored()?.categories).toHaveLength(19);

    await fireEvent.changeText(
      screen.getByTestId('category-name-input'),
      '  Plants  '
    );
    await fireEvent.press(screen.getByTestId('category-icon-food'));
    await fireEvent.press(screen.getByTestId('category-color-chart-2'));
    expect(
      screen.queryByText(text('finance.error.category_name_too_long'))
    ).toBeNull();

    await fireEvent.press(screen.getByTestId('category-save-button'));
    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.categories.find((item) => item.id === 'cat_mock_1')
      ).toEqual(
        expect.objectContaining({
          id: 'cat_mock_1',
          kind: 'expense',
          nameKey: null,
          name: 'Plants',
          color: 'chart-2',
          icon: 'food',
          archived: false,
        })
      )
    );
    expect(screen.getByTestId('category-name-cat_mock_1')).toHaveTextContent(
      'Plants'
    );
    expect(screen.queryByTestId('category-name-input')).toBeNull();

    await fireEvent.press(screen.getByTestId('categories-kind-income'));
    await fireEvent.press(screen.getByTestId('categories-add-button'));
    await fireEvent.changeText(
      screen.getByTestId('category-name-input'),
      'Bonus'
    );
    await fireEvent.press(screen.getByTestId('category-save-button'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.categories.find((item) => item.id === 'cat_mock_2')
      ).toEqual(
        expect.objectContaining({
          id: 'cat_mock_2',
          kind: 'income',
          nameKey: null,
          name: 'Bonus',
        })
      )
    );
    expect(screen.getByTestId('category-name-cat_mock_2')).toHaveTextContent(
      'Bonus'
    );
  });

  it('AC-8: guards pending submits and keeps the stored data unchanged after a failed write', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    const originalSave = repository.saveCategory.bind(repository);
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const calls: unknown[] = [];
    repository.saveCategory = async (input) => {
      calls.push(input);
      await gate;
      return originalSave(input);
    };

    await renderScreen(<CategoriesScreen />);
    await fireEvent.press(screen.getByTestId('categories-add-button'));
    await fireEvent.changeText(
      screen.getByTestId('category-name-input'),
      'Pending'
    );
    await fireEvent.press(screen.getByTestId('category-save-button'));
    expect(calls).toHaveLength(1);
    expect(
      screen.getByTestId('category-save-button').props.accessibilityState
    ).toMatchObject({ disabled: true, busy: true });
    await fireEvent.press(screen.getByTestId('category-save-button'));
    expect(calls).toHaveLength(1);

    await act(async () => {
      release();
      await gate;
    });
    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.categories.some((item) => item.name === 'Pending')
      ).toBe(true)
    );

    repository.failNextMutation('write_failed');
    await fireEvent.press(screen.getByTestId('categories-add-button'));
    await fireEvent.changeText(
      screen.getByTestId('category-name-input'),
      'Should fail'
    );
    await fireEvent.press(screen.getByTestId('category-save-button'));

    await waitFor(() =>
      expect(
        screen.getByTestId('category-form-error')
      ).toHaveTextContent(text('finance.error.write_failed'))
    );
    expect(
      repository
        .getStored()
        ?.categories.some((item) => item.name === 'Should fail')
    ).toBe(false);
    expect(screen.getByTestId('category-name-input')).toBeOnTheScreen();
  });

  it('AC-9: explains archive effects, keeps history/budgets intact, shows the archived marker, and unarchives', async () => {
    const { renderScreen, repository } = createLedgerWrapper();
    await renderScreen(<CategoriesScreen />);

    expect(
      within(screen.getByTestId('category-row-expense:food')).getByText(
        text('categories.usage.transactionCount', { count: 1 })
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('category-archive-expense:food'));
    const archiveSheet = screen.getByTestId('category-archive-sheet');
    expect(screen.getByTestId('category-archive-sheet')).toBeOnTheScreen();
    expect(screen.getByTestId('category-archive-name')).toHaveTextContent(
      'Food'
    );
    expect(
      within(archiveSheet).getByText(text('categories.archive.confirmMessage'))
    ).toBeOnTheScreen();
    expect(
      within(archiveSheet).getByText(text('categories.archive.historyNote'))
    ).toBeOnTheScreen();
    expect(
      within(archiveSheet).getByText(
        text('categories.usage.transactionCount', { count: 1 })
      )
    ).toBeOnTheScreen();
    expect(
      within(archiveSheet).getByText(
        text('categories.usage.activeBudgets', { count: 1 })
      )
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('category-archive-cancel'));
    await waitFor(() =>
      expect(screen.queryByTestId('category-archive-sheet')).toBeNull()
    );
    expect(
      repository
        .getStored()
        ?.categories.find((item) => item.id === 'expense:food')?.archived
    ).toBe(false);

    await fireEvent.press(screen.getByTestId('category-archive-expense:food'));
    await fireEvent.press(screen.getByTestId('category-archive-confirm'));

    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.categories.find((item) => item.id === 'expense:food')?.archived
      ).toBe(true)
    );
    const stored = repository.getStored();
    expect(
      stored?.budgets.find((item) => item.id === 'budget_food')
    ).toEqual(
      expect.objectContaining({ categoryId: 'expense:food', archived: false })
    );
    expect(
      stored?.transactions.find((item) => item.id === 'txn_food')
    ).toEqual(expect.objectContaining({ categoryId: 'expense:food' }));
    expect(stored?.categories).toHaveLength(19);

    await waitFor(() =>
      expect(screen.getByText(text('categories.archive.done'))).toBeOnTheScreen()
    );
    const active = screen.getByTestId('categories-active-section');
    const archived = screen.getByTestId('categories-archived-section');
    expect(within(active).queryByTestId('category-row-expense:food')).toBeNull();
    const archivedFood = within(archived).getByTestId(
      'category-row-expense:food'
    );
    expect(within(archivedFood).getByText(text('categories.archivedBadge'))).toBeOnTheScreen();
    expect(archivedFood).toBeOnTheScreen();
    expect(screen.queryByTestId('category-edit-expense:food')).toBeNull();
    expect(screen.queryByRole('button', { name: /delete/i })).toBeNull();

    await fireEvent.press(screen.getByTestId('category-unarchive-expense:food'));
    await waitFor(() =>
      expect(
        repository
          .getStored()
          ?.categories.find((item) => item.id === 'expense:food')?.archived
      ).toBe(false)
    );
    await waitFor(() =>
      expect(
        screen.getByText(text('categories.unarchive.done'))
      ).toBeOnTheScreen()
    );
    expect(
      within(screen.getByTestId('categories-active-section')).getByTestId(
        'category-row-expense:food'
      )
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('categories-archived-section')).queryByTestId(
        'category-row-expense:food'
      )
    ).toBeNull();
  });
});

describe('Categories feature localization and accessibility (AC-10)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('AC-10: renders English LTR copy with accessible controls', async () => {
    const { renderScreen } = createLedgerWrapper();
    await renderScreen(
      <>
        <CategoriesScreen />
        <DirectionProbe />
      </>
    );

    expect(screen.getByTestId('direction-probe').props.accessibilityLabel).toBe(
      'en-ltr-ltr-medium'
    );
    expect(screen.getByText(text('categories.kind.expense'))).toBeOnTheScreen();
    expect(screen.getByText(text('categories.kind.income'))).toBeOnTheScreen();
    expect(screen.getByText(text('categories.activeSection'))).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: text('categories.add') })
    ).toBeOnTheScreen();
    expect(screen.getByTestId('category-name-expense:food')).toHaveTextContent(
      'Food'
    );
    expect(
      screen.getByRole('button', { name: `${text('categories.actions.archive')} Food` })
    ).toBeOnTheScreen();
    expect(StyleSheet.flatten(screen.getByTestId('category-name-expense:food').props.style)).toMatchObject({
      fontSize: 14,
      lineHeight: 22,
    });
  });

  it('AC-10: renders Persian RTL copy, Persian digits, large type, and long literal custom names', async () => {
    const { renderScreen } = createLedgerWrapper({ data: rtlLedgerData });
    const view = await renderScreen(
      <>
        <CategoriesScreen />
        <DirectionProbe />
      </>
    );

    expect(screen.getByTestId('direction-probe').props.accessibilityLabel).toBe(
      'fa-rtl-rtl-large'
    );
    expect(screen.queryByText(text('categories.activeSection'))).toBeNull();
    expect(screen.getByText(textFa('categories.kind.expense'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('categories.kind.income'))).toBeOnTheScreen();
    expect(screen.getByTestId('categories-active-section')).toBeOnTheScreen();
    expect(screen.getByTestId('categories-archived-section')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('category-row-cat_rtl_old')).getByText(
        textFa('categories.archivedBadge')
      )
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: textFa('categories.add') })
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('category-name-expense:food')
    ).toHaveTextContent(textFa('categories.expense.food'));
    expect(
      screen.getByTestId('category-name-cat_rtl_books')
    ).toHaveTextContent('خرید کتاب‌های درسی');
    expect(
      within(screen.getByTestId('category-row-cat_rtl_books')).getByText(
        textFa('categories.usage.transactionCount', { count: 1 })
      )
    ).toBeOnTheScreen();
    expect(
      StyleSheet.flatten(
        screen.getByTestId('category-name-expense:food').props.style
      )
    ).toMatchObject({ fontSize: 16.1, lineHeight: 25.3 });

    await fireEvent.press(screen.getByTestId('categories-kind-income'));
    expect(
      screen.getByTestId('category-name-income:salary')
    ).toHaveTextContent(textFa('categories.income.salary'));
    expect(
      screen.getByTestId('category-name-cat_rtl_side')
    ).toHaveTextContent('کارهای آزاد');

    await fireEvent.press(screen.getByTestId('categories-add-button'));
    expect(
      screen.getByLabelText(textFa('categories.form.nameLabel'))
    ).toBeOnTheScreen();
    expect(screen.getByTestId('category-icon-grid')).toBeOnTheScreen();
    expect(screen.getByTestId('category-color-grid')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', {
        name: textFa('categories.form.iconOption', {
          name: textFa('categories.icon.other'),
        }),
      })
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('button', {
        name: textFa('categories.form.colorOption', {
          name: textFa('categories.color.chart-1'),
        }),
      })
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: textFa('common.save') })
    ).toBeOnTheScreen();
    await view.unmount();

    const long = createLedgerWrapper({ data: longTextLedgerData });
    await long.renderScreen(<CategoriesScreen />);
    const longName = longTextLedgerData.categories.find(
      (item) => item.id === 'cat_long'
    )?.name;
    expect(longName).toBeTruthy();
    expect(screen.getByTestId('category-name-cat_long')).toHaveTextContent(
      longName ?? ''
    );
    expect(
      screen.getByRole('button', {
        name: `${translate(fa, 'fa', 'categories.actions.edit')} ${longName ?? ''}`,
      })
    ).toBeOnTheScreen();
  });

  it('AC-10: keeps 44 pt touch targets, scaled wrapping text, and flexible grids for narrow layouts', async () => {
    const { renderScreen } = createLedgerWrapper({ data: longTextLedgerData });
    await renderScreen(<CategoriesScreen />);

    const root = screen.getByTestId('categories-screen');
    expect(root.props.className).toContain('flex-1');
    expect(root.props.className).not.toMatch(/\bw-\[/);

    const addButton = screen.getByTestId('categories-add-button');
    expect(addButton.props.className).toContain('min-h-11');
    expect(addButton.props.className).not.toMatch(/\bw-\[/);

    expect(screen.getByTestId('categories-kind-control').props.className).toContain(
      'flex-row'
    );
    for (const tabId of ['categories-kind-expense', 'categories-kind-income']) {
      const tab = screen.getByTestId(tabId);
      expect(tab.props.className).toContain('min-h-11');
      expect(tab.props.className).toContain('flex-1');
    }

    // Long literal custom names wrap at the scaled label metrics and the row
    // actions wrap instead of squeezing fixed-width controls.
    const longName = longTextLedgerData.categories.find(
      (item) => item.id === 'cat_long'
    )?.name;
    const nameText = screen.getByTestId('category-name-cat_long');
    expect(nameText).toHaveTextContent(longName ?? '');
    expect(nameText.props.numberOfLines).toBeUndefined();
    expect(nameText.props.allowFontScaling).not.toBe(false);
    expect(StyleSheet.flatten(nameText.props.style)).toMatchObject({
      fontSize: 16.1,
      lineHeight: 25.3,
    });
    for (const actionId of ['category-edit-cat_long', 'category-archive-cat_long']) {
      expect(screen.getByTestId(actionId).props.className).toContain('min-h-11');
    }

    await fireEvent.press(addButton);
    expect(screen.getByTestId('category-icon-grid').props.className).toContain(
      'flex-wrap'
    );
    expect(screen.getByTestId('category-color-grid').props.className).toContain(
      'flex-wrap'
    );
    const iconButton = screen.getByTestId('category-icon-food');
    expect(iconButton.props.className).toContain('h-11');
    expect(iconButton.props.className).toContain('w-11');
    expect(
      screen.getByTestId('category-color-chart-1').props.className
    ).toContain('min-h-11');
    expect(
      screen.getByTestId('category-save-button').props.className
    ).toContain('min-h-11');
    expect(
      screen.getByTestId('category-cancel-button').props.className
    ).toContain('min-h-11');

    const nameInput = screen.getByTestId('category-name-input');
    expect(nameInput.props.allowFontScaling).not.toBe(false);
    expect(StyleSheet.flatten(nameInput.props.style)).toMatchObject({
      fontSize: 18.4,
      lineHeight: 29.9,
    });
    expect(screen.queryByText(/categories\.[a-zA-Z.]+/)).toBeNull();
  });
});
