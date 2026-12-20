import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { SessionProvider, useSession } from '../auth-context';
import type { AuthRepository } from '../auth-repository';
import type { AuthResult, AuthUser, SignInInput, SignUpInput } from '../types';

const USER: AuthUser = {
  id: 'user-demo',
  username: 'demo',
  email: 'demo@hesabak.app',
};

const SIGN_IN_INPUT: SignInInput = {
  identifier: 'demo',
  password: 'password123',
};

const SIGN_UP_INPUT: SignUpInput = {
  username: 'new_user',
  email: 'new@hesabak.app',
  password: 'password123',
};

function createFakeRepository(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    signIn: async () => ({ ok: false, error: 'unexpected' }),
    signUp: async () => ({ ok: false, error: 'unexpected' }),
    ...overrides,
  };
}

function renderSession(repository: AuthRepository) {
  function wrapper({ children }: PropsWithChildren) {
    return <SessionProvider repository={repository}>{children}</SessionProvider>;
  }
  return renderHook(() => useSession(), { wrapper });
}

describe('SessionProvider', () => {
  it('sets the user after a successful sign-in and clears it on sign-out', async () => {
    const repository = createFakeRepository({
      signIn: async () => ({ ok: true, data: USER }),
    });
    const { result } = await renderSession(repository);

    expect(result.current.user).toBeNull();
    expect(result.current.isSubmitting).toBe(false);

    let signInResult: AuthResult | undefined;
    await act(async () => {
      signInResult = await result.current.signIn(SIGN_IN_INPUT);
    });

    expect(signInResult).toEqual({ ok: true, data: USER });
    expect(result.current.user).toEqual(USER);
    expect(result.current.isSubmitting).toBe(false);

    await act(async () => {
      result.current.signOut();
    });

    expect(result.current.user).toBeNull();
  });

  it('sets the user after a successful sign-up', async () => {
    const repository = createFakeRepository({
      signUp: async () => ({ ok: true, data: USER }),
    });
    const { result } = await renderSession(repository);

    let signUpResult: AuthResult | undefined;
    await act(async () => {
      signUpResult = await result.current.signUp(SIGN_UP_INPUT);
    });

    expect(signUpResult).toEqual({ ok: true, data: USER });
    expect(result.current.user).toEqual(USER);
    expect(result.current.isSubmitting).toBe(false);
  });

  it('keeps the user signed out on expected failure and resets isSubmitting', async () => {
    let resolveSignIn!: (result: AuthResult) => void;
    const repository = createFakeRepository({
      signIn: () =>
        new Promise<AuthResult>((resolve) => {
          resolveSignIn = resolve;
        }),
    });
    const { result } = await renderSession(repository);

    let pending!: Promise<AuthResult>;
    await act(async () => {
      pending = result.current.signIn(SIGN_IN_INPUT);
    });

    expect(result.current.isSubmitting).toBe(true);

    await act(async () => {
      resolveSignIn({ ok: false, error: 'invalid_credentials' });
      await pending;
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isSubmitting).toBe(false);
    expect(await pending).toEqual({ ok: false, error: 'invalid_credentials' });
  });

  it('does not catch unexpected repository errors and still resets isSubmitting', async () => {
    const repository = createFakeRepository({
      signIn: async () => {
        throw new Error('boom');
      },
    });
    const { result } = await renderSession(repository);

    let caught: unknown;
    await act(async () => {
      try {
        await result.current.signIn(SIGN_IN_INPUT);
      } catch (error) {
        caught = error;
      }
    });

    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toBe('boom');
    expect(result.current.user).toBeNull();
    expect(result.current.isSubmitting).toBe(false);
  });
});
