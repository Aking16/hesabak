import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import * as Expo from 'expo';
import { Appearance, I18nManager, StyleSheet } from 'react-native';

import { AppearanceRestartPrompt } from '@/components/appearance-restart-prompt';
import { ToastProvider } from '@/components/ui/toast';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { applyDirectionPreference } from '@/lib/appearance/platform';
import { resolveAppearanceSettings } from '@/lib/settings/appearance-schema';
import {
  createMockAppearanceRepository,
  type MockAppearanceRepository,
} from '@/lib/settings/mock/appearance-repository.mock';
import {
  defaultAppearance,
  persianDarkAppearance,
} from '@/lib/settings/mock/fixtures';
import type {
  AppearanceSettings,
  SettingsErrorCode,
} from '@/lib/settings/types';

import { SettingsScreen } from '../screens/settings-screen';

jest.mock('expo', () => ({
  ...jest.requireActual<typeof import('expo')>('expo'),
  reloadAppAsync: jest.fn(async () => {}),
}));

jest.mock('@expo/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    Host: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(RN.View, { testID: 'expo-ui-host' }, children),
    Switch: (props: {
      value: boolean;
      onValueChange: (value: boolean) => void;
      label: string;
      testID?: string;
    }) =>
      React.createElement(
        RN.Pressable,
        {
          testID: props.testID,
          accessibilityRole: 'switch',
          accessibilityLabel: props.label,
          accessibilityState: { checked: props.value, disabled: false },
          onPress: () => props.onValueChange(!props.value),
        },
        null
      ),
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

type RenderSettingsOptions = {
  settings?: AppearanceSettings;
  repository?: MockAppearanceRepository;
  loadError?: SettingsErrorCode | null;
};

function setupSettings(options: RenderSettingsOptions = {}) {
  const settings = options.settings ?? defaultAppearance;
  const repository =
    options.repository ?? createMockAppearanceRepository({ initial: settings });
  const { Wrapper } = createAppearanceWrapper({
    settings,
    repository,
    loadError: options.loadError,
  });

  return {
    repository,
    renderScreen: () =>
      render(
        <Wrapper>
          <ToastProvider>
            <SettingsScreen />
            <AppearanceRestartPrompt />
          </ToastProvider>
        </Wrapper>
      ),
  };
}

function previewStyle() {
  return StyleSheet.flatten(screen.getByTestId('appearance-font-preview').props.style);
}

describe('<SettingsScreen /> appearance section', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the section with default theme, font size, language, Rial toggle and previews', async () => {
    const { renderScreen } = setupSettings();
    await renderScreen();

    expect(screen.getByRole('header', { name: 'Appearance' })).toBeOnTheScreen();
    expect(screen.getByTestId('appearance-theme-system').props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(screen.getByTestId('appearance-font-size-medium').props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(screen.getByTestId('appearance-language-en').props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(screen.getByText('Theme')).toBeOnTheScreen();
    expect(screen.getByText('Text size')).toBeOnTheScreen();
    expect(screen.getByText('Language')).toBeOnTheScreen();
    expect(screen.getByText('Show amounts in Rial')).toBeOnTheScreen();
    expect(
      screen.getByText('Display only — amounts are entered in Toman.')
    ).toBeOnTheScreen();
    expect(previewStyle()).toMatchObject({ fontSize: 16, lineHeight: 24 });
    expect(screen.getByTestId('appearance-currency-switch').props.accessibilityState.checked).toBe(
      false
    );
    expect(
      within(screen.getByTestId('appearance-currency-preview')).getByLabelText('12,500 Toman')
    ).toBeOnTheScreen();
  });

  it('AC-2: changing theme updates Appearance.setColorScheme and persists', async () => {
    const setColorScheme = jest
      .spyOn(Appearance, 'setColorScheme')
      .mockImplementation(() => {});
    const { repository, renderScreen } = setupSettings();
    await renderScreen();
    expect(setColorScheme).toHaveBeenCalledWith('auto');

    await fireEvent.press(screen.getByTestId('appearance-theme-dark'));
    await waitFor(() => expect(repository.getStored()?.theme).toBe('dark'));
    expect(setColorScheme).toHaveBeenLastCalledWith('dark');
    expect(screen.getByTestId('appearance-theme-dark').props.accessibilityState.selected).toBe(
      true
    );

    await fireEvent.press(screen.getByTestId('appearance-theme-light'));
    await waitFor(() => expect(repository.getStored()?.theme).toBe('light'));
    expect(setColorScheme).toHaveBeenLastCalledWith('light');
    expect(screen.getByTestId('appearance-theme-light').props.accessibilityState.selected).toBe(
      true
    );

    await fireEvent.press(screen.getByTestId('appearance-theme-system'));
    await waitFor(() => expect(repository.getStored()?.theme).toBe('system'));
    expect(setColorScheme).toHaveBeenLastCalledWith('auto');
    expect(screen.getByTestId('appearance-theme-system').props.accessibilityState.selected).toBe(
      true
    );
  });

  it('AC-3: font size changes the live preview metrics and persists', async () => {
    const { repository, renderScreen } = setupSettings();
    await renderScreen();

    await fireEvent.press(screen.getByTestId('appearance-font-size-large'));
    await waitFor(() => expect(repository.getStored()?.fontScale).toBe('large'));
    expect(previewStyle()).toMatchObject({ fontSize: 18.4, lineHeight: 27.6 });
    expect(screen.getByTestId('appearance-font-size-large').props.accessibilityState.selected).toBe(
      true
    );

    await fireEvent.press(screen.getByTestId('appearance-font-size-small'));
    await waitFor(() => expect(repository.getStored()?.fontScale).toBe('small'));
    expect(previewStyle()).toMatchObject({ fontSize: 14.4, lineHeight: 21.6 });
    expect(screen.getByTestId('appearance-font-size-small').props.accessibilityState.selected).toBe(
      true
    );
  });

  it('AC-4/AC-5: switching to Persian updates strings immediately, persists the direction preference and opens the restart prompt', async () => {
    const allowRTL = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => {});
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const { repository, renderScreen } = setupSettings();
    await renderScreen();

    expect(screen.getByRole('header', { name: 'Appearance' })).toBeOnTheScreen();
    expect(screen.queryByTestId('restart-prompt')).toBeNull();

    await fireEvent.press(screen.getByTestId('appearance-language-fa'));
    await waitFor(() => expect(repository.getStored()?.language).toBe('fa'));

    expect(screen.getByRole('header', { name: 'ظاهر' })).toBeOnTheScreen();
    expect(screen.getByTestId('appearance-theme-system').props.accessibilityLabel).toBe('سیستم');
    expect(screen.getByTestId('appearance-language-fa').props.accessibilityState.selected).toBe(
      true
    );
    expect(screen.getByTestId('restart-prompt')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'راه‌اندازی دوباره لازمه' })).toBeOnTheScreen();
    // The native preference is persisted immediately so the next reload reads
    // the right direction; the live session keeps its boot-time direction.
    expect(allowRTL).toHaveBeenCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);

    await fireEvent.press(screen.getByRole('button', { name: 'بعداً' }));
    await waitFor(() => expect(screen.queryByTestId('restart-prompt')).toBeNull());
    expect(repository.getStored()?.language).toBe('fa');
    expect(forceRTL).toHaveBeenLastCalledWith(true);

    // Next launch resolves the stored Persian language and re-applies direction.
    const nextBoot = resolveAppearanceSettings(repository.getStored(), 'en');
    expect(nextBoot.language).toBe('fa');
    applyDirectionPreference(nextBoot.language);
    expect(allowRTL).toHaveBeenLastCalledWith(true);
    expect(forceRTL).toHaveBeenLastCalledWith(true);
  });

  it('AC-10: Restart now persists the direction preference, then calls Expo.reloadAppAsync()', async () => {
    const forceRTL = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => {});
    const { repository, renderScreen } = setupSettings();
    await renderScreen();

    await fireEvent.press(screen.getByTestId('appearance-language-fa'));
    await waitFor(() => expect(repository.getStored()?.language).toBe('fa'));

    await fireEvent.press(screen.getByTestId('restart-prompt-restart'));
    await waitFor(() => expect(Expo.reloadAppAsync).toHaveBeenCalledTimes(1));

    const reloadMock = Expo.reloadAppAsync as jest.Mock;
    expect(forceRTL).toHaveBeenLastCalledWith(true);
    expect(forceRTL.mock.invocationCallOrder.at(-1)).toBeLessThan(
      reloadMock.mock.invocationCallOrder[0]
    );
  });

  it('AC-7: Rial toggle displays ×10 with Rial labels and restores Toman when off', async () => {
    const { repository, renderScreen } = setupSettings();
    await renderScreen();

    const currencySwitch = () => screen.getByTestId('appearance-currency-switch');
    const preview = () => screen.getByTestId('appearance-currency-preview');

    expect(currencySwitch().props.accessibilityState.checked).toBe(false);
    expect(within(preview()).getByLabelText('12,500 Toman')).toBeOnTheScreen();

    await fireEvent.press(currencySwitch());
    await waitFor(() => expect(repository.getStored()?.currencyDisplay).toBe('rial'));
    expect(currencySwitch().props.accessibilityState.checked).toBe(true);
    expect(within(preview()).getByLabelText('125,000 Rial')).toBeOnTheScreen();
    expect(screen.getByText('Show amounts in Rial')).toBeOnTheScreen();

    await fireEvent.press(currencySwitch());
    await waitFor(() => expect(repository.getStored()?.currencyDisplay).toBe('toman'));
    expect(currencySwitch().props.accessibilityState.checked).toBe(false);
    expect(within(preview()).getByLabelText('12,500 Toman')).toBeOnTheScreen();
  });

  it('AC-8: a failed theme write rolls back and shows the translated error toast', async () => {
    const { repository, renderScreen } = setupSettings();
    repository.failNextUpdate('write_failed');
    await renderScreen();

    await fireEvent.press(screen.getByTestId('appearance-theme-dark'));

    await waitFor(() =>
      expect(
        screen.getByText('Could not save that change. Your previous setting was restored.')
      ).toBeOnTheScreen()
    );
    expect(screen.getByTestId('appearance-theme-system').props.accessibilityState.selected).toBe(
      true
    );
    expect(screen.getByTestId('appearance-theme-dark').props.accessibilityState.selected).toBe(
      false
    );
    expect(repository.getStored()?.theme).toBe('system');
  });

  it('AC-8: a failed language write rolls back, closes the restart prompt and shows an error', async () => {
    const { repository, renderScreen } = setupSettings();
    repository.failNextUpdate('write_failed');
    await renderScreen();

    await fireEvent.press(screen.getByTestId('appearance-language-fa'));

    await waitFor(() =>
      expect(
        screen.getByText('Could not save that change. Your previous setting was restored.')
      ).toBeOnTheScreen()
    );
    expect(screen.queryByTestId('restart-prompt')).toBeNull();
    expect(screen.getByRole('header', { name: 'Appearance' })).toBeOnTheScreen();
    expect(screen.getByTestId('appearance-language-en').props.accessibilityState.selected).toBe(
      true
    );
    expect(repository.getStored()?.language).toBe('en');
  });

  it('AC-8: shows the translated error in Persian for a failed Persian-locale change', async () => {
    const { repository, renderScreen } = setupSettings({
      settings: persianDarkAppearance,
    });
    repository.failNextUpdate('write_failed');
    await renderScreen();

    await fireEvent.press(screen.getByTestId('appearance-font-size-small'));

    await waitFor(() =>
      expect(
        screen.getByText('این تغییر ذخیره نشد. تنظیم قبلی برگشت.')
      ).toBeOnTheScreen()
    );
    expect(screen.getByTestId('appearance-font-size-large').props.accessibilityState.selected).toBe(
      true
    );
    expect(repository.getStored()?.fontScale).toBe('large');
  });

  it('shows a load error with retry and applies the stored settings once retry succeeds', async () => {
    const repository = createMockAppearanceRepository({
      initial: persianDarkAppearance,
    });
    const { renderScreen } = setupSettings({
      settings: defaultAppearance,
      repository,
      loadError: 'corrupt_settings',
    });
    await renderScreen();

    expect(
      screen.getByText('Saved appearance settings could not be loaded. Defaults are in use.')
    ).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() =>
      expect(
        screen.queryByText('Saved appearance settings could not be loaded. Defaults are in use.')
      ).toBeNull()
    );
    expect(screen.getByRole('header', { name: 'ظاهر' })).toBeOnTheScreen();
    expect(screen.getByTestId('appearance-language-fa').props.accessibilityState.selected).toBe(
      true
    );
    expect(screen.getByTestId('appearance-font-size-large').props.accessibilityState.selected).toBe(
      true
    );
    expect(screen.getByTestId('appearance-currency-switch').props.accessibilityState.checked).toBe(
      true
    );
    expect(
      within(screen.getByTestId('appearance-currency-preview')).getByLabelText('۱۲۵٬۰۰۰ ریال')
    ).toBeOnTheScreen();
    expect(screen.getByTestId('restart-prompt')).toBeOnTheScreen();
  });
});
