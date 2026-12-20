import {
  normalizeDigits,
  parseIntegerInput,
  parseOpeningBalanceInput,
} from '../money-input';
import { MAX_MONEY_AMOUNT } from '../primitives';

describe('normalizeDigits', () => {
  it('maps Persian and Arabic-Indic digits to Latin digits', () => {
    expect(normalizeDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
    expect(normalizeDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
    expect(normalizeDigits('سال ۱۴۰۵ و 2026')).toBe('سال 1405 و 2026');
  });
});

describe('parseIntegerInput', () => {
  it('accepts Persian, Arabic-Indic, and Latin digits', () => {
    expect(parseIntegerInput('۱۲۳')).toEqual({ ok: true, data: 123 });
    expect(parseIntegerInput('١٢٣')).toEqual({ ok: true, data: 123 });
    expect(parseIntegerInput('123')).toEqual({ ok: true, data: 123 });
    expect(parseIntegerInput('  ۱۲۳  ')).toEqual({ ok: true, data: 123 });
  });

  it('strips grouping separators and inner spaces', () => {
    expect(parseIntegerInput('۱٬۲۳۴٬۵۶۷')).toEqual({
      ok: true,
      data: 1234567,
    });
    expect(parseIntegerInput('1,234,567')).toEqual({
      ok: true,
      data: 1234567,
    });
    expect(parseIntegerInput('1 234 567')).toEqual({
      ok: true,
      data: 1234567,
    });
  });

  it('rejects negative input unless allowNegative is set', () => {
    expect(parseIntegerInput('-۵۰۰')).toEqual({ ok: false, error: 'invalid' });
    expect(parseIntegerInput('-۵۰۰', { allowNegative: true })).toEqual({
      ok: true,
      data: -500,
    });
    expect(parseIntegerInput('\u2212۵۰', { allowNegative: true })).toEqual({
      ok: true,
      data: -50,
    });
    expect(parseIntegerInput('-0', { allowNegative: true })).toEqual({
      ok: true,
      data: 0,
    });
  });

  it('normalizes leading zeros and accepts zero', () => {
    expect(parseIntegerInput('0')).toEqual({ ok: true, data: 0 });
    expect(parseIntegerInput('00012')).toEqual({ ok: true, data: 12 });
    expect(parseIntegerInput('۰۰۰')).toEqual({ ok: true, data: 0 });
  });

  it('accepts the 15-digit cap and rejects larger values', () => {
    expect(parseIntegerInput('999999999999999')).toEqual({
      ok: true,
      data: MAX_MONEY_AMOUNT,
    });
    expect(parseIntegerInput('1000000000000000')).toEqual({
      ok: false,
      error: 'invalid',
    });
    expect(parseIntegerInput('-999999999999999', { allowNegative: true })).toEqual({
      ok: true,
      data: -MAX_MONEY_AMOUNT,
    });
  });

  it('returns required for missing or blank input', () => {
    expect(parseIntegerInput(undefined)).toEqual({
      ok: false,
      error: 'required',
    });
    expect(parseIntegerInput(null)).toEqual({ ok: false, error: 'required' });
    expect(parseIntegerInput('')).toEqual({ ok: false, error: 'required' });
    expect(parseIntegerInput('   ')).toEqual({ ok: false, error: 'required' });
  });

  it('rejects decimals, letters, fractions, and non-strings', () => {
    for (const value of ['12.5', '۱۲٫۵', '12a', '+12', '1/2', '--1', '']) {
      const result = parseIntegerInput(value, { allowNegative: true });
      expect(result.ok).toBe(false);
    }
    expect(parseIntegerInput(123)).toEqual({ ok: false, error: 'invalid' });
    expect(parseIntegerInput({ value: '12' })).toEqual({
      ok: false,
      error: 'invalid',
    });
  });
});

describe('parseOpeningBalanceInput', () => {
  it('maps errors to finance error codes', () => {
    expect(parseOpeningBalanceInput('')).toEqual({
      ok: false,
      error: 'opening_balance_required',
    });
    expect(parseOpeningBalanceInput('abc')).toEqual({
      ok: false,
      error: 'opening_balance_invalid',
    });
  });

  it('accepts zero and negative balances', () => {
    expect(parseOpeningBalanceInput('0')).toEqual({ ok: true, data: 0 });
    expect(parseOpeningBalanceInput('−۲۵۰٬۰۰۰')).toEqual({
      ok: true,
      data: -250000,
    });
    expect(parseOpeningBalanceInput('۹۹۹٬۹۹۹٬۹۹۹٬۹۹۹٬۹۹۹')).toEqual({
      ok: true,
      data: MAX_MONEY_AMOUNT,
    });
  });
});
