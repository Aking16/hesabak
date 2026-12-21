import { fireEvent, render, screen } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { formatDate, I18nProvider, translate } from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';

import { CalendarPicker } from '../components/calendar-picker';
import { LanguagePicker } from '../components/language-picker';
import { OnboardingProgress } from '../components/onboarding-progress';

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

type WithLocaleProps = PropsWithChildren<{ locale?: 'fa' | 'en' }>;

function WithLocale({ locale = 'en', children }: WithLocaleProps) {
  return <I18nProvider locale={locale}>{children}</I18nProvider>;
}

function text(key: TranslationKey, params?: TranslationParams): string {
  return translate(en, 'en', key, params);
}

function textFa(key: TranslationKey, params?: TranslationParams): string {
  return translate(fa, 'fa', key, params);
}

type JsonNode = {
  props?: Record<string, unknown>;
  children?: unknown;
};

function collectNodes(
  node: unknown,
  predicate: (props: Record<string, unknown>) => boolean,
  result: Record<string, unknown>[] = []
): Record<string, unknown>[] {
  if (node === null || node === undefined || typeof node !== 'object') {
    return result;
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      collectNodes(child, predicate, result);
    }
    return result;
  }
  const record = node as JsonNode;
  if (record.props && predicate(record.props)) {
    result.push(record.props);
  }
  if (record.children !== undefined) {
    collectNodes(record.children, predicate, result);
  }
  return result;
}

function collectClassNames(node: unknown, result: string[] = []): string[] {
  const props = collectNodes(node, (item) => typeof item.className === 'string');
  for (const item of props) {
    if (typeof item.className === 'string') {
      result.push(item.className);
    }
  }
  return result;
}

describe('<OnboardingProgress />', () => {
  it('renders the English step 1 label and progressbar accessibility value', async () => {
    await render(
      <WithLocale locale="en">
        <OnboardingProgress step={1} />
      </WithLocale>
    );

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      '1 of 2'
    );
    const bar = screen.getByRole('progressbar', { name: '1 of 2' });
    expect(bar.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 50,
      text: '1 of 2',
    });
  });

  it('renders localized Persian digits for step 1', async () => {
    await render(
      <WithLocale locale="fa">
        <OnboardingProgress step={1} />
      </WithLocale>
    );

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      '۱ از ۲'
    );
    const bar = screen.getByRole('progressbar', { name: '۱ از ۲' });
    expect(bar.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 50,
      text: '۱ از ۲',
    });
  });

  it('renders step 2 of 2 with full progress in English and Persian', async () => {
    const enView = await render(
      <WithLocale locale="en">
        <OnboardingProgress step={2} total={2} />
      </WithLocale>
    );

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      '2 of 2'
    );
    expect(
      screen.getByRole('progressbar', { name: '2 of 2' }).props.accessibilityValue
    ).toEqual({
      min: 0,
      max: 100,
      now: 100,
      text: '2 of 2',
    });
    await enView.unmount();

    await render(
      <WithLocale locale="fa">
        <OnboardingProgress step={2} total={2} />
      </WithLocale>
    );

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      '۲ از ۲'
    );
    expect(
      screen.getByRole('progressbar', { name: '۲ از ۲' }).props.accessibilityValue
    ).toEqual({
      min: 0,
      max: 100,
      now: 100,
      text: '۲ از ۲',
    });
  });
});

describe('<LanguagePicker />', () => {
  it('renders Persian before English as radio cards with selected check state and calls onChange', async () => {
    const onChange = jest.fn();
    await render(
      <WithLocale locale="en">
        <LanguagePicker value="en" onChange={onChange} />
      </WithLocale>
    );

    expect(
      screen.getByRole('header', { name: text('onboarding.language.title') })
    ).toBeOnTheScreen();
    const radioGroups = collectNodes(
      screen.toJSON(),
      (props) => props.accessibilityRole === 'radiogroup'
    );
    expect(radioGroups).toHaveLength(1);

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(radios[0]?.props.testID).toBe('onboarding-language-fa');
    expect(radios[1]?.props.testID).toBe('onboarding-language-en');

    const faCard = screen.getByTestId('onboarding-language-fa');
    const enCard = screen.getByTestId('onboarding-language-en');
    expect(faCard.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });
    expect(enCard.props.accessibilityState).toEqual({
      checked: true,
      disabled: false,
    });
    expect(faCard.props.accessibilityLabel).toBe(text('onboarding.language.fa'));
    expect(enCard.props.accessibilityLabel).toBe(text('onboarding.language.en'));
    expect(screen.queryByTestId('onboarding-language-fa-check')).toBeNull();
    expect(screen.getByTestId('onboarding-language-en-check')).toBeOnTheScreen();

    await fireEvent.press(faCard);
    expect(onChange).toHaveBeenCalledWith('fa');
  });

  it('re-emits the current language when the selected card is pressed', async () => {
    const onChange = jest.fn();
    await render(
      <WithLocale locale="en">
        <LanguagePicker value="en" onChange={onChange} />
      </WithLocale>
    );

    await fireEvent.press(screen.getByTestId('onboarding-language-en'));
    expect(onChange).toHaveBeenCalledWith('en');
  });

  it('renders Persian labels from the fa dictionary and marks disabled cards', async () => {
    const onChange = jest.fn();
    await render(
      <WithLocale locale="fa">
        <LanguagePicker value="fa" onChange={onChange} disabled />
      </WithLocale>
    );

    expect(
      screen.getByRole('header', { name: textFa('onboarding.language.title') })
    ).toBeOnTheScreen();

    const faCard = screen.getByTestId('onboarding-language-fa');
    const enCard = screen.getByTestId('onboarding-language-en');
    expect(faCard.props.accessibilityLabel).toBe(textFa('onboarding.language.fa'));
    expect(enCard.props.accessibilityLabel).toBe(textFa('onboarding.language.en'));
    expect(faCard.props.accessibilityState).toEqual({
      checked: true,
      disabled: true,
    });
    expect(enCard.props.accessibilityState).toEqual({
      checked: false,
      disabled: true,
    });
    expect(screen.getByTestId('onboarding-language-fa-check')).toBeOnTheScreen();
    expect(screen.queryByTestId('onboarding-language-en-check')).toBeNull();
    expect(screen.getByText(textFa('onboarding.language.fa'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('onboarding.language.en'))).toBeOnTheScreen();
    expect(textFa('onboarding.language.fa')).toBe('فارسی');
    expect(textFa('onboarding.language.fa')).toContain('ی');

    await fireEvent.press(enCard);
    await fireEvent.press(faCard);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('<CalendarPicker />', () => {
  it('reflects the selected calendar, exposes option order/state, and calls onChange', async () => {
    const onChange = jest.fn();
    await render(
      <WithLocale locale="en">
        <CalendarPicker value="jalali" onChange={onChange} />
      </WithLocale>
    );

    expect(
      screen.getByRole('header', { name: text('onboarding.calendar.title') })
    ).toBeOnTheScreen();

    const control = screen.getByTestId('onboarding-calendar-control');
    expect(control.props.accessibilityRole).toBe('tablist');
    expect(control.props.accessibilityLabel).toBe(
      text('onboarding.calendar.title')
    );

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(2);
    expect(tabs[0]?.props.testID).toBe('onboarding-calendar-jalali');
    expect(tabs[1]?.props.testID).toBe('onboarding-calendar-gregorian');
    expect(tabs[0]?.props.accessibilityLabel).toBe(
      text('onboarding.calendar.jalali')
    );
    expect(tabs[1]?.props.accessibilityLabel).toBe(
      text('onboarding.calendar.gregorian')
    );
    expect(tabs[0]?.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(tabs[1]?.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });

    expect(
      screen.getByTestId('onboarding-calendar-meaning')
    ).toHaveTextContent(text('onboarding.calendar.meaning'));
    expect(screen.getByTestId('onboarding-calendar-sample-box')).toBeOnTheScreen();
    expect(
      screen.getByText(text('onboarding.calendar.sampleLabel'))
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('onboarding-calendar-sample')
    ).toHaveTextContent(formatDate('2026-11-20', 'en', 'jalali'));

    await fireEvent.press(screen.getByTestId('onboarding-calendar-gregorian'));
    expect(onChange).toHaveBeenCalledWith('gregorian');
  });

  it('updates the live sample date when the selected calendar changes', async () => {
    const onChange = jest.fn();
    const view = await render(
      <WithLocale locale="en">
        <CalendarPicker value="jalali" onChange={onChange} />
      </WithLocale>
    );

    expect(
      screen.getByTestId('onboarding-calendar-sample')
    ).toHaveTextContent(formatDate('2026-11-20', 'en', 'jalali'));

    await view.rerender(
      <WithLocale locale="en">
        <CalendarPicker value="gregorian" onChange={onChange} />
      </WithLocale>
    );

    expect(
      screen.getByTestId('onboarding-calendar-sample')
    ).toHaveTextContent(formatDate('2026-11-20', 'en', 'gregorian'));
    expect(
      screen.getByTestId('onboarding-calendar-gregorian').props.accessibilityState
    ).toEqual({
      selected: true,
      disabled: false,
    });
    expect(
      screen.getByTestId('onboarding-calendar-jalali').props.accessibilityState
    ).toEqual({
      selected: false,
      disabled: false,
    });
  });

  it('renders Persian copy with ZWNJ and formats the sample from the explicit calendar, not the locale', async () => {
    const onChange = jest.fn();
    const view = await render(
      <WithLocale locale="fa">
        <CalendarPicker value="jalali" onChange={onChange} />
      </WithLocale>
    );

    expect(
      screen.getByRole('header', { name: textFa('onboarding.calendar.title') })
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId('onboarding-calendar-meaning')
    ).toHaveTextContent(textFa('onboarding.calendar.meaning'));
    expect(textFa('onboarding.calendar.meaning')).toContain('\u200C');
    expect(textFa('onboarding.calendar.meaning')).toContain('ک');
    expect(textFa('onboarding.calendar.meaning')).toContain('ی');
    expect(
      screen.getByTestId('onboarding-calendar-sample')
    ).toHaveTextContent(formatDate('2026-11-20', 'fa', 'jalali'));

    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]?.props.accessibilityLabel).toBe(
      textFa('onboarding.calendar.jalali')
    );
    expect(tabs[1]?.props.accessibilityLabel).toBe(
      textFa('onboarding.calendar.gregorian')
    );

    await view.rerender(
      <WithLocale locale="fa">
        <CalendarPicker value="gregorian" onChange={onChange} />
      </WithLocale>
    );

    expect(
      screen.getByTestId('onboarding-calendar-sample')
    ).toHaveTextContent(formatDate('2026-11-20', 'fa', 'gregorian'));
    expect(formatDate('2026-11-20', 'fa', 'gregorian')).not.toBe(
      formatDate('2026-11-20', 'fa', 'jalali')
    );
  });
});

describe('onboarding component layout and accessibility basics', () => {
  it('uses logical, wrapping styles and never leaks raw translation keys', async () => {
    const onChangeLanguage = jest.fn();
    const onChangeCalendar = jest.fn();
    await render(
      <WithLocale locale="fa">
        <View>
          <OnboardingProgress step={1} />
          <LanguagePicker value="fa" onChange={onChangeLanguage} />
          <CalendarPicker value="jalali" onChange={onChangeCalendar} />
        </View>
      </WithLocale>
    );

    expect(screen.queryByText(/onboarding\.[a-zA-Z.]+/)).toBeNull();
    expect(JSON.stringify(screen.toJSON())).not.toMatch(/onboarding\.[a-zA-Z.]+/);

    const progressRoot = screen.getByTestId('onboarding-progress');
    expect(progressRoot.props.className).toContain('gap-2');
    expect(progressRoot.props.className).not.toMatch(/\bw-\[/);

    for (const language of ['fa', 'en'] as const) {
      const card = screen.getByTestId(`onboarding-language-${language}`);
      expect(card.props.className).toContain('min-h-12');
      expect(card.props.className).not.toMatch(/\bw-\[/);
      expect(card.props.accessibilityState.checked).toBe(language === 'fa');
    }

    const radioGroups = collectNodes(
      screen.toJSON(),
      (props) => props.accessibilityRole === 'radiogroup'
    );
    expect(radioGroups).toHaveLength(1);
    expect(radioGroups[0]?.className).toContain('gap-2');
    expect(radioGroups[0]?.className).not.toMatch(/\bw-\[/);

    const control = screen.getByTestId('onboarding-calendar-control');
    expect(control.props.className).toContain('flex-row');
    expect(control.props.className).not.toMatch(/\bw-\[/);

    for (const id of [
      'onboarding-calendar-jalali',
      'onboarding-calendar-gregorian',
    ]) {
      const tab = screen.getByTestId(id);
      expect(tab.props.className).toContain('min-h-11');
      expect(tab.props.className).toContain('flex-1');
      expect(tab.props.className).not.toMatch(/\bw-\[/);
    }

    const sampleBox = screen.getByTestId('onboarding-calendar-sample-box');
    expect(sampleBox.props.className).not.toMatch(/\bw-\[/);

    const classNames = collectClassNames(screen.toJSON());
    expect(classNames.length).toBeGreaterThan(0);
    for (const className of classNames) {
      expect(className).not.toMatch(/\bw-\[/);
    }

    for (const id of [
      'onboarding-progress-label',
      'onboarding-calendar-meaning',
      'onboarding-calendar-sample',
    ]) {
      expect(screen.getByTestId(id).props.numberOfLines).toBeUndefined();
    }
    expect(
      screen.getByText(textFa('onboarding.language.fa')).props.numberOfLines
    ).toBeUndefined();
    expect(
      screen.getByText(textFa('onboarding.language.en')).props.numberOfLines
    ).toBeUndefined();
    expect(
      screen.getByText(textFa('onboarding.calendar.jalali')).props.numberOfLines
    ).toBeUndefined();
    expect(
      screen.getByText(textFa('onboarding.calendar.gregorian')).props.numberOfLines
    ).toBeUndefined();

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      textFa('onboarding.progress', { step: 1, total: 2 })
    );
    expect(
      screen.getByTestId('onboarding-calendar-meaning')
    ).toHaveTextContent(textFa('onboarding.calendar.meaning'));
    expect(
      screen.getByRole('header', { name: textFa('onboarding.language.title') })
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('header', { name: textFa('onboarding.calendar.title') })
    ).toBeOnTheScreen();
  });
});
