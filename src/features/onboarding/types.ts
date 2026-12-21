/**
 * Onboarding draft domain types.
 *
 * Pure type module: no runtime imports so it can be consumed from schemas,
 * hooks and screens without pulling storage or UI code into the bundle.
 */

export type OnboardingStep = 'preferences' | 'account';

export type OnboardingLanguage = 'fa' | 'en';

export type OnboardingCalendar = 'jalali' | 'gregorian';

export type OnboardingAccountType = 'cash' | 'bank' | 'card';

/**
 * Partial onboarding draft persisted between screens so an app kill resumes at
 * the first incomplete screen. Input values stay as typed strings (Persian or
 * Latin digits are normalised at submit time, not here) and the draft holds no
 * sensitive data.
 */
export type OnboardingDraft = {
  screen: OnboardingStep;
  language: OnboardingLanguage;
  calendar: OnboardingCalendar;
  profileName: string;
  accountName: string;
  accountType: OnboardingAccountType;
  openingBalance: string;
};
