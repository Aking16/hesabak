import type { FinanceErrorCode, FinanceResult } from '../types';

export function ok<T>(data: T): FinanceResult<T> {
  return { ok: true, data };
}

export function fail<T = never>(error: FinanceErrorCode): FinanceResult<T> {
  return { ok: false, error };
}
