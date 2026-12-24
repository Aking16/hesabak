import { fireEvent, render, screen } from '@testing-library/react-native';

import { todayDateString } from '@/lib/finance/calendar';
import type { Calendar, DateString } from '@/lib/finance/types';
import { formatDate, formatNumber, I18nProvider } from '@/lib/i18n';

import { DatePickerSheet } from '../date-picker-sheet';

const mockHostProps: Record<string, unknown>[] = [];

jest.mock('@expo/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  type MockPickerItemProps = {
    label: string;
    value: string | number;
    __onValueChange?: (value: string | number) => void;
    __pickerTestID?: string;
  };

  function Host(props: {
    children?: import('react').ReactNode;
    [key: string]: unknown;
  }) {
    mockHostProps.push(props);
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
    const viewProps = {
      testID: props.testID,
      accessibilityLabel: props.accessibilityLabel,
      accessibilityValue: { text: String(props.selectedValue) },
      onValueChange: props.onValueChange,
    };
    return React.createElement(
      RN.View,
      viewProps,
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

type SheetOptions = {
  locale?: 'fa' | 'en';
  calendar?: Calendar;
  value?: DateString;
  title?: string;
  visible?: boolean;
  minimumDate?: DateString;
  maximumDate?: DateString;
  testID?: string;
  onConfirm?: (date: DateString) => void;
  onDismiss?: () => void;
};

async function renderSheet(options: SheetOptions = {}) {
  const {
    locale = 'en',
    calendar = 'gregorian',
    value = '2026-03-21',
    title = locale === 'fa' ? 'انتخاب تاریخ' : 'Pick a date',
    visible = true,
    minimumDate,
    maximumDate,
    testID,
    onConfirm = jest.fn(),
    onDismiss = jest.fn(),
  } = options;

  const build = (overrides: SheetOptions = {}) => (
    <I18nProvider initialLocale={locale}>
      <DatePickerSheet
        visible={overrides.visible ?? visible}
        onDismiss={onDismiss}
        value={overrides.value ?? value}
        calendar={overrides.calendar ?? calendar}
        onConfirm={onConfirm}
        title={overrides.title ?? title}
        minimumDate={overrides.minimumDate ?? minimumDate}
        maximumDate={overrides.maximumDate ?? maximumDate}
        testID={overrides.testID ?? testID}
      />
    </I18nProvider>
  );

  const utils = await render(build());
  return {
    ...utils,
    rerenderSheet: async (overrides: SheetOptions = {}) => {
      await utils.rerender(build(overrides));
    },
    onConfirm,
    onDismiss,
  };
}

describe('<DatePickerSheet />', () => {
  beforeEach(() => {
    mockHostProps.length = 0;
    jest.clearAllMocks();
  });

  it('renders Jalali months and Persian digits/labels in RTL', async () => {
    const { onConfirm } = await renderSheet({
      locale: 'fa',
      calendar: 'jalali',
      value: '2026-03-20',
      maximumDate: '2026-03-21',
    });

    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-20', 'fa', 'jalali')
    );
    expect(screen.getByText('فروردین')).toBeOnTheScreen();
    expect(screen.getByText('اسفند')).toBeOnTheScreen();
    expect(screen.queryByText('مارس')).toBeNull();
    expect(screen.getByTestId('date-picker-day-item-29')).toHaveTextContent(
      formatNumber(29, 'fa')
    );
    expect(screen.getByTestId('date-picker-year-item-1404')).toHaveTextContent('۱۴۰۴');
    expect(screen.getByTestId('date-picker-year').props.accessibilityValue).toEqual({
      text: '1404',
    });
    expect(screen.getByTestId('date-picker-month').props.accessibilityValue).toEqual({
      text: '12',
    });
    expect(screen.getByTestId('date-picker-day').props.accessibilityValue).toEqual({
      text: '29',
    });

    expect(mockHostProps).toHaveLength(3);
    for (const props of mockHostProps) {
      expect(props).toMatchObject({
        layoutDirection: 'rightToLeft',
        matchContents: { vertical: true },
      });
      expect(props.colorScheme).toBeDefined();
      expect(props.seedColor).toBeDefined();
    }

    await fireEvent.press(screen.getByRole('button', { name: 'انجام شد' }));
    expect(onConfirm).toHaveBeenCalledWith('2026-03-20');
  });

  it('renders Jalali month transliteration for English locale', async () => {
    await renderSheet({
      locale: 'en',
      calendar: 'jalali',
      value: '2026-03-20',
      maximumDate: '2026-03-21',
    });

    expect(screen.getByText('Farvardin')).toBeOnTheScreen();
    expect(screen.getByText('Esfand')).toBeOnTheScreen();
    expect(screen.getByText('1404')).toBeOnTheScreen();
    expect(screen.queryByText('March')).toBeNull();
  });

  it('renders Gregorian months and Latin digits in LTR', async () => {
    await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: '2026-03-21',
      maximumDate: '2026-03-21',
    });

    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-21', 'en', 'gregorian')
    );
    expect(screen.getByText('March')).toBeOnTheScreen();
    expect(screen.getByText('January')).toBeOnTheScreen();
    expect(screen.queryByText('فروردین')).toBeNull();
    expect(screen.getByText('2026')).toBeOnTheScreen();
    expect(screen.getByTestId('date-picker-day-item-21')).toHaveTextContent('21');

    expect(mockHostProps).toHaveLength(3);
    for (const props of mockHostProps) {
      expect(props).toMatchObject({
        layoutDirection: 'leftToRight',
        matchContents: { vertical: true },
      });
    }
  });

  it('clamps the selected day when the Jalali year changes from leap to non-leap Esfand', async () => {
    const { onConfirm } = await renderSheet({
      locale: 'fa',
      calendar: 'jalali',
      value: '2025-03-20',
      maximumDate: '2026-03-21',
    });

    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2025-03-20', 'fa', 'jalali')
    );

    await fireEvent(screen.getByTestId('date-picker-year'), 'valueChange', 1404);

    expect(screen.queryByTestId('date-picker-day-item-30')).toBeNull();
    expect(screen.getByTestId('date-picker-day').props.accessibilityValue).toEqual({
      text: '29',
    });
    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-20', 'fa', 'jalali')
    );

    await fireEvent.press(screen.getByRole('button', { name: 'انجام شد' }));
    expect(onConfirm).toHaveBeenCalledWith('2026-03-20');
  });

  it('clamps the selected day when the Gregorian month shortens', async () => {
    const { onConfirm } = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: '2025-03-31',
    });

    await fireEvent(screen.getByTestId('date-picker-month'), 'valueChange', 4);
    expect(screen.queryByTestId('date-picker-day-item-31')).toBeNull();
    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2025-04-30', 'en', 'gregorian')
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onConfirm).toHaveBeenCalledWith('2025-04-30');
  });

  it('clamps Feb 29 to Feb 28 when the Gregorian year becomes non-leap', async () => {
    const { onConfirm } = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: '2024-02-29',
    });

    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2024-02-29', 'en', 'gregorian')
    );
    await fireEvent(screen.getByTestId('date-picker-year'), 'valueChange', 2025);
    expect(screen.getByTestId('date-picker-day').props.accessibilityValue).toEqual({
      text: '28',
    });
    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2025-02-28', 'en', 'gregorian')
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onConfirm).toHaveBeenCalledWith('2025-02-28');
  });

  it('clamps future/max dates and restricts picker options to the allowed range', async () => {
    const { onConfirm } = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: '2026-03-25',
      maximumDate: '2026-03-21',
    });

    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-21', 'en', 'gregorian')
    );
    expect(screen.queryByTestId('date-picker-year-item-2027')).toBeNull();
    expect(screen.queryByTestId('date-picker-month-item-4')).toBeNull();
    expect(screen.queryByTestId('date-picker-day-item-22')).toBeNull();

    await fireEvent(screen.getByTestId('date-picker-year'), 'valueChange', 2027);
    await fireEvent(screen.getByTestId('date-picker-month'), 'valueChange', 12);
    await fireEvent(screen.getByTestId('date-picker-day'), 'valueChange', 31);
    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-21', 'en', 'gregorian')
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onConfirm).toHaveBeenCalledWith('2026-03-21');
  });

  it('defaults maximumDate to today and never exposes a future year', async () => {
    const today = todayDateString();
    const todayYear = Number(today.slice(0, 4));
    const { onConfirm } = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: today,
    });

    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate(today, 'en', 'gregorian')
    );
    expect(screen.queryByTestId(`date-picker-year-item-${todayYear + 1}`)).toBeNull();
    expect(screen.getByTestId(`date-picker-year-item-${todayYear}`)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Today' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onConfirm).toHaveBeenCalledWith(today);
  });

  it('Today clamps to maximumDate, Cancel dismisses only, Done confirms', async () => {
    const { onConfirm, onDismiss } = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: '2026-03-10',
      maximumDate: '2026-03-21',
    });

    await fireEvent.press(screen.getByRole('button', { name: 'Today' }));
    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-21', 'en', 'gregorian')
    );
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onConfirm).toHaveBeenCalledWith('2026-03-21');
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('resets the draft whenever the sheet opens and falls back on invalid input', async () => {
    const { rerenderSheet, onConfirm } = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: '2026-03-10',
      maximumDate: '2026-03-21',
    });

    await fireEvent(screen.getByTestId('date-picker-year'), 'valueChange', 2024);
    expect(screen.getByTestId('date-picker-year').props.accessibilityValue).toEqual({
      text: '2024',
    });

    await rerenderSheet({ visible: false });
    await rerenderSheet({ visible: true, value: '2026-03-15' });
    expect(screen.getByTestId('date-picker-preview')).toHaveTextContent(
      formatDate('2026-03-15', 'en', 'gregorian')
    );
    expect(screen.getByTestId('date-picker-year').props.accessibilityValue).toEqual({
      text: '2026',
    });

    const today = todayDateString();
    const invalid = await renderSheet({
      locale: 'en',
      calendar: 'gregorian',
      value: 'not-a-date',
    });
    const previews = screen.getAllByTestId('date-picker-preview');
    expect(previews[previews.length - 1]).toHaveTextContent(
      formatDate(today, 'en', 'gregorian')
    );
    const doneButtons = screen.getAllByRole('button', { name: 'Done' });
    await fireEvent.press(doneButtons[doneButtons.length - 1]);
    expect(invalid.onConfirm).toHaveBeenCalledWith(today);
    expect(rerenderSheet).toBeDefined();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
