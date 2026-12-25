import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { useAppearance } from '@/lib/appearance/appearance-context';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { isolateLtrRun } from '@/lib/i18n';
import {
  defaultAppearance,
  persianDarkAppearance,
} from '@/lib/settings/mock/fixtures';

import { AmountInput } from '../amount-input';
import { AmountText } from '../amount-text';
import { AppText } from '../app-text';
import { Button } from '../button';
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

describe('AppText font scale (AC-3)', () => {
  it('scales text metrics by the provider font size and updates live', async () => {
    function FontScaleHarness() {
      const { updateAppearance } = useAppearance();
      return (
        <>
          <AppText testID="body-sample" role="body">
            Sample
          </AppText>
          <Button
            onPress={() => {
              void updateAppearance({ fontScale: 'large' });
            }}>
            Grow
          </Button>
        </>
      );
    }

    const { Wrapper } = createAppearanceWrapper({ settings: defaultAppearance });
    await render(
      <Wrapper>
        <FontScaleHarness />
      </Wrapper>
    );

    const body = () => StyleSheet.flatten(screen.getByTestId('body-sample').props.style);
    expect(body()).toMatchObject({ fontSize: 16, lineHeight: 24 });

    await fireEvent.press(screen.getByRole('button', { name: 'Grow' }));
    await waitFor(() => expect(body()).toMatchObject({ fontSize: 18.4, lineHeight: 27.6 }));
  });

  it('uses the taller Persian body line height with small scale', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: {
        ...defaultAppearance,
        language: 'fa',
        fontScale: 'small',
      },
    });
    await render(
      <Wrapper>
        <AppText testID="fa-body" role="body">
          نمونه
        </AppText>
        <AppText testID="fa-label" role="label">
          برچسب
        </AppText>
      </Wrapper>
    );

    expect(StyleSheet.flatten(screen.getByTestId('fa-body').props.style)).toMatchObject({
      fontSize: 14.4,
      lineHeight: 23.4,
    });
    expect(StyleSheet.flatten(screen.getByTestId('fa-label').props.style)).toMatchObject({
      fontSize: 12.6,
      lineHeight: 19.8,
    });
  });
});

describe('AppText locale direction', () => {
  it('sets RTL writing direction but keeps logical start/end alignment for Persian', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, language: 'fa' },
    });
    await render(
      <Wrapper>
        <AppText testID="fa-start">شروع</AppText>
        <AppText testID="fa-end" align="end">
          پایان
        </AppText>
        <AppText testID="fa-center" align="center">
          وسط
        </AppText>
      </Wrapper>
    );

    expect(StyleSheet.flatten(screen.getByTestId('fa-start').props.style)).toMatchObject({
      writingDirection: 'rtl',
      textAlign: 'start',
    });
    expect(StyleSheet.flatten(screen.getByTestId('fa-end').props.style)).toMatchObject({
      writingDirection: 'rtl',
      textAlign: 'end',
    });
    expect(StyleSheet.flatten(screen.getByTestId('fa-center').props.style)).toMatchObject({
      writingDirection: 'rtl',
      textAlign: 'center',
    });
  });

  it('uses LTR writing direction and logical start/end alignment for English', async () => {
    const { Wrapper } = createAppearanceWrapper({ settings: defaultAppearance });
    await render(
      <Wrapper>
        <AppText testID="en-start">Start</AppText>
        <AppText testID="en-end" align="end">
          End
        </AppText>
      </Wrapper>
    );

    expect(StyleSheet.flatten(screen.getByTestId('en-start').props.style)).toMatchObject({
      writingDirection: 'ltr',
      textAlign: 'start',
    });
    expect(StyleSheet.flatten(screen.getByTestId('en-end').props.style)).toMatchObject({
      writingDirection: 'ltr',
      textAlign: 'end',
    });
  });
});

describe('Rial display in money primitives (AC-7)', () => {
  it('shows amounts ×10 with the Rial label in English', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, currencyDisplay: 'rial' },
    });
    await render(
      <Wrapper>
        <AmountText amount={12500} showUnit />
      </Wrapper>
    );

    expect(screen.getByLabelText('125,000 Rial')).toBeOnTheScreen();
  });

  it('shows Persian digits and Rial label for signed expense amounts', async () => {
    const { Wrapper } = createAppearanceWrapper({ settings: persianDarkAppearance });
    await render(
      <Wrapper>
        <AmountText amount={-480000} kind="expense" showUnit />
      </Wrapper>
    );

    expect(screen.getByLabelText('هزینه −۴٬۸۰۰٬۰۰۰ ریال')).toBeOnTheScreen();
  });

  it('isolates signed amounts LTR and renders the currency unit as a separate muted run', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: persianDarkAppearance,
    });
    await render(
      <Wrapper>
        <AmountText amount={-480000} kind="expense" showUnit />
      </Wrapper>
    );

    const container = screen.getByLabelText('هزینه −۴٬۸۰۰٬۰۰۰ ریال');
    const amount = within(container).getByText(
      isolateLtrRun('−۴٬۸۰۰٬۰۰۰')
    );
    expect(StyleSheet.flatten(amount.props.style)).toMatchObject({
      writingDirection: 'ltr',
    });
    expect(amount.props.numberOfLines).toBe(1);
    expect(amount.props.adjustsFontSizeToFit).toBe(true);
    expect(amount.props.className).toContain('text-expense');
    const unit = within(container).getByText('ریال');
    expect(unit.props.className).toContain('text-text-muted');
    expect(StyleSheet.flatten(unit.props.style)).toMatchObject({
      writingDirection: 'rtl',
    });
  });

  it('restores exact Toman display when Rial display is turned off', async () => {
    function CurrencyHarness() {
      const { updateAppearance } = useAppearance();
      return (
        <>
          <AmountText amount={12500} showUnit />
          <Button
            onPress={() => {
              void updateAppearance({ currencyDisplay: 'toman' });
            }}>
            Use Toman
          </Button>
        </>
      );
    }

    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, currencyDisplay: 'rial' },
    });
    await render(
      <Wrapper>
        <CurrencyHarness />
      </Wrapper>
    );

    expect(screen.getByLabelText('125,000 Rial')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Use Toman' }));
    await waitFor(() => expect(screen.getByLabelText('12,500 Toman')).toBeOnTheScreen());
    expect(screen.queryByLabelText('125,000 Rial')).toBeNull();
  });

  it('keeps amount inputs labelled and stored in Toman even with Rial display on', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, currencyDisplay: 'rial' },
    });
    await render(
      <Wrapper>
        <AmountInput label="Amount" value="12500" onChangeText={() => {}} />
      </Wrapper>
    );

    expect(screen.getByLabelText('Amount').props.value).toBe('12500');
    expect(screen.getByText('Toman')).toBeOnTheScreen();
    expect(screen.queryByText('Rial')).toBeNull();
  });
});

describe('TextField font scale (AC-3)', () => {
  it('scales input text for body and title roles', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, fontScale: 'large' },
    });
    await render(
      <Wrapper>
        <TextField
          label="Note"
          value=""
          onChangeText={() => {}}
          testID="note-input"
        />
        <TextField
          label="Amount"
          textRole="title"
          value=""
          onChangeText={() => {}}
          testID="amount-input"
        />
        <AmountInput label="Quick amount" value="1000" onChangeText={() => {}} />
      </Wrapper>
    );

    expect(
      StyleSheet.flatten(screen.getByTestId('note-input').props.style)
    ).toMatchObject({ fontSize: 18.4, lineHeight: 27.6 });
    expect(
      StyleSheet.flatten(screen.getByTestId('amount-input').props.style)
    ).toMatchObject({ fontSize: 27.6, lineHeight: 39.1 });
    // AmountInput renders internally with the title role.
    expect(
      StyleSheet.flatten(screen.getByLabelText('Quick amount').props.style)
    ).toMatchObject({ fontSize: 27.6, lineHeight: 39.1 });
  });
});
