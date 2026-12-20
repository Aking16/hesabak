/**
 * Text → integer Toman input normalization (spec 03/04 edge cases).
 *
 * Accepts Persian (۰-۹), Arabic-Indic (٠-٩), and Latin digits; strips `,` /
 * `٬` grouping and whitespace; rejects decimals, letters, fractions, empty
 * strings, unsafe integers, and values beyond the 15-digit cap.
 */

import type { FinanceResult } from '../types';
import { MAX_MONEY_AMOUNT } from './primitives';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const DIGIT_PATTERN = /[۰-۹٠-٩]/g;

export type IntegerInputError = 'required' | 'invalid';

export type IntegerInputResult =
  | { ok: true; data: number }
  | { ok: false; error: IntegerInputError };

export type ParseIntegerInputOptions = {
  /** Default `false`: a leading minus sign is rejected. */
  allowNegative?: boolean;
};

export function normalizeDigits(value: string): string {
  return value.replace(DIGIT_PATTERN, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);
    return String(persianIndex >= 0 ? persianIndex : ARABIC_DIGITS.indexOf(digit));
  });
}

export function parseIntegerInput(
  raw: unknown,
  options: ParseIntegerInputOptions = {}
): IntegerInputResult {
  if (raw === undefined || raw === null) {
    return { ok: false, error: 'required' };
  }
  if (typeof raw !== 'string') {
    return { ok: false, error: 'invalid' };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'required' };
  }

  let text = normalizeDigits(trimmed).replace(/[٬,\s]/g, '');
  if (!text) {
    return { ok: false, error: 'invalid' };
  }

  // U+2212 MINUS SIGN is common in RTL numeric keyboards.
  if (text.startsWith('\u2212')) {
    text = `-${text.slice(1)}`;
  }

  let negative = false;
  if (text.startsWith('-')) {
    negative = true;
    text = text.slice(1);
  }

  if (!/^\d+$/.test(text)) {
    return { ok: false, error: 'invalid' };
  }
  if (negative && !options.allowNegative) {
    return { ok: false, error: 'invalid' };
  }

  const digits = text.replace(/^0+(?=\d)/, '');
  if (digits.length > 15) {
    return { ok: false, error: 'invalid' };
  }

  const magnitude = Number(digits);
  if (!Number.isSafeInteger(magnitude) || magnitude > MAX_MONEY_AMOUNT) {
    return { ok: false, error: 'invalid' };
  }

  if (negative && magnitude !== 0) {
    return { ok: true, data: -magnitude };
  }
  return { ok: true, data: magnitude };
}

/** Opening-balance input parser with finance error codes for inline UI use. */
export function parseOpeningBalanceInput(raw: unknown): FinanceResult<number> {
  const parsed = parseIntegerInput(raw, { allowNegative: true });
  if (parsed.ok) return { ok: true, data: parsed.data };
  return {
    ok: false,
    error: parsed.error === 'required' ? 'opening_balance_required' : 'opening_balance_invalid',
  };
}
