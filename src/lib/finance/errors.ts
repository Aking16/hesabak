import type { TranslationKey } from '@/lib/i18n/types';

import type { FinanceErrorCode } from './types';

/**
 * Translation key for every typed finance error code. The `Record` shape
 * forces both dictionaries to cover a new code before typecheck passes.
 */
export const FINANCE_ERROR_KEYS: Record<FinanceErrorCode, TranslationKey> = {
  read_failed: 'finance.error.read_failed',
  write_failed: 'finance.error.write_failed',
  corrupt_data: 'finance.error.corrupt_data',
  unsupported_version: 'finance.error.unsupported_version',
  ledger_missing: 'finance.error.ledger_missing',

  account_not_found: 'finance.error.account_not_found',
  account_name_required: 'finance.error.account_name_required',
  account_name_too_long: 'finance.error.account_name_too_long',
  account_type_invalid: 'finance.error.account_type_invalid',
  opening_balance_required: 'finance.error.opening_balance_required',
  opening_balance_invalid: 'finance.error.opening_balance_invalid',
  account_has_transactions: 'finance.error.account_has_transactions',
  account_in_use: 'finance.error.account_in_use',
  last_active_account: 'finance.error.last_active_account',

  category_not_found: 'finance.error.category_not_found',
  category_name_required: 'finance.error.category_name_required',
  category_name_too_long: 'finance.error.category_name_too_long',
  category_kind_invalid: 'finance.error.category_kind_invalid',
  category_color_invalid: 'finance.error.category_color_invalid',
  category_icon_invalid: 'finance.error.category_icon_invalid',
  category_seeded_readonly: 'finance.error.category_seeded_readonly',

  transaction_not_found: 'finance.error.transaction_not_found',
  transaction_type_invalid: 'finance.error.transaction_type_invalid',
  transaction_type_mismatch: 'finance.error.transaction_type_mismatch',
  transaction_amount_required: 'finance.error.transaction_amount_required',
  transaction_amount_invalid: 'finance.error.transaction_amount_invalid',
  transaction_amount_zero: 'finance.error.transaction_amount_zero',
  transaction_date_invalid: 'finance.error.transaction_date_invalid',
  transaction_date_future: 'finance.error.transaction_date_future',
  transaction_account_not_found: 'finance.error.transaction_account_not_found',
  transaction_account_archived: 'finance.error.transaction_account_archived',
  transaction_transfer_same_account:
    'finance.error.transaction_transfer_same_account',
  transaction_category_not_found: 'finance.error.transaction_category_not_found',
  transaction_category_kind_mismatch:
    'finance.error.transaction_category_kind_mismatch',
  transaction_category_archived: 'finance.error.transaction_category_archived',
  transaction_note_invalid: 'finance.error.transaction_note_invalid',
  transaction_note_too_long: 'finance.error.transaction_note_too_long',

  recurring_not_found: 'finance.error.recurring_not_found',
  recurring_inactive: 'finance.error.recurring_inactive',
  recurring_archived: 'finance.error.recurring_archived',
  recurring_completed: 'finance.error.recurring_completed',
  recurring_paused: 'finance.error.recurring_paused',
  recurring_occurrence_mismatch: 'finance.error.recurring_occurrence_mismatch',
  recurring_date_invalid: 'finance.error.recurring_date_invalid',
  recurring_date_future: 'finance.error.recurring_date_future',
  recurring_amount_invalid: 'finance.error.recurring_amount_invalid',
  recurring_principal_invalid: 'finance.error.recurring_principal_invalid',
  recurring_interest_invalid: 'finance.error.recurring_interest_invalid',
  recurring_payment_zero: 'finance.error.recurring_payment_zero',
  recurring_account_mismatch: 'finance.error.recurring_account_mismatch',
  recurring_account_archived: 'finance.error.recurring_account_archived',

  profile_name_too_long: 'finance.error.profile_name_too_long',
  profile_name_invalid: 'finance.error.profile_name_invalid',
  settings_invalid: 'finance.error.settings_invalid',
  onboarding_language_invalid: 'finance.error.onboarding_language_invalid',
  onboarding_calendar_invalid: 'finance.error.onboarding_calendar_invalid',
  onboarding_profile_too_long: 'finance.error.onboarding_profile_too_long',
  onboarding_profile_invalid: 'finance.error.onboarding_profile_invalid',
};

export function getFinanceErrorKey(code: FinanceErrorCode): TranslationKey {
  return FINANCE_ERROR_KEYS[code];
}
