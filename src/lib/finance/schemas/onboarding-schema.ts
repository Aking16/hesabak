import type { FinanceResult, OnboardingInput } from '../types';
import { validateAccountInput } from './account-schema';
import {
  CALENDARS,
  LANGUAGES,
  PROFILE_NAME_MAX_LENGTH,
  cleanText,
  isOneOf,
  isRecord,
} from './primitives';
import { fail, ok } from './result';

/** Profile name is optional (empty allowed), trimmed, max 40 chars. */
export function validateProfileName(raw: unknown): FinanceResult<string> {
  if (typeof raw !== 'string') return fail('profile_name_invalid');
  const name = cleanText(raw);
  if (name.length > PROFILE_NAME_MAX_LENGTH) return fail('profile_name_too_long');
  return ok(name);
}

export function validateOnboardingInput(raw: unknown): FinanceResult<OnboardingInput> {
  if (!isRecord(raw)) return fail('onboarding_language_invalid');

  if (!isOneOf(raw.language, LANGUAGES)) return fail('onboarding_language_invalid');
  if (!isOneOf(raw.calendar, CALENDARS)) return fail('onboarding_calendar_invalid');

  if (typeof raw.profileName !== 'string') return fail('onboarding_profile_invalid');
  const profileName = cleanText(raw.profileName);
  if (profileName.length > PROFILE_NAME_MAX_LENGTH) {
    return fail('onboarding_profile_too_long');
  }

  const account = validateAccountInput(raw.account);
  if (!account.ok) return account;

  return ok({
    language: raw.language,
    calendar: raw.calendar,
    profileName,
    account: account.data,
  });
}
