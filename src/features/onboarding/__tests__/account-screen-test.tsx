import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { translate } from '@/lib/i18n';
import type { TranslationKey, TranslationParams } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';
import {
  createMockFinanceRepository,
  type MockFinanceRepository,
} from '@/lib/finance/mock/finance-repository.mock';
import { seededCategories } from '@/lib/finance/mock/fixtures';
import type { LedgerData, OnboardingInput } from '@/lib/finance/types';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';

import { serializeDraft } from '../schemas/onboarding-draft-schema';
import type { OnboardingDraft } from '../types';
import {
  collectClassTokens,
  collectNodeProps,
  createMemoryDraftStorage,
  renderAccount,
} from './test-utils';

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

const baseDraft: OnboardingDraft = {
  screen: 'account',
  language: 'en',
  calendar: 'gregorian',
  profileName: '',
  accountName: '',
  accountType: 'cash',
  openingBalance: '',
};

function draftWith(overrides: Partial<OnboardingDraft>): OnboardingDraft {
  return { ...baseDraft, ...overrides };
}

function requireStored(repository: MockFinanceRepository): LedgerData {
  const stored = repository.getStored();
  if (!stored) throw new Error('Expected a stored ledger');
  return stored;
}

function createDeferred() {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe('<AccountScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('AC-5/AC-7: prefills the account form from the stored draft', async () => {
    const draft = draftWith({
      profileName: '  Sara  ',
      accountName: '  Main  ',
      accountType: 'bank',
      openingBalance: '۱٬۲۵۰٬۰۰۰',
    });
    const { draftStorage, repository } = await renderAccount({
      initialDraft: draft,
    });
    await screen.findByTestId('onboarding-account-screen');

    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      text('onboarding.progress', { step: 2, total: 2 })
    );
    expect(screen.getByTestId('onboarding-profile-name-input').props.value).toBe(
      '  Sara  '
    );
    expect(screen.getByTestId('onboarding-account-name-input').props.value).toBe(
      '  Main  '
    );
    expect(
      screen.getByTestId('onboarding-opening-balance-input').props.value
    ).toBe('۱٬۲۵۰٬۰۰۰');
    expect(
      screen.getByTestId('onboarding-account-type-bank').props.accessibilityState
    ).toEqual({ selected: true, disabled: false });
    expect(
      screen.getByTestId('onboarding-account-type-cash').props.accessibilityState
        .selected
    ).toBe(false);
    expect(draftStorage.readDraft()).toEqual(draft);
    expect(repository.getStored()).toBeNull();
  });

  it('AC-7: focus persists the account screen in the draft', async () => {
    const draft = draftWith({
      screen: 'preferences',
      profileName: 'Sara',
      accountName: 'Main',
      openingBalance: '1000',
    });
    const { draftStorage } = await renderAccount({ initialDraft: draft });
    await screen.findByTestId('onboarding-account-screen');

    await waitFor(() => expect(draftStorage.readDraft()?.screen).toBe('account'));
    expect(draftStorage.readDraft()).toEqual({ ...draft, screen: 'account' });
    expect(screen.getByTestId('onboarding-account-name-input').props.value).toBe(
      'Main'
    );
  });

  it('AC-5: an empty submit shows required errors, keeps inputs and writes no ledger; errors clear live', async () => {
    const { repository } = await renderAccount({ initialDraft: draftWith({}) });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    const accountNameError = text('finance.error.account_name_required');
    const balanceError = text('finance.error.opening_balance_required');
    await waitFor(() =>
      expect(screen.getByText(accountNameError)).toBeOnTheScreen()
    );
    expect(screen.getByText(balanceError)).toBeOnTheScreen();
    expect(screen.getByText(accountNameError).props.accessibilityRole).toBe(
      'alert'
    );
    expect(screen.getByText(accountNameError).props.accessibilityLiveRegion).toBe(
      'polite'
    );
    expect(repository.getStored()).toBeNull();
    expect(screen.getByTestId('onboarding-account-name-input').props.value).toBe(
      ''
    );
    expect(
      screen.getByTestId('onboarding-opening-balance-input').props.value
    ).toBe('');

    await fireEvent.changeText(
      screen.getByTestId('onboarding-account-name-input'),
      'Main'
    );
    await waitFor(() =>
      expect(screen.queryByText(accountNameError)).toBeNull()
    );
    expect(screen.getByText(balanceError)).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('onboarding-opening-balance-input'),
      '1000'
    );
    await waitFor(() => expect(screen.queryByText(balanceError)).toBeNull());
    expect(screen.getByTestId('onboarding-account-name-input').props.value).toBe(
      'Main'
    );
    expect(repository.getStored()).toBeNull();
  });

  it('AC-5: overlong names and invalid balances show localized errors and clear when fixed', async () => {
    const { repository } = await renderAccount({
      initialDraft: draftWith({
        profileName: 'Sara',
        accountName: 'Main',
        openingBalance: '1000',
      }),
    });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.changeText(
      screen.getByTestId('onboarding-profile-name-input'),
      'a'.repeat(41)
    );
    await fireEvent.changeText(
      screen.getByTestId('onboarding-account-name-input'),
      'b'.repeat(61)
    );
    await fireEvent.changeText(
      screen.getByTestId('onboarding-opening-balance-input'),
      '12.5'
    );

    const profileError = text('finance.error.profile_name_too_long');
    const accountError = text('finance.error.account_name_too_long');
    const balanceError = text('finance.error.opening_balance_invalid');
    expect(screen.queryByText(profileError)).toBeNull();
    expect(screen.queryByText(accountError)).toBeNull();
    expect(screen.queryByText(balanceError)).toBeNull();

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() =>
      expect(screen.getByText(profileError)).toBeOnTheScreen()
    );
    expect(screen.getByText(accountError)).toBeOnTheScreen();
    expect(screen.getByText(balanceError)).toBeOnTheScreen();
    expect(repository.getStored()).toBeNull();

    await fireEvent.changeText(
      screen.getByTestId('onboarding-opening-balance-input'),
      'abc'
    );
    expect(screen.getByText(balanceError)).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('onboarding-profile-name-input'),
      'Sara'
    );
    await fireEvent.changeText(
      screen.getByTestId('onboarding-account-name-input'),
      'Main'
    );
    expect(screen.queryByText(profileError)).toBeNull();
    expect(screen.queryByText(accountError)).toBeNull();

    await fireEvent.changeText(
      screen.getByTestId('onboarding-opening-balance-input'),
      '1000'
    );
    await waitFor(() => expect(screen.queryByText(balanceError)).toBeNull());
    expect(repository.getStored()).toBeNull();
  });

  it('AC-5: Persian UI shows localized inline errors', async () => {
    const { repository } = await renderAccount({
      settings: { ...defaultAppearance, language: 'fa' },
      initialDraft: draftWith({ language: 'fa', calendar: 'jalali' }),
    });
    await screen.findByTestId('onboarding-account-screen');

    expect(screen.getByText(textFa('accounts.form.nameLabel'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('onboarding.account.submit'))).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() =>
      expect(
        screen.getByText(textFa('finance.error.account_name_required'))
      ).toBeOnTheScreen()
    );
    expect(
      screen.getByText(textFa('finance.error.opening_balance_required'))
    ).toBeOnTheScreen();
    expect(repository.getStored()).toBeNull();
  });

  it('AC-3/AC-6: completion writes the ledger with trimmed values, the chosen calendar and seeded categories, then clears the draft', async () => {
    const draft = draftWith({
      language: 'en',
      calendar: 'jalali',
      profileName: '  Sara  ',
      accountName: '  Main account  ',
      accountType: 'card',
      openingBalance: '۱٬۲۵۰٬۰۰۰',
    });
    const { repository, draftStorage, draftAdapter } = await renderAccount({
      initialDraft: draft,
    });
    await screen.findByTestId('onboarding-account-screen');
    expect(screen.getByTestId('onboarding-progress-label')).toHaveTextContent(
      text('onboarding.progress', { step: 2, total: 2 })
    );

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => expect(repository.getStored()).not.toBeNull());
    const stored = requireStored(repository);

    expect(stored.ledger).toMatchObject({
      schemaVersion: 1,
      profileName: 'Sara',
      calendar: 'jalali',
      currency: 'toman',
      onboardingComplete: true,
    });
    expect(stored.settings).toMatchObject({
      language: 'en',
      theme: 'system',
      fontScale: 'medium',
      currencyDisplay: 'toman',
      appLockEnabled: false,
    });
    expect(stored.accounts).toEqual([
      expect.objectContaining({
        name: 'Main account',
        type: 'card',
        openingBalance: 1250000,
        archived: false,
        sortOrder: 0,
      }),
    ]);
    expect(stored.categories).toHaveLength(seededCategories.length);
    expect(
      stored.categories.map((category) => ({
        id: category.id,
        kind: category.kind,
        nameKey: category.nameKey,
      }))
    ).toEqual(
      seededCategories.map((category) => ({
        id: category.id,
        kind: category.kind,
        nameKey: category.nameKey,
      }))
    );
    expect(stored.transactions).toEqual([]);
    expect(stored.recurringRules).toEqual([]);
    expect(stored.jobs).toEqual([]);
    expect(stored.hourLogs).toEqual([]);
    expect(stored.budgets).toEqual([]);

    await waitFor(() => expect(draftStorage.getRaw()).toBeNull());
    await expect(draftAdapter.load()).resolves.toBeNull();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('AC-5/AC-6: an optional empty profile and a Persian zero balance are valid', async () => {
    const { repository, draftStorage, draftAdapter } = await renderAccount({
      initialDraft: draftWith({
        profileName: '   ',
        accountName: 'Wallet',
        accountType: 'cash',
        openingBalance: '۰',
      }),
    });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => expect(repository.getStored()).not.toBeNull());
    const stored = requireStored(repository);
    expect(stored.ledger.profileName).toBe('');
    expect(stored.accounts[0].openingBalance).toBe(0);
    expect(stored.accounts[0].name).toBe('Wallet');
    await waitFor(() => expect(draftStorage.getRaw()).toBeNull());
    await expect(draftAdapter.load()).resolves.toBeNull();
  });

  it('AC-5: a negative Latin opening balance is accepted', async () => {
    const { repository } = await renderAccount({
      initialDraft: draftWith({
        accountName: 'Card',
        accountType: 'card',
        openingBalance: '-5000',
      }),
    });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => expect(repository.getStored()).not.toBeNull());
    const stored = requireStored(repository);
    expect(stored.accounts[0].openingBalance).toBe(-5000);
  });

  it('AC-5: a Persian minus sign and digits are accepted as a negative balance', async () => {
    const { repository } = await renderAccount({
      initialDraft: draftWith({
        accountName: 'Card',
        accountType: 'card',
        // U+2212 MINUS SIGN followed by Persian digits.
        openingBalance: '\u2212۵۰۰۰',
      }),
    });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => expect(repository.getStored()).not.toBeNull());
    const stored = requireStored(repository);
    expect(stored.accounts[0].openingBalance).toBe(-5000);
  });

  it('AC-6: a failed completion shows a translated alert, keeps inputs, and a retry succeeds', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    repository.failNextMutation('write_failed');
    const draft = draftWith({
      profileName: 'Sara',
      accountName: 'Main',
      accountType: 'bank',
      openingBalance: '1000',
    });
    const { draftStorage } = await renderAccount({
      initialDraft: draft,
      repository,
    });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() =>
      expect(screen.getByTestId('onboarding-account-error')).toBeOnTheScreen()
    );
    const alert = screen.getByTestId('onboarding-account-error');
    expect(alert).toHaveTextContent(text('finance.error.write_failed'));
    expect(alert.props.accessibilityRole).toBe('alert');
    expect(alert.props.accessibilityLiveRegion).toBe('polite');
    expect(repository.getStored()).toBeNull();
    expect(screen.getByTestId('onboarding-profile-name-input').props.value).toBe(
      'Sara'
    );
    expect(screen.getByTestId('onboarding-account-name-input').props.value).toBe(
      'Main'
    );
    expect(
      screen.getByTestId('onboarding-opening-balance-input').props.value
    ).toBe('1000');
    expect(draftStorage.readDraft()).toEqual(draft);

    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => expect(repository.getStored()).not.toBeNull());
    expect(screen.queryByTestId('onboarding-account-error')).toBeNull();
    const stored = requireStored(repository);
    expect(stored.ledger.onboardingComplete).toBe(true);
    expect(stored.accounts[0].name).toBe('Main');
    await waitFor(() => expect(draftStorage.getRaw()).toBeNull());
  });

  it('AC-5/AC-8: the submit button is disabled and saves once while a completion is pending', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    const originalComplete = repository.completeOnboarding.bind(repository);
    const gate = createDeferred();
    const submittedInputs: OnboardingInput[] = [];
    repository.completeOnboarding = async (input) => {
      submittedInputs.push(input);
      await gate.promise;
      return originalComplete(input);
    };

    const { draftStorage } = await renderAccount({
      initialDraft: draftWith({ accountName: 'Main', openingBalance: '1000' }),
      repository,
    });
    await screen.findByTestId('onboarding-account-screen');

    const submitButton = () => screen.getByTestId('onboarding-submit-button');
    await fireEvent.press(submitButton());
    await fireEvent.press(submitButton());

    expect(submitButton().props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
    expect(submittedInputs).toHaveLength(1);
    expect(repository.getStored()).toBeNull();
    expect(draftStorage.getRaw()).not.toBeNull();

    gate.resolve();
    await waitFor(() => expect(repository.getStored()).not.toBeNull());
    await waitFor(() =>
      expect(submitButton().props.accessibilityState).toEqual({
        disabled: false,
        busy: false,
      })
    );
    expect(submittedInputs).toHaveLength(1);
    await waitFor(() => expect(draftStorage.getRaw()).toBeNull());
  });

  it('AC-7: edits persist to draft storage and prefill after a remount', async () => {
    const draftStorage = createMemoryDraftStorage(
      draftWith({ screen: 'preferences' })
    );
    const first = await renderAccount({ draftStorage });
    await screen.findByTestId('onboarding-account-screen');

    await fireEvent.changeText(
      screen.getByTestId('onboarding-profile-name-input'),
      '  Sara  '
    );
    await fireEvent.changeText(
      screen.getByTestId('onboarding-account-name-input'),
      '  Main account  '
    );
    await fireEvent.changeText(
      screen.getByTestId('onboarding-opening-balance-input'),
      '۱۲۳'
    );
    await fireEvent.press(screen.getByTestId('onboarding-account-type-card'));

    const expected: OnboardingDraft = {
      screen: 'account',
      language: 'en',
      calendar: 'gregorian',
      profileName: '  Sara  ',
      accountName: '  Main account  ',
      accountType: 'card',
      openingBalance: '۱۲۳',
    };
    await waitFor(() => expect(draftStorage.readDraft()).toEqual(expected));
    expect(draftStorage.getRaw()).toBe(serializeDraft(expected));
    await first.unmount();

    const second = await renderAccount({ draftStorage });
    await screen.findByTestId('onboarding-account-screen');
    expect(screen.getByTestId('onboarding-profile-name-input').props.value).toBe(
      '  Sara  '
    );
    expect(screen.getByTestId('onboarding-account-name-input').props.value).toBe(
      '  Main account  '
    );
    expect(
      screen.getByTestId('onboarding-opening-balance-input').props.value
    ).toBe('۱۲۳');
    expect(
      screen.getByTestId('onboarding-account-type-card').props.accessibilityState
        .selected
    ).toBe(true);
    expect(second.repository.getStored()).toBeNull();
  });

  it('AC-8: root layout classes avoid fixed widths and numberOfLines and expose a 44pt submit button', async () => {
    const { repository } = await renderAccount({
      initialDraft: draftWith({ accountName: 'Main', openingBalance: '1000' }),
    });
    await screen.findByTestId('onboarding-account-screen');

    expect(
      screen.getByTestId('onboarding-account-screen').props.className
    ).toContain('flex-1');
    expect(
      screen.getByTestId('onboarding-submit-button').props.className
    ).toContain('min-h-12');
    expect(
      screen.getByTestId('onboarding-submit-button').props.accessibilityState
    ).toEqual({ disabled: false, busy: false });

    const tokens = collectClassTokens(screen.toJSON());
    expect(tokens.filter((token) => token.startsWith('w-['))).toEqual([]);

    const nodesWithLineLimit = collectNodeProps(
      screen.toJSON(),
      (props) => props.numberOfLines !== undefined
    );
    expect(nodesWithLineLimit).toEqual([]);

    const json = JSON.stringify(screen.toJSON());
    expect(json).not.toMatch(/onboarding\.[a-zA-Z.]+/);
    expect(json).not.toMatch(/finance\.error\.[a-z_]+/);
    expect(repository.getStored()).toBeNull();
  });

  it('AC-8: large font scale enlarges input text and dark/Persian settings render localized copy', async () => {
    const medium = await renderAccount({
      initialDraft: draftWith({}),
      settings: { fontScale: 'medium' },
    });
    await screen.findByTestId('onboarding-account-screen');
    const mediumSize = StyleSheet.flatten(
      screen.getByTestId('onboarding-account-name-input').props.style
    ).fontSize;
    await medium.unmount();

    const large = await renderAccount({
      initialDraft: draftWith({}),
      settings: { fontScale: 'large' },
    });
    await screen.findByTestId('onboarding-account-screen');
    const largeSize = StyleSheet.flatten(
      screen.getByTestId('onboarding-account-name-input').props.style
    ).fontSize;
    await large.unmount();

    expect(mediumSize).toBe(16);
    expect(largeSize).toBe(18.4);
    expect(largeSize).toBeGreaterThan(mediumSize);

    await renderAccount({
      initialDraft: draftWith({ language: 'fa', calendar: 'jalali' }),
      settings: { ...defaultAppearance, language: 'fa', theme: 'dark' },
    });
    await screen.findByTestId('onboarding-account-screen');
    expect(screen.getByTestId('onboarding-account-screen')).toBeOnTheScreen();
    expect(screen.getByText(textFa('onboarding.profile.label'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('accounts.form.nameLabel'))).toBeOnTheScreen();
    expect(
      screen.getByText(textFa('accounts.form.openingBalanceLabel'))
    ).toBeOnTheScreen();
    expect(screen.getByText(textFa('onboarding.account.submit'))).toBeOnTheScreen();
    expect(screen.getByText(textFa('accounts.type.card'))).toBeOnTheScreen();
  });
});
