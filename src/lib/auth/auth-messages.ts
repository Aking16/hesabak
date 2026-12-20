import type { TranslationKey } from '@/lib/i18n/types';

import type { AuthErrorCode } from './types';

const AUTH_ERROR_KEYS: Record<AuthErrorCode, TranslationKey> = {
  identifier_required: 'auth.error.identifierRequired',
  identifier_too_long: 'auth.error.identifierTooLong',
  username_required: 'auth.error.usernameRequired',
  username_invalid: 'auth.error.usernameInvalid',
  email_required: 'auth.error.emailRequired',
  email_invalid: 'auth.error.emailInvalid',
  email_too_long: 'auth.error.emailTooLong',
  password_required: 'auth.error.passwordRequired',
  password_too_short: 'auth.error.passwordTooShort',
  password_too_long: 'auth.error.passwordTooLong',
  invalid_credentials: 'auth.error.invalidCredentials',
  email_taken: 'auth.error.emailTaken',
  username_taken: 'auth.error.usernameTaken',
  network_error: 'auth.error.networkError',
  unexpected: 'auth.error.unexpected',
};

export function authErrorMessage(code: AuthErrorCode): TranslationKey {
  return AUTH_ERROR_KEYS[code];
}
