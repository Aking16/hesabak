import type { TranslationKey } from '@/lib/i18n/types';

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const EMAIL_MAX_LENGTH = 254;
export const IDENTIFIER_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateUsername(value: string): TranslationKey | undefined {
  const username = value.trim();
  if (!username) return 'auth.error.usernameRequired';
  if (!USERNAME_PATTERN.test(username)) return 'auth.error.usernameInvalid';
  return undefined;
}

export function validateEmail(value: string): TranslationKey | undefined {
  const email = value.trim();
  if (!email) return 'auth.error.emailRequired';
  if (email.length > EMAIL_MAX_LENGTH) return 'auth.error.emailTooLong';
  if (!EMAIL_PATTERN.test(email)) return 'auth.error.emailInvalid';
  return undefined;
}

export function validatePassword(value: string): TranslationKey | undefined {
  if (!value) return 'auth.error.passwordRequired';
  if (value.length < PASSWORD_MIN_LENGTH) return 'auth.error.passwordTooShort';
  if (value.length > PASSWORD_MAX_LENGTH) return 'auth.error.passwordTooLong';
  return undefined;
}

export function validateIdentifier(value: string): TranslationKey | undefined {
  const identifier = value.trim();
  if (!identifier) return 'auth.error.identifierRequired';
  if (identifier.length > IDENTIFIER_MAX_LENGTH) return 'auth.error.identifierTooLong';
  return undefined;
}
