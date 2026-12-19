import type { TranslationKey } from '@/lib/i18n/types';

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_MIN_LENGTH = 8;

export function validateUsername(value: string): TranslationKey | undefined {
  const username = value.trim();
  if (!username) return 'auth.error.usernameRequired';
  if (!USERNAME_PATTERN.test(username)) return 'auth.error.usernameInvalid';
  return undefined;
}

export function validateEmail(value: string): TranslationKey | undefined {
  const email = value.trim();
  if (!email) return 'auth.error.emailRequired';
  if (!EMAIL_PATTERN.test(email)) return 'auth.error.emailInvalid';
  return undefined;
}

export function validatePassword(value: string): TranslationKey | undefined {
  if (!value) return 'auth.error.passwordRequired';
  if (value.length < PASSWORD_MIN_LENGTH) return 'auth.error.passwordTooShort';
  return undefined;
}

export function validateIdentifier(value: string): TranslationKey | undefined {
  if (!value.trim()) return 'auth.error.identifierRequired';
  return undefined;
}
