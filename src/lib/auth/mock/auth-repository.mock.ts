import type { TranslationKey } from '@/lib/i18n/types';

import type { AuthRepository } from '../auth-repository';
import type { AuthErrorCode, AuthResult, AuthUser, SignInInput, SignUpInput } from '../types';
import { validateEmail, validatePassword, validateUsername } from '../validation';
import { SEED_ACCOUNTS, type SeedAccount } from './fixtures';

export type MockAuthRepositoryOptions = {
  latencyMs?: number;
  isForcedError?: boolean | (() => boolean);
  forcedErrorCode?: 'network_error' | 'unexpected';
};

const DEFAULT_LATENCY_MS = 600;

function isDevelopmentForceErrorEnabled(): boolean {
  return typeof __DEV__ !== 'undefined' && __DEV__ && process.env.EXPO_PUBLIC_MOCK_ERROR === '1';
}

function toAuthUser(account: SeedAccount): AuthUser {
  return {
    id: account.id,
    username: account.username,
    email: account.email,
  };
}

function validationKeyToCode(key: TranslationKey): AuthErrorCode {
  switch (key) {
    case 'auth.error.usernameRequired':
      return 'username_required';
    case 'auth.error.usernameInvalid':
      return 'username_invalid';
    case 'auth.error.emailRequired':
      return 'email_required';
    case 'auth.error.emailInvalid':
      return 'email_invalid';
    case 'auth.error.emailTooLong':
      return 'email_too_long';
    case 'auth.error.passwordRequired':
      return 'password_required';
    case 'auth.error.passwordTooShort':
      return 'password_too_short';
    case 'auth.error.passwordTooLong':
      return 'password_too_long';
    default:
      return 'unexpected';
  }
}

export function createMockAuthRepository(options: MockAuthRepositoryOptions = {}): AuthRepository {
  const latencyMs = options.latencyMs ?? DEFAULT_LATENCY_MS;
  const forcedErrorOption = options.isForcedError;
  const forcedErrorCode = options.forcedErrorCode ?? 'network_error';

  // In-memory only. Resets on reload and stays isolated per repository instance.
  const accounts = new Map<string, SeedAccount>();
  for (const account of SEED_ACCOUNTS) {
    accounts.set(account.email.toLowerCase(), { ...account });
  }
  let nextUserId = 2;

  function shouldForceError(): boolean {
    if (typeof forcedErrorOption === 'function') return forcedErrorOption();
    if (typeof forcedErrorOption === 'boolean') return forcedErrorOption;
    return isDevelopmentForceErrorEnabled();
  }

  async function waitForLatency(): Promise<void> {
    if (latencyMs <= 0) return;
    await new Promise<void>((resolve) => setTimeout(resolve, latencyMs));
  }

  function findAccountByIdentifier(identifier: string): SeedAccount | undefined {
    for (const account of accounts.values()) {
      if (
        account.email.toLowerCase() === identifier ||
        account.username.toLowerCase() === identifier
      ) {
        return account;
      }
    }
    return undefined;
  }

  function findAccountByUsername(username: string): SeedAccount | undefined {
    const needle = username.toLowerCase();
    for (const account of accounts.values()) {
      if (account.username.toLowerCase() === needle) return account;
    }
    return undefined;
  }

  return {
    async signIn(input: SignInInput): Promise<AuthResult> {
      await waitForLatency();
      if (shouldForceError()) {
        return { ok: false, error: forcedErrorCode };
      }

      const identifier = input.identifier.trim().toLowerCase();
      const account = findAccountByIdentifier(identifier);
      if (!account || account.password !== input.password) {
        return { ok: false, error: 'invalid_credentials' };
      }

      return { ok: true, data: toAuthUser(account) };
    },

    async signUp(input: SignUpInput): Promise<AuthResult> {
      await waitForLatency();
      if (shouldForceError()) {
        return { ok: false, error: forcedErrorCode };
      }

      const usernameError = validateUsername(input.username);
      if (usernameError) {
        return { ok: false, error: validationKeyToCode(usernameError) };
      }

      const emailError = validateEmail(input.email);
      if (emailError) {
        return { ok: false, error: validationKeyToCode(emailError) };
      }

      const passwordError = validatePassword(input.password);
      if (passwordError) {
        return { ok: false, error: validationKeyToCode(passwordError) };
      }

      const username = input.username.trim();
      const email = input.email.trim().toLowerCase();

      if (accounts.has(email)) {
        return { ok: false, error: 'email_taken' };
      }
      if (findAccountByUsername(username)) {
        return { ok: false, error: 'username_taken' };
      }

      const created: SeedAccount = {
        id: `user-${nextUserId++}`,
        username,
        email,
        password: input.password,
      };
      accounts.set(email, created);

      return { ok: true, data: toAuthUser(created) };
    },
  };
}

export const mockAuthRepository = createMockAuthRepository();
