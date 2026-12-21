import { act, renderHook } from '@testing-library/react-native';

import { getFinanceErrorKey } from '@/lib/finance/errors';
import { emptyLedgerData } from '@/lib/finance/mock/fixtures';
import type {
  FinanceResult,
  LedgerData,
  OnboardingInput,
} from '@/lib/finance/types';

import {
  useOnboardingAccountForm,
  type OnboardingAccountFormValues,
} from '../hooks/use-onboarding-account-form';

const BASE_INITIAL_VALUES: OnboardingAccountFormValues = {
  profileName: '',
  accountName: 'Main',
  accountType: 'cash',
  openingBalance: '0',
};

function createSubmitMock(
  implementation: (
    input: OnboardingInput
  ) => Promise<FinanceResult<LedgerData>> = async () => ({
    ok: true,
    data: emptyLedgerData,
  })
) {
  return jest.fn(implementation);
}

type SetupHookOptions = {
  initialValues?: Partial<OnboardingAccountFormValues>;
  language?: 'fa' | 'en';
  calendar?: 'jalali' | 'gregorian';
  onValuesChange?: (patch: Partial<OnboardingAccountFormValues>) => void;
  onSubmit?: (input: OnboardingInput) => Promise<FinanceResult<LedgerData>>;
  onSuccess?: () => void | Promise<void>;
};

async function setupHook(options: SetupHookOptions = {}) {
  const initialValues: OnboardingAccountFormValues = {
    ...BASE_INITIAL_VALUES,
    ...options.initialValues,
  };
  const onValuesChange = options.onValuesChange ?? jest.fn();
  const onSubmit = options.onSubmit ?? createSubmitMock();
  const onSuccess = options.onSuccess ?? jest.fn();

  const hook = await renderHook(() =>
    useOnboardingAccountForm({
      initialValues,
      language: options.language ?? 'en',
      calendar: options.calendar ?? 'gregorian',
      onValuesChange,
      onSubmit,
      onSuccess,
    })
  );

  return { ...hook, initialValues, onValuesChange, onSubmit, onSuccess };
}

describe('useOnboardingAccountForm initial state', () => {
  it('populates fields from initial values and shows no errors before the first submit', async () => {
    const { result } = await setupHook({
      initialValues: {
        profileName: 'Sara',
        accountName: 'Main bank',
        accountType: 'bank',
        openingBalance: '۱۲۵۰۰۰',
      },
    });

    expect(result.current.profileName).toBe('Sara');
    expect(result.current.accountName).toBe('Main bank');
    expect(result.current.accountType).toBe('bank');
    expect(result.current.openingBalance).toBe('۱۲۵۰۰۰');
    expect(result.current.errors).toEqual({});
    expect(result.current.formError).toBeUndefined();
    expect(result.current.isSubmitting).toBe(false);
  });
});

describe('useOnboardingAccountForm validation and edits', () => {
  it('requires account name and opening balance on submit, retains values, and reports edits', async () => {
    const onValuesChange = jest.fn();
    const onSubmit = createSubmitMock();
    const { result } = await setupHook({
      initialValues: {
        profileName: '',
        accountName: '',
        openingBalance: '',
      },
      onValuesChange,
      onSubmit,
    });

    await act(async () => {
      result.current.handleProfileNameChange('Sara');
      result.current.handleAccountNameChange('');
      result.current.handleAccountTypeChange('card');
      result.current.handleOpeningBalanceChange('');
    });

    expect(onValuesChange).toHaveBeenNthCalledWith(1, { profileName: 'Sara' });
    expect(onValuesChange).toHaveBeenNthCalledWith(2, { accountName: '' });
    expect(onValuesChange).toHaveBeenNthCalledWith(3, { accountType: 'card' });
    expect(onValuesChange).toHaveBeenNthCalledWith(4, { openingBalance: '' });
    expect(result.current.accountType).toBe('card');

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.errors.accountName).toBe(
      'finance.error.account_name_required'
    );
    expect(result.current.errors.openingBalance).toBe(
      'finance.error.opening_balance_required'
    );
    expect(result.current.errors.profileName).toBeUndefined();
    expect(result.current.errors.accountType).toBeUndefined();
    expect(result.current.formError).toBeUndefined();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.profileName).toBe('Sara');
    expect(result.current.accountName).toBe('');
    expect(result.current.accountType).toBe('card');
    expect(result.current.openingBalance).toBe('');
  });

  it('rejects overlong profile/account names, allows an empty profile, and trims names before submit', async () => {
    const onSubmit = createSubmitMock();
    const { result } = await setupHook({
      initialValues: {
        profileName: 'p'.repeat(41),
        accountName: 'a'.repeat(61),
        openingBalance: '0',
      },
      onSubmit,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.errors.profileName).toBe(
      'finance.error.profile_name_too_long'
    );
    expect(result.current.errors.accountName).toBe(
      'finance.error.account_name_too_long'
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleProfileNameChange('   ');
      result.current.handleAccountNameChange('  Main Account  ');
    });

    expect(result.current.errors.profileName).toBeUndefined();
    expect(result.current.errors.accountName).toBeUndefined();

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      language: 'en',
      calendar: 'gregorian',
      profileName: '',
      account: {
        name: 'Main Account',
        type: 'cash',
        openingBalance: 0,
      },
    });
  });

  it.each([
    ['۱٬۲۵۰٬۰۰۰', 1250000],
    ['١٬٢٥٠٬٠٠٠', 1250000],
    ['1,250,000', 1250000],
    ['0', 0],
    ['-50000', -50000],
    ['−۵۰۰۰۰', -50000],
  ])('parses opening balance %s as %i', async (raw, expected) => {
    const onSubmit = createSubmitMock();
    const { result } = await setupHook({
      initialValues: { accountName: 'Main', openingBalance: raw },
      onSubmit,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.errors.openingBalance).toBeUndefined();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0].account.openingBalance).toBe(expected);
  });

  it.each([
    '12.5',
    'abc',
    '9999999999999999',
    '۹۹۹۹۹۹۹۹۹۹۹۹۹۹۹۹',
  ])('rejects invalid opening balance %s with a localized error', async (raw) => {
    const onSubmit = createSubmitMock();
    const { result } = await setupHook({
      initialValues: { openingBalance: raw },
      onSubmit,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.errors.openingBalance).toBe(
      'finance.error.opening_balance_invalid'
    );
    expect(result.current.formError).toBeUndefined();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.openingBalance).toBe(raw);
  });

  it('clears the opening balance error live once a submitted value is fixed', async () => {
    const onSubmit = createSubmitMock();
    const { result } = await setupHook({
      initialValues: { openingBalance: '12.5' },
      onSubmit,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errors.openingBalance).toBe(
      'finance.error.opening_balance_invalid'
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleOpeningBalanceChange('۱۲');
    });
    expect(result.current.errors.openingBalance).toBeUndefined();
    expect(result.current.openingBalance).toBe('۱۲');

    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0].account.openingBalance).toBe(12);
  });

  it.each(['cash', 'bank', 'card'] as const)(
    'submits account type %s',
    async (type) => {
      const onSubmit = createSubmitMock();
      const { result } = await setupHook({
        initialValues: { accountType: type },
        onSubmit,
      });

      await act(async () => {
        await result.current.handleSubmit();
      });

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0]?.[0].account.type).toBe(type);
    }
  );

  it('updates account type and reports the change through onValuesChange', async () => {
    const onValuesChange = jest.fn();
    const { result } = await setupHook({
      initialValues: { accountType: 'cash' },
      onValuesChange,
    });

    await act(async () => {
      result.current.handleAccountTypeChange('bank');
    });
    expect(result.current.accountType).toBe('bank');
    expect(onValuesChange).toHaveBeenLastCalledWith({ accountType: 'bank' });

    await act(async () => {
      result.current.handleAccountTypeChange('card');
    });
    expect(result.current.accountType).toBe('card');
    expect(onValuesChange).toHaveBeenLastCalledWith({ accountType: 'card' });
    expect(onValuesChange).toHaveBeenCalledTimes(2);
  });

  it('does not call onSubmit when any field fails validation', async () => {
    const onSubmit = createSubmitMock();
    const { result } = await setupHook({
      initialValues: {
        profileName: 'p'.repeat(41),
        accountName: '',
        openingBalance: 'abc',
      },
      onSubmit,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.errors.profileName).toBe(
      'finance.error.profile_name_too_long'
    );
    expect(result.current.errors.accountName).toBe(
      'finance.error.account_name_required'
    );
    expect(result.current.errors.openingBalance).toBe(
      'finance.error.opening_balance_invalid'
    );
  });
});

describe('useOnboardingAccountForm submission', () => {
  it('submits normalized input and calls onSuccess on success', async () => {
    const onSubmit = createSubmitMock(async () => ({
      ok: true,
      data: emptyLedgerData,
    }));
    const onSuccess = jest.fn();
    const { result } = await setupHook({
      initialValues: {
        profileName: '  Sara  ',
        accountName: '  بانک ملت  ',
        accountType: 'card',
        openingBalance: '۱٬۲۵۰٬۰۰۰',
      },
      language: 'fa',
      calendar: 'jalali',
      onSubmit,
      onSuccess,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      language: 'fa',
      calendar: 'jalali',
      profileName: 'Sara',
      account: {
        name: 'بانک ملت',
        type: 'card',
        openingBalance: 1250000,
      },
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(result.current.formError).toBeUndefined();
    expect(result.current.errors.profileName).toBeUndefined();
    expect(result.current.errors.accountName).toBeUndefined();
    expect(result.current.errors.accountType).toBeUndefined();
    expect(result.current.errors.openingBalance).toBeUndefined();
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.openingBalance).toBe('۱٬۲۵۰٬۰۰۰');
  });

  it('shows the mapped form error and keeps values when submit returns a finance failure', async () => {
    const onSubmit = createSubmitMock(async () => ({
      ok: false,
      error: 'write_failed',
    }));
    const onSuccess = jest.fn();
    const { result } = await setupHook({
      initialValues: { accountName: 'Main', openingBalance: '500' },
      onSubmit,
      onSuccess,
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.formError).toBe(getFinanceErrorKey('write_failed'));
    expect(result.current.formError).toBe('finance.error.write_failed');
    expect(onSuccess).not.toHaveBeenCalled();
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.accountName).toBe('Main');
    expect(result.current.openingBalance).toBe('500');

    await act(async () => {
      result.current.handleAccountNameChange('Main 2');
    });
    expect(result.current.formError).toBeUndefined();
  });

  it('blocks a second submit while the first is pending and resets isSubmitting when it settles', async () => {
    let resolveSubmit: (result: FinanceResult<LedgerData>) => void = () => undefined;
    const pending = new Promise<FinanceResult<LedgerData>>((resolve) => {
      resolveSubmit = resolve;
    });
    const onSubmit = jest.fn((_input: OnboardingInput) => pending);
    const onSuccess = jest.fn();
    const { result } = await setupHook({
      initialValues: { accountName: 'Main', openingBalance: '0' },
      onSubmit,
      onSuccess,
    });

    let first!: Promise<void>;
    let second!: Promise<void>;
    await act(async () => {
      first = result.current.handleSubmit();
      second = result.current.handleSubmit();
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(result.current.isSubmitting).toBe(true);

    await act(async () => {
      resolveSubmit({ ok: true, data: emptyLedgerData });
      await Promise.all([first, second]);
    });

    expect(result.current.isSubmitting).toBe(false);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });
});

describe('useOnboardingAccountForm typed values', () => {
  it('keeps typed strings (including Persian digits and surrounding spaces) and emits one patch per field change', async () => {
    const onValuesChange = jest.fn();
    const { result } = await setupHook({ onValuesChange });
    expect(onValuesChange).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleProfileNameChange('  سارا  ');
      result.current.handleAccountNameChange('  بانک ملت  ');
      result.current.handleAccountTypeChange('bank');
      result.current.handleOpeningBalanceChange('۱٬۲۵۰٬۰۰۰');
    });

    expect(result.current.profileName).toBe('  سارا  ');
    expect(result.current.accountName).toBe('  بانک ملت  ');
    expect(result.current.accountType).toBe('bank');
    expect(result.current.openingBalance).toBe('۱٬۲۵۰٬۰۰۰');

    expect(onValuesChange.mock.calls).toEqual([
      [{ profileName: '  سارا  ' }],
      [{ accountName: '  بانک ملت  ' }],
      [{ accountType: 'bank' }],
      [{ openingBalance: '۱٬۲۵۰٬۰۰۰' }],
    ]);
  });
});
