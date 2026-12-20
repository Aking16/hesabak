import type { TranslationKey } from '@/lib/i18n/types';

import { authErrorMessage } from '../auth-messages';
import type { AuthErrorCode } from '../types';

const EXPECTED_KEYS: Record<AuthErrorCode, TranslationKey> = {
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

const CASES = Object.entries(EXPECTED_KEYS) as [AuthErrorCode, TranslationKey][];

describe('authErrorMessage', () => {
  it.each(CASES)('maps %s to %s', (code, key) => {
    expect(authErrorMessage(code)).toBe(key);
  });

  it('uses one generic message for invalid credentials', () => {
    expect(authErrorMessage('invalid_credentials')).toBe('auth.error.invalidCredentials');
  });

  it('returns a translation key for every AuthErrorCode', () => {
    for (const [code, key] of CASES) {
      expect(authErrorMessage(code)).toBe(key);
      expect(key.startsWith('auth.error.')).toBe(true);
    }
  });
});
