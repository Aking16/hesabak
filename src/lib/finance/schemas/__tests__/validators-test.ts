import {
  validateAccountInput,
  validateAccountName,
  validateAccountType,
  validateAccountUpdateInput,
  validateCategoryColor,
  validateCategoryIcon,
  validateCategoryInput,
  validateCategoryKind,
  validateCategoryName,
  validateCategoryUpdateInput,
  validateOnboardingInput,
  validateOpeningBalance,
  validateProfileName,
  validateSettingsPatch,
} from '../index';

const validAccount = {
  name: 'Cash',
  type: 'cash',
  openingBalance: 0,
} as const;

describe('account validators (AC-1)', () => {
  it('AC-1: trims account names and enforces 1–60 characters', () => {
    expect(validateAccountName('  Cash  ')).toEqual({ ok: true, data: 'Cash' });
    expect(validateAccountName('a'.repeat(60))).toEqual({
      ok: true,
      data: 'a'.repeat(60),
    });
    expect(validateAccountName('')).toEqual({
      ok: false,
      error: 'account_name_required',
    });
    expect(validateAccountName('   ')).toEqual({
      ok: false,
      error: 'account_name_required',
    });
    expect(validateAccountName('a'.repeat(61))).toEqual({
      ok: false,
      error: 'account_name_too_long',
    });
    expect(validateAccountName(42)).toEqual({
      ok: false,
      error: 'account_name_required',
    });
  });

  it('AC-1: strips unsafe bidi controls while keeping ZWNJ', () => {
    expect(validateAccountName('\u202Eحساب\u202C\u200C')).toEqual({
      ok: true,
      data: 'حساب\u200C',
    });
  });

  it('AC-1: accepts only cash, bank, and card account types', () => {
    for (const type of ['cash', 'bank', 'card'] as const) {
      expect(validateAccountType(type)).toEqual({ ok: true, data: type });
    }
    expect(validateAccountType('savings')).toEqual({
      ok: false,
      error: 'account_type_invalid',
    });
    expect(validateAccountType(undefined)).toEqual({
      ok: false,
      error: 'account_type_invalid',
    });
  });

  it('AC-1: validates required integer opening balances including zero and negatives', () => {
    expect(validateOpeningBalance(0)).toEqual({ ok: true, data: 0 });
    expect(validateOpeningBalance(-250000)).toEqual({
      ok: true,
      data: -250000,
    });
    expect(validateOpeningBalance(999999999999999)).toEqual({
      ok: true,
      data: 999999999999999,
    });
    expect(validateOpeningBalance(undefined)).toEqual({
      ok: false,
      error: 'opening_balance_required',
    });
    expect(validateOpeningBalance(null)).toEqual({
      ok: false,
      error: 'opening_balance_required',
    });
    expect(validateOpeningBalance('')).toEqual({
      ok: false,
      error: 'opening_balance_required',
    });
    for (const invalid of [
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      1000000000000000,
      '500',
      -1000000000000000,
    ]) {
      expect(validateOpeningBalance(invalid)).toEqual({
        ok: false,
        error: 'opening_balance_invalid',
      });
    }
  });

  it('AC-1: validates complete account input and trims the name', () => {
    expect(validateAccountInput({ ...validAccount, name: '  Cash ' })).toEqual({
      ok: true,
      data: { name: 'Cash', type: 'cash', openingBalance: 0 },
    });
    expect(validateAccountInput({ ...validAccount, name: '' })).toEqual({
      ok: false,
      error: 'account_name_required',
    });
    expect(validateAccountInput({ ...validAccount, type: 'gold' })).toEqual({
      ok: false,
      error: 'account_type_invalid',
    });
    expect(
      validateAccountInput({ ...validAccount, openingBalance: 12.5 })
    ).toEqual({ ok: false, error: 'opening_balance_invalid' });
    expect(validateAccountInput(null)).toEqual({
      ok: false,
      error: 'account_name_required',
    });
  });

  it('validates account updates (name and type only)', () => {
    expect(
      validateAccountUpdateInput({ name: ' Bank ', type: 'bank' })
    ).toEqual({ ok: true, data: { name: 'Bank', type: 'bank' } });
    expect(validateAccountUpdateInput({ name: '', type: 'bank' })).toEqual({
      ok: false,
      error: 'account_name_required',
    });
    expect(
      validateAccountUpdateInput({ name: 'Bank', type: 'cash', openingBalance: 5 })
    ).toEqual({ ok: true, data: { name: 'Bank', type: 'cash' } });
  });
});

describe('category validators (AC-8)', () => {
  it('AC-8: trims custom category names and enforces 1–40 characters', () => {
    expect(validateCategoryName('  کتاب  ')).toEqual({
      ok: true,
      data: 'کتاب',
    });
    expect(validateCategoryName('a'.repeat(40))).toEqual({
      ok: true,
      data: 'a'.repeat(40),
    });
    expect(validateCategoryName('')).toEqual({
      ok: false,
      error: 'category_name_required',
    });
    expect(validateCategoryName('   ')).toEqual({
      ok: false,
      error: 'category_name_required',
    });
    expect(validateCategoryName('a'.repeat(41))).toEqual({
      ok: false,
      error: 'category_name_too_long',
    });
  });

  it('AC-8: validates category kind, palette colour, and icon allowlists', () => {
    expect(validateCategoryKind('expense')).toEqual({
      ok: true,
      data: 'expense',
    });
    expect(validateCategoryKind('income')).toEqual({ ok: true, data: 'income' });
    expect(validateCategoryKind('transfer')).toEqual({
      ok: false,
      error: 'category_kind_invalid',
    });

    expect(validateCategoryColor('chart-1')).toEqual({
      ok: true,
      data: 'chart-1',
    });
    expect(validateCategoryColor('chart-7')).toEqual({
      ok: false,
      error: 'category_color_invalid',
    });
    expect(validateCategoryColor('#ff0000')).toEqual({
      ok: false,
      error: 'category_color_invalid',
    });

    expect(validateCategoryIcon('book')).toEqual({ ok: true, data: 'book' });
    expect(validateCategoryIcon('rocket')).toEqual({
      ok: false,
      error: 'category_icon_invalid',
    });
  });

  it('AC-8: validates custom category input without accepting nameKey', () => {
    expect(
      validateCategoryInput({
        kind: 'expense',
        name: '  کتاب  ',
        color: 'chart-2',
        icon: 'book',
      })
    ).toEqual({
      ok: true,
      data: {
        kind: 'expense',
        name: 'کتاب',
        color: 'chart-2',
        icon: 'book',
      },
    });
    expect(
      validateCategoryInput({
        kind: 'income',
        name: 'Side project',
        color: 'chart-3',
        icon: 'freelance',
        nameKey: 'categories.income.salary',
      })
    ).toEqual({
      ok: true,
      data: {
        kind: 'income',
        name: 'Side project',
        color: 'chart-3',
        icon: 'freelance',
      },
    });
    expect(validateCategoryInput({ kind: 'other' })).toEqual({
      ok: false,
      error: 'category_kind_invalid',
    });
    expect(validateCategoryInput({})).toEqual({
      ok: false,
      error: 'category_kind_invalid',
    });
  });

  it('validates custom category updates', () => {
    expect(
      validateCategoryUpdateInput({
        name: '  Books ',
        color: 'chart-4',
        icon: 'star',
      })
    ).toEqual({
      ok: true,
      data: { name: 'Books', color: 'chart-4', icon: 'star' },
    });
    expect(
      validateCategoryUpdateInput({ name: '', color: 'chart-4', icon: 'star' })
    ).toEqual({ ok: false, error: 'category_name_required' });
    expect(
      validateCategoryUpdateInput({
        name: 'Books',
        color: 'bad',
        icon: 'star',
      })
    ).toEqual({ ok: false, error: 'category_color_invalid' });
  });
});

describe('profile, onboarding, and settings validators', () => {
  it('validates optional profile names (trimmed, max 40)', () => {
    expect(validateProfileName('')).toEqual({ ok: true, data: '' });
    expect(validateProfileName('   ')).toEqual({ ok: true, data: '' });
    expect(validateProfileName('  سارا  ')).toEqual({
      ok: true,
      data: 'سارا',
    });
    expect(validateProfileName('a'.repeat(40))).toEqual({
      ok: true,
      data: 'a'.repeat(40),
    });
    expect(validateProfileName('a'.repeat(41))).toEqual({
      ok: false,
      error: 'profile_name_too_long',
    });
    expect(validateProfileName(12)).toEqual({
      ok: false,
      error: 'profile_name_invalid',
    });
  });

  it('validates onboarding input independently of language/calendar pairing', () => {
    expect(
      validateOnboardingInput({
        language: 'fa',
        calendar: 'gregorian',
        profileName: '  سارا ',
        account: { name: '  نقدی ', type: 'cash', openingBalance: 0 },
      })
    ).toEqual({
      ok: true,
      data: {
        language: 'fa',
        calendar: 'gregorian',
        profileName: 'سارا',
        account: { name: 'نقدی', type: 'cash', openingBalance: 0 },
      },
    });
    expect(
      validateOnboardingInput({
        language: 'en',
        calendar: 'jalali',
        profileName: '',
        account: validAccount,
      }).ok
    ).toBe(true);
  });

  it('returns typed onboarding errors for invalid fields', () => {
    const base = {
      language: 'fa',
      calendar: 'jalali',
      profileName: '',
      account: validAccount,
    } as const;
    expect(
      validateOnboardingInput({ ...base, language: 'ar' })
    ).toEqual({ ok: false, error: 'onboarding_language_invalid' });
    expect(
      validateOnboardingInput({ ...base, calendar: 'hijri' })
    ).toEqual({ ok: false, error: 'onboarding_calendar_invalid' });
    expect(
      validateOnboardingInput({ ...base, profileName: 'a'.repeat(41) })
    ).toEqual({ ok: false, error: 'onboarding_profile_too_long' });
    expect(
      validateOnboardingInput({ ...base, profileName: undefined })
    ).toEqual({ ok: false, error: 'onboarding_profile_invalid' });
    expect(
      validateOnboardingInput({
        ...base,
        account: { ...validAccount, name: ' ' },
      })
    ).toEqual({ ok: false, error: 'account_name_required' });
    expect(validateOnboardingInput(null)).toEqual({
      ok: false,
      error: 'onboarding_language_invalid',
    });
  });

  it('validates strict settings patches', () => {
    expect(validateSettingsPatch({})).toEqual({ ok: true, data: {} });
    expect(
      validateSettingsPatch({
        language: 'fa',
        theme: 'dark',
        fontScale: 'large',
        currencyDisplay: 'rial',
        appLockEnabled: true,
      })
    ).toEqual({
      ok: true,
      data: {
        language: 'fa',
        theme: 'dark',
        fontScale: 'large',
        currencyDisplay: 'rial',
        appLockEnabled: true,
      },
    });
    expect(validateSettingsPatch({ theme: 'sepia' })).toEqual({
      ok: false,
      error: 'settings_invalid',
    });
    expect(validateSettingsPatch({ unknown: true })).toEqual({
      ok: false,
      error: 'settings_invalid',
    });
    expect(
      validateSettingsPatch({ appLockEnabled: 'yes' })
    ).toEqual({ ok: false, error: 'settings_invalid' });
    expect(validateSettingsPatch(null)).toEqual({
      ok: false,
      error: 'settings_invalid',
    });
    expect(validateSettingsPatch([])).toEqual({
      ok: false,
      error: 'settings_invalid',
    });
  });
});
