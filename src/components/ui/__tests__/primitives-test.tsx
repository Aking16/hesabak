import { fireEvent, render, screen } from '@testing-library/react-native';

import { formatNumber, I18nProvider } from '@/lib/i18n';

import { AmountText } from '../amount-text';
import { icon } from '../app-icon';
import { Button } from '../button';
import { IconButton } from '../icon-button';
import { ProgressBar } from '../progress-bar';
import { SegmentedControl } from '../segmented-control';
import { TextField } from '../text-field';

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

type WithLocaleProps = {
  locale?: 'fa' | 'en';
  children: React.ReactNode;
};

function WithLocale({ locale = 'en', children }: WithLocaleProps) {
  return <I18nProvider initialLocale={locale}>{children}</I18nProvider>;
}

describe('Button', () => {
  it('exposes role, label, state and press handling', async () => {
    const onPress = jest.fn();
    await render(
      <WithLocale>
        <Button onPress={onPress}>Save</Button>
      </WithLocale>
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.props.accessibilityState).toEqual({ disabled: false, busy: false });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('marks disabled and loading buttons as disabled and busy, blocking presses', async () => {
    const onPress = jest.fn();
    await render(
      <WithLocale>
        <Button loading onPress={onPress}>
          Saving
        </Button>
      </WithLocale>
    );

    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('IconButton', () => {
  it('requires and exposes an accessibility label and disabled state', async () => {
    await render(
      <WithLocale>
        <IconButton icon={icon('plus', 'add')} accessibilityLabel="Add expense" disabled />
      </WithLocale>
    );

    const button = screen.getByRole('button', { name: 'Add expense' });
    expect(button.props.accessibilityState).toEqual({ disabled: true });
  });
});

describe('TextField', () => {
  it('labels the input and announces inline errors as alerts', async () => {
    await render(
      <WithLocale>
        <TextField
          label="Amount"
          value="0"
          onChangeText={() => {}}
          error="Enter an amount greater than zero."
        />
      </WithLocale>
    );

    const input = screen.getByLabelText('Amount');
    expect(input.props['aria-invalid']).toBe(true);
    expect(input.props.accessibilityHint).toBe('Enter an amount greater than zero.');
    const alert = screen.getByRole('alert');
    expect(alert.props.children).toBe('Enter an amount greater than zero.');
    expect(alert.props.accessibilityLiveRegion).toBe('polite');
  });

  it('toggles secure text and updates the reveal button label', async () => {
    await render(
      <WithLocale>
        <TextField label="Password" secure value="secret" onChangeText={() => {}} />
      </WithLocale>
    );

    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeOnTheScreen();
  });
});

describe('SegmentedControl', () => {
  it('exposes tablist/tab roles with selected and disabled state', async () => {
    const onChange = jest.fn();
    await render(
      <WithLocale>
        <SegmentedControl
          testID="period-tabs"
          accessibilityLabel="Period"
          value="month"
          onChange={onChange}
          options={[
            { value: 'day', label: 'Day', testID: 'period-day' },
            { value: 'week', label: 'Week', testID: 'period-week' },
            { value: 'month', label: 'Month', testID: 'period-month' },
          ]}
        />
      </WithLocale>
    );

    const tablist = screen.getByTestId('period-tabs');
    expect(tablist.props.accessibilityRole).toBe('tablist');
    expect(tablist.props.accessibilityLabel).toBe('Period');
    expect(screen.getByTestId('period-month').props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(screen.getByTestId('period-day').props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });
    await fireEvent.press(screen.getByRole('tab', { name: 'Week' }));
    expect(onChange).toHaveBeenCalledWith('week');
  });
});

describe('AmountText', () => {
  it('conveys meaning with sign, arrow and kind name, not colour alone', async () => {
    await render(
      <WithLocale locale="fa">
        <AmountText amount={480000} kind="expense" showUnit />
      </WithLocale>
    );

    const expected = `هزینه −${formatNumber(480000, 'fa')} تومان`;
    expect(screen.getByLabelText(expected)).toBeOnTheScreen();
    expect(screen.getByTestId('symbol-arrow.down.left')).toBeOnTheScreen();
  });

  it('renders plain amounts without a kind prefix', async () => {
    await render(
      <WithLocale locale="en">
        <AmountText amount={1250000} />
      </WithLocale>
    );

    expect(screen.getByLabelText(formatNumber(1250000, 'en'))).toBeOnTheScreen();
  });
});

describe('ProgressBar', () => {
  it('exposes progressbar role and value', async () => {
    await render(
      <WithLocale>
        <ProgressBar
          progress={0.68}
          tone="warning"
          accessibilityLabel="Budget used"
          accessibilityValueText="68%"
        />
      </WithLocale>
    );

    const bar = screen.getByRole('progressbar', { name: 'Budget used' });
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 68, text: '68%' });
  });
});
