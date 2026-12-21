import { fireEvent, screen, waitFor, within } from '@testing-library/react-native';
import { I18nManager, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { formatDate, translate } from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import { createMockAppearanceRepository } from '@/lib/settings/mock/appearance-repository.mock';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';

import { createInitialDraft } from '../schemas/onboarding-draft-schema';
import { collectClassTokens, renderPreferences } from './test-utils';

jest.mock('expo', () => ({
  ...jest.requireActual<typeof import('expo')>('expo'),
  reloadAppAsync: jest.fn(async () => {}),
}));

jest.mock('expo-router', () => {
  const React = jest.requireActual<typeof import('react')>('react');

  function useFocusEffect(callback: () => void | (() => void)) {
    React.useEffect(callback, [callback]);
  }

  return {
    router: { push: jest.fn(), back: jest.fn() },
    useFocusEffect,
  };
});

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

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

function text(key: TranslationKey, params?: TranslationParams): string {
  return translate(en, 'en', key, params);
}

function textFa(key: TranslationKey, params?: TranslationParams): string {
  return translate(fa, 'fa', key, params);
}

describe('<PreferencesScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('AC-1/AC-2/AC-3/AC-4: renders English defaults with Persian-first language order, Gregorian calendar and Toman note', async () => {
    await renderPreferences({ initialLanguage: 'en' });
    await screen.findByTestId('onboarding-preferences-screen');

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      text('onboarding.progress', { step: 1, total: 2 })
    );
    expect(screen.getByTestId('onboarding-privacy')).toHaveTextContent(
      text('onboarding.privacy')
    );

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(radios.map((radio) => radio.props.accessibilityLabel)).toEqual([
      text('onboarding.language.fa'),
      text('onboarding.language.en'),
    ]);
    expect(
      screen.getByTestId('onboarding-language-en').props.accessibilityState
    ).toEqual({ checked: true, disabled: false });
    expect(
      screen.getByTestId('onboarding-language-fa').props.accessibilityState
    ).toEqual({ checked: false, disabled: false });
    expect(screen.getByTestId('onboarding-language-en-check')).toBeOnTheScreen();
    expect(screen.queryByTestId('onboarding-language-fa-check')).toBeNull();

    expect(
      screen.getByTestId('onboarding-calendar-gregorian').props.accessibilityState
    ).toEqual({ selected: true, disabled: false });
    expect(
      screen.getByTestId('onboarding-calendar-jalali').props.accessibilityState
    ).toEqual({ selected: false, disabled: false });
    expect(screen.getByTestId('onboarding-calendar-sample')).toHaveTextContent(
      formatDate('2026-11-20', 'en', 'gregorian')
    );

    const notes = screen.getAllByTestId('onboarding-currency-note');
    expect(notes).toHaveLength(1);
    const note = screen.getByTestId('onboarding-currency-note');
    expect(
      within(note).getByText(text('onboarding.currency.toman'))
    ).toBeOnTheScreen();
    expect(within(note).getByText(text('onboarding.currency.note'))).toBeOnTheScreen();

    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.queryByText(text('settings.appearance.currency.label'))).toBeNull();
    expect(screen.queryByText(text('common.rial'))).toBeNull();
  });

  it('AC-2/AC-3: renders Persian defaults with localized digits, فارسی selected first and Jalali calendar', async () => {
    await renderPreferences({
      settings: { ...defaultAppearance, language: 'fa' },
      initialLanguage: 'fa',
    });
    await screen.findByTestId('onboarding-preferences-screen');

    const progress = textFa('onboarding.progress', { step: 1, total: 2 });
    expect(progress).toBe('۱ از ۲');
    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(progress);
    expect(screen.getByTestId('onboarding-privacy')).toHaveTextContent(
      textFa('onboarding.privacy')
    );
    expect(screen.getByTestId('onboarding-calendar-meaning')).toHaveTextContent(
      textFa('onboarding.calendar.meaning')
    );

    expect(
      screen.getByTestId('onboarding-language-fa').props.accessibilityState
    ).toEqual({ checked: true, disabled: false });
    expect(
      screen.getByTestId('onboarding-language-en').props.accessibilityState
    ).toEqual({ checked: false, disabled: false });
    expect(screen.getByTestId('onboarding-language-fa-check')).toBeOnTheScreen();
    expect(screen.queryByTestId('onboarding-language-en-check')).toBeNull();

    expect(
      screen.getByTestId('onboarding-calendar-jalali').props.accessibilityState
    ).toEqual({ selected: true, disabled: false });
    expect(
      screen.getByTestId('onboarding-calendar-gregorian').props.accessibilityState
    ).toEqual({ selected: false, disabled: false });
    expect(screen.getByTestId('onboarding-calendar-sample')).toHaveTextContent(
      formatDate('2026-11-20', 'fa', 'jalali')
    );
  });

  it('AC-2: switching language updates copy live, persists the choice and shows the restart prompt only on a direction flip', async () => {
    const { appearanceRepository, draftStorage } = await renderPreferences({
      initialLanguage: 'en',
      initialDraft: createInitialDraft('en'),
      includeRestartPrompt: true,
    });
    await screen.findByTestId('onboarding-preferences-screen');
    expect(screen.queryByTestId('restart-prompt')).toBeNull();

    await fireEvent.press(screen.getByTestId('onboarding-language-fa'));

    await waitFor(() =>
      expect(appearanceRepository.getStored()?.language).toBe('fa')
    );
    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent('۱ از ۲');
    expect(screen.getByTestId('onboarding-privacy')).toHaveTextContent(
      textFa('onboarding.privacy')
    );
    expect(screen.getByTestId('onboarding-calendar-meaning')).toHaveTextContent(
      textFa('onboarding.calendar.meaning')
    );
    expect(
      screen.getByTestId('onboarding-language-fa').props.accessibilityState.checked
    ).toBe(true);
    expect(
      screen.getByTestId('onboarding-language-en').props.accessibilityState.checked
    ).toBe(false);
    await waitFor(() => expect(draftStorage.readDraft()?.language).toBe('fa'));

    expect(screen.getByTestId('restart-prompt')).toBeOnTheScreen();
    expect(
      screen.getByRole('header', { name: textFa('appearance.restart.title') })
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('restart-prompt-later'));
    await waitFor(() => expect(screen.queryByTestId('restart-prompt')).toBeNull());

    // Selecting the already-selected language is a no-op: no save, no prompt.
    const updatesBefore = appearanceRepository.updates.length;
    await fireEvent.press(screen.getByTestId('onboarding-language-fa'));
    expect(screen.queryByTestId('restart-prompt')).toBeNull();
    expect(appearanceRepository.updates).toHaveLength(updatesBefore);

    // Switching back to English flips direction again, so the prompt reappears.
    await fireEvent.press(screen.getByTestId('onboarding-language-en'));
    await waitFor(() =>
      expect(appearanceRepository.getStored()?.language).toBe('en')
    );
    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      text('onboarding.progress', { step: 1, total: 2 })
    );
    expect(screen.getByTestId('restart-prompt')).toBeOnTheScreen();
    expect(
      screen.getByRole('header', { name: text('appearance.restart.title') })
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('restart-prompt-later'));
    await waitFor(() => expect(screen.queryByTestId('restart-prompt')).toBeNull());

    await fireEvent.press(screen.getByTestId('onboarding-language-en'));
    expect(screen.queryByTestId('restart-prompt')).toBeNull();
  });

  it('AC-2: a failed appearance save rolls the draft language back and shows the translated error toast', async () => {
    const appearanceRepository = createMockAppearanceRepository({
      initial: defaultAppearance,
    });
    appearanceRepository.failNextUpdate('write_failed');

    const { draftStorage } = await renderPreferences({
      initialLanguage: 'en',
      initialDraft: createInitialDraft('en'),
      appearanceRepository,
      includeRestartPrompt: true,
    });
    await screen.findByTestId('onboarding-preferences-screen');

    await fireEvent.press(screen.getByTestId('onboarding-language-fa'));

    await waitFor(() =>
      expect(
        screen.getByText(text('appearance.error.saveFailed'))
      ).toBeOnTheScreen()
    );
    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      text('onboarding.progress', { step: 1, total: 2 })
    );
    expect(screen.getByTestId('onboarding-privacy')).toHaveTextContent(
      text('onboarding.privacy')
    );
    expect(
      screen.getByTestId('onboarding-language-en').props.accessibilityState.checked
    ).toBe(true);
    expect(
      screen.getByTestId('onboarding-language-fa').props.accessibilityState.checked
    ).toBe(false);
    expect(screen.queryByTestId('restart-prompt')).toBeNull();
    expect(appearanceRepository.getStored()?.language).toBe('en');
    await waitFor(() => expect(draftStorage.readDraft()?.language).toBe('en'));
  });

  it('AC-3: calendar override updates the live sample, persists, and survives language switches', async () => {
    const { draftStorage } = await renderPreferences({ initialLanguage: 'en' });
    await screen.findByTestId('onboarding-preferences-screen');
    expect(screen.getByTestId('onboarding-calendar-sample')).toHaveTextContent(
      formatDate('2026-11-20', 'en', 'gregorian')
    );

    await fireEvent.press(screen.getByTestId('onboarding-calendar-jalali'));

    expect(screen.getByTestId('onboarding-calendar-sample')).toHaveTextContent(
      formatDate('2026-11-20', 'en', 'jalali')
    );
    expect(
      screen.getByTestId('onboarding-calendar-jalali').props.accessibilityState.selected
    ).toBe(true);
    await waitFor(() => expect(draftStorage.readDraft()?.calendar).toBe('jalali'));

    await fireEvent.press(screen.getByTestId('onboarding-language-fa'));
    await waitFor(() =>
      expect(screen.getByTestId('onboarding-calendar-sample')).toHaveTextContent(
        formatDate('2026-11-20', 'fa', 'jalali')
      )
    );
    expect(
      screen.getByTestId('onboarding-calendar-jalali').props.accessibilityState.selected
    ).toBe(true);
    expect(draftStorage.readDraft()?.calendar).toBe('jalali');

    await fireEvent.press(screen.getByTestId('onboarding-language-en'));
    await waitFor(() =>
      expect(screen.getByTestId('onboarding-calendar-sample')).toHaveTextContent(
        formatDate('2026-11-20', 'en', 'jalali')
      )
    );
    expect(
      screen.getByTestId('onboarding-calendar-jalali').props.accessibilityState.selected
    ).toBe(true);
    await waitFor(() => expect(draftStorage.readDraft()?.language).toBe('en'));
    expect(draftStorage.readDraft()?.calendar).toBe('jalali');
  });

  it('AC-1/AC-7: Continue persists the account step and navigates once', async () => {
    const { draftStorage } = await renderPreferences({ initialLanguage: 'en' });
    await screen.findByTestId('onboarding-preferences-screen');

    await fireEvent.press(screen.getByTestId('onboarding-continue-button'));

    await waitFor(() => expect(draftStorage.readDraft()?.screen).toBe('account'));
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith('/account');
    expect(screen.getByTestId('onboarding-continue-button')).toBeOnTheScreen();
  });

  it('AC-8: layout avoids fixed widths and numberOfLines, keeps 44pt targets and never renders raw keys', async () => {
    await renderPreferences({ initialLanguage: 'en' });
    await screen.findByTestId('onboarding-preferences-screen');

    expect(
      screen.getByTestId('onboarding-preferences-screen').props.className
    ).toContain('flex-1');
    expect(screen.getByTestId('onboarding-language-fa').props.className).toContain(
      'min-h-12'
    );
    expect(screen.getByTestId('onboarding-language-en').props.className).toContain(
      'min-h-12'
    );
    expect(
      screen.getByTestId('onboarding-continue-button').props.className
    ).toContain('min-h-12');

    const tokens = collectClassTokens(screen.toJSON());
    expect(tokens.filter((token) => token.startsWith('w-['))).toEqual([]);

    const json = JSON.stringify(screen.toJSON());
    expect(json).not.toMatch(/"numberOfLines"/);
    expect(json).not.toMatch(/onboarding\.[a-zA-Z.]+/);

    expect(screen.getByText(text('onboarding.privacy'))).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: text('common.continue') })
    ).toBeOnTheScreen();
  });

  it('AC-8: large font scale enlarges text and dark theme renders', async () => {
    const medium = await renderPreferences({
      initialLanguage: 'en',
      settings: { fontScale: 'medium' },
    });
    await screen.findByTestId('onboarding-preferences-screen');
    const mediumSize = StyleSheet.flatten(
      screen.getByTestId('onboarding-privacy').props.style
    ).fontSize;
    await medium.unmount();

    const large = await renderPreferences({
      initialLanguage: 'en',
      settings: { fontScale: 'large' },
    });
    await screen.findByTestId('onboarding-preferences-screen');
    const largeSize = StyleSheet.flatten(
      screen.getByTestId('onboarding-privacy').props.style
    ).fontSize;
    await large.unmount();

    expect(mediumSize).toBe(16);
    expect(largeSize).toBe(18.4);
    expect(largeSize).toBeGreaterThan(mediumSize);

    await renderPreferences({
      initialLanguage: 'en',
      settings: { theme: 'dark' },
    });
    await screen.findByTestId('onboarding-preferences-screen');
    expect(screen.getByTestId('onboarding-preferences-screen')).toBeOnTheScreen();
    expect(screen.getByText(text('onboarding.privacy'))).toBeOnTheScreen();
  });
});
