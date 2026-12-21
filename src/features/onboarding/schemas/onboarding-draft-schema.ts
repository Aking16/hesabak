import type {
  OnboardingAccountType,
  OnboardingCalendar,
  OnboardingDraft,
  OnboardingLanguage,
  OnboardingStep,
} from '../types';

/** Storage key from `docs/specs/01-ONBOARDING.md` — never reused for ledger data. */
export const ONBOARDING_DRAFT_STORAGE_KEY = 'hesabak:v1:onboarding-draft';

const ONBOARDING_STEPS: readonly OnboardingStep[] = ['preferences', 'account'];
const ONBOARDING_LANGUAGES: readonly OnboardingLanguage[] = ['fa', 'en'];
const ONBOARDING_CALENDARS: readonly OnboardingCalendar[] = ['jalali', 'gregorian'];
const ONBOARDING_ACCOUNT_TYPES: readonly OnboardingAccountType[] = ['cash', 'bank', 'card'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

function isOnboardingStep(value: unknown): value is OnboardingStep {
  return isOneOf(value, ONBOARDING_STEPS);
}

function isOnboardingLanguage(value: unknown): value is OnboardingLanguage {
  return isOneOf(value, ONBOARDING_LANGUAGES);
}

function isOnboardingCalendar(value: unknown): value is OnboardingCalendar {
  return isOneOf(value, ONBOARDING_CALENDARS);
}

function isOnboardingAccountType(value: unknown): value is OnboardingAccountType {
  return isOneOf(value, ONBOARDING_ACCOUNT_TYPES);
}

/**
 * Calendar preselected from the language at first visit (D39i). The user may
 * override it afterwards, and an override survives later language switches.
 */
export function defaultCalendarForLanguage(language: OnboardingLanguage): OnboardingCalendar {
  return language === 'fa' ? 'jalali' : 'gregorian';
}

export function createInitialDraft(language: OnboardingLanguage): OnboardingDraft {
  return {
    screen: 'preferences',
    language,
    calendar: defaultCalendarForLanguage(language),
    profileName: '',
    accountName: '',
    accountType: 'cash',
    openingBalance: '',
  };
}

/**
 * Applies a locale switch during onboarding. Only `language` changes: the
 * canonical calendar already chosen (or defaulted) is preserved.
 */
export function withDraftLanguage(
  draft: OnboardingDraft,
  language: OnboardingLanguage
): OnboardingDraft {
  return { ...draft, language };
}

/** Serialises exactly the seven draft fields in canonical order. */
export function serializeDraft(draft: OnboardingDraft): string {
  return JSON.stringify({
    screen: draft.screen,
    language: draft.language,
    calendar: draft.calendar,
    profileName: draft.profileName,
    accountName: draft.accountName,
    accountType: draft.accountType,
    openingBalance: draft.openingBalance,
  });
}

/**
 * Validates an untrusted stored draft. Returns the canonical seven-field object
 * or `null` for corrupt/unsupported payloads. Input strings are preserved
 * verbatim (no trimming or digit normalisation); validation happens on submit.
 * Unknown extra keys are ignored.
 */
export function parseStoredDraft(raw: string): OnboardingDraft | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isRecord(parsed)) return null;

  const { screen, language, calendar, profileName, accountName, accountType, openingBalance } =
    parsed;

  if (!isOnboardingStep(screen)) return null;
  if (!isOnboardingLanguage(language)) return null;
  if (!isOnboardingCalendar(calendar)) return null;
  if (typeof profileName !== 'string') return null;
  if (typeof accountName !== 'string') return null;
  if (!isOnboardingAccountType(accountType)) return null;
  if (typeof openingBalance !== 'string') return null;

  return {
    screen,
    language,
    calendar,
    profileName,
    accountName,
    accountType,
    openingBalance,
  };
}
