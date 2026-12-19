import { render, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren, ReactElement } from 'react';

import { SessionProvider } from '@/lib/auth/auth-context';
import type { AuthRepository } from '@/lib/auth/auth-repository';
import type { AuthResult, AuthUser, SignInInput, SignUpInput } from '@/lib/auth/types';
import { I18nProvider, type Locale } from '@/lib/i18n';

export const TEST_USER: AuthUser = {
  id: 'user-demo',
  username: 'demo',
  email: 'demo@hesabak.app',
};

export type FakeAuthRepository = {
  repository: AuthRepository;
  signIn: jest.Mock<Promise<AuthResult>, [SignInInput]>;
  signUp: jest.Mock<Promise<AuthResult>, [SignUpInput]>;
};

export function createFakeAuthRepository(): FakeAuthRepository {
  const signIn = jest.fn(async (input: SignInInput): Promise<AuthResult> => {
    void input;
    return { ok: true, data: TEST_USER };
  });
  const signUp = jest.fn(async (input: SignUpInput): Promise<AuthResult> => {
    void input;
    return { ok: true, data: TEST_USER };
  });

  return { repository: { signIn, signUp }, signIn, signUp };
}

export type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

export function createDeferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

type AuthProvidersProps = PropsWithChildren<{
  repository: AuthRepository;
  locale?: Locale;
}>;

export function AuthProviders({
  children,
  repository,
  locale = 'en',
}: AuthProvidersProps) {
  return (
    <I18nProvider initialLocale={locale}>
      <SessionProvider repository={repository}>{children}</SessionProvider>
    </I18nProvider>
  );
}

export function renderWithAuthProviders(
  ui: ReactElement,
  repository: AuthRepository,
  locale: Locale = 'en'
) {
  return render(
    <AuthProviders repository={repository} locale={locale}>
      {ui}
    </AuthProviders>
  );
}

export function renderAuthHook<T>(
  hook: () => T,
  repository: AuthRepository,
  locale: Locale = 'en'
) {
  return renderHook(hook, {
    wrapper: ({ children }: PropsWithChildren) => (
      <AuthProviders repository={repository} locale={locale}>
        {children}
      </AuthProviders>
    ),
  });
}
