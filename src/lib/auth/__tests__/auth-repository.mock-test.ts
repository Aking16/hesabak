import { createMockAuthRepository } from '../mock/auth-repository.mock';
import { DEMO_ACCOUNT } from '../mock/fixtures';
import type { SignInInput, SignUpInput } from '../types';

const DEMO_PASSWORD = DEMO_ACCOUNT.password;

function makeSignUp(overrides: Partial<SignUpInput> = {}): SignUpInput {
  return {
    username: 'new_user',
    email: 'new@hesabak.app',
    password: 'password123',
    ...overrides,
  };
}

describe('createMockAuthRepository signIn', () => {
  it('AC-2: signs in by email case-insensitively and trims the identifier', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });
    const result = await repository.signIn({
      identifier: '  DEMO@Hesabak.App  ',
      password: DEMO_PASSWORD,
    });

    expect(result).toEqual({
      ok: true,
      data: {
        id: 'user-demo',
        username: 'demo',
        email: 'demo@hesabak.app',
      },
    });
  });

  it('AC-2: signs in by username case-insensitively', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });
    const result = await repository.signIn({ identifier: 'DeMo', password: DEMO_PASSWORD });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.username).toBe('demo');
      expect(result.data.email).toBe('demo@hesabak.app');
    }
  });

  it('AC-3: returns a generic error for a wrong password and an unknown identifier', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });

    const wrongPassword: SignInInput = { identifier: 'demo', password: 'wrong-password' };
    const unknownUser: SignInInput = { identifier: 'missing@hesabak.app', password: DEMO_PASSWORD };
    const emptyIdentifier: SignInInput = { identifier: '   ', password: DEMO_PASSWORD };

    expect(await repository.signIn(wrongPassword)).toEqual({
      ok: false,
      error: 'invalid_credentials',
    });
    expect(await repository.signIn(unknownUser)).toEqual({
      ok: false,
      error: 'invalid_credentials',
    });
    expect(await repository.signIn(emptyIdentifier)).toEqual({
      ok: false,
      error: 'invalid_credentials',
    });
  });

  it('never includes the password in a successful result', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });
    const result = await repository.signIn({ identifier: 'demo', password: DEMO_PASSWORD });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).not.toHaveProperty('password');
      expect(Object.keys(result.data).sort()).toEqual(['email', 'id', 'username']);
    }
  });
});

describe('createMockAuthRepository signUp', () => {
  it('AC-6: creates an account, returns the user without password, and allows sign-in', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });
    const result = await repository.signUp(makeSignUp());

    expect(result).toEqual({
      ok: true,
      data: {
        id: 'user-2',
        username: 'new_user',
        email: 'new@hesabak.app',
      },
    });
    if (result.ok) {
      expect(result.data).not.toHaveProperty('password');
    }

    const signIn = await repository.signIn({
      identifier: 'new@hesabak.app',
      password: 'password123',
    });
    expect(signIn).toEqual({
      ok: true,
      data: {
        id: 'user-2',
        username: 'new_user',
        email: 'new@hesabak.app',
      },
    });
  });

  it('AC-6: trims username and trims and lowercases email', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });
    const result = await repository.signUp(
      makeSignUp({ username: '  Bob_1  ', email: '  Bob@Example.COM  ' })
    );

    expect(result).toEqual({
      ok: true,
      data: {
        id: 'user-2',
        username: 'Bob_1',
        email: 'bob@example.com',
      },
    });
  });

  it('AC-7: assigns sequential deterministic ids', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });

    const first = await repository.signUp(makeSignUp());
    const second = await repository.signUp(
      makeSignUp({ username: 'second_user', email: 'second@hesabak.app' })
    );

    expect(first.ok && first.data.id).toBe('user-2');
    expect(second.ok && second.data.id).toBe('user-3');
  });

  it('AC-7: rejects a duplicate email regardless of case', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });

    const result = await repository.signUp(
      makeSignUp({ username: 'other_user', email: '  DEMO@HESABAK.APP  ' })
    );

    expect(result).toEqual({ ok: false, error: 'email_taken' });

    await repository.signUp(makeSignUp());
    const duplicate = await repository.signUp(
      makeSignUp({ username: 'another_user', email: 'NEW@HESABAK.APP' })
    );
    expect(duplicate).toEqual({ ok: false, error: 'email_taken' });
  });

  it('AC-7: rejects a duplicate username regardless of case', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });

    const result = await repository.signUp(
      makeSignUp({ username: 'DEMO', email: 'other@hesabak.app' })
    );

    expect(result).toEqual({ ok: false, error: 'username_taken' });

    await repository.signUp(makeSignUp());
    const duplicate = await repository.signUp(
      makeSignUp({ username: 'NEW_USER', email: 'another@hesabak.app' })
    );
    expect(duplicate).toEqual({ ok: false, error: 'username_taken' });
  });

  it('AC-7: checks duplicate email before duplicate username', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });
    const result = await repository.signUp(
      makeSignUp({ username: 'demo', email: 'demo@hesabak.app' })
    );

    expect(result).toEqual({ ok: false, error: 'email_taken' });
  });

  it('AC-5: validates inputs at the repository boundary', async () => {
    const repository = createMockAuthRepository({ latencyMs: 0 });

    expect(await repository.signUp(makeSignUp({ username: '   ' }))).toEqual({
      ok: false,
      error: 'username_required',
    });
    expect(await repository.signUp(makeSignUp({ username: 'ab' }))).toEqual({
      ok: false,
      error: 'username_invalid',
    });
    expect(await repository.signUp(makeSignUp({ email: '' }))).toEqual({
      ok: false,
      error: 'email_required',
    });
    expect(await repository.signUp(makeSignUp({ email: 'not-an-email' }))).toEqual({
      ok: false,
      error: 'email_invalid',
    });
    expect(
      await repository.signUp(
        makeSignUp({ email: `${'a'.repeat(243)}@hesabak.app` })
      )
    ).toEqual({
      ok: false,
      error: 'email_too_long',
    });
    expect(await repository.signUp(makeSignUp({ password: '' }))).toEqual({
      ok: false,
      error: 'password_required',
    });
    expect(await repository.signUp(makeSignUp({ password: 'short' }))).toEqual({
      ok: false,
      error: 'password_too_short',
    });
    expect(await repository.signUp(makeSignUp({ password: 'a'.repeat(129) }))).toEqual({
      ok: false,
      error: 'password_too_long',
    });
  });

  it('AC-11: returns the configured forced error without throwing', async () => {
    const defaultError = createMockAuthRepository({ latencyMs: 0, isForcedError: true });
    expect(await defaultError.signIn({ identifier: 'demo', password: DEMO_PASSWORD })).toEqual({
      ok: false,
      error: 'network_error',
    });
    expect(await defaultError.signUp(makeSignUp())).toEqual({
      ok: false,
      error: 'network_error',
    });

    const unexpectedError = createMockAuthRepository({
      latencyMs: 0,
      isForcedError: () => true,
      forcedErrorCode: 'unexpected',
    });
    expect(await unexpectedError.signUp(makeSignUp())).toEqual({
      ok: false,
      error: 'unexpected',
    });

    let forced = true;
    const toggled = createMockAuthRepository({
      latencyMs: 0,
      isForcedError: () => forced,
    });
    expect((await toggled.signIn({ identifier: 'demo', password: DEMO_PASSWORD })).ok).toBe(false);
    forced = false;
    expect((await toggled.signIn({ identifier: 'demo', password: DEMO_PASSWORD })).ok).toBe(true);
  });

  it('AC-12: keeps accounts and id counters isolated per instance', async () => {
    const repositoryA = createMockAuthRepository({ latencyMs: 0 });
    const repositoryB = createMockAuthRepository({ latencyMs: 0 });

    const createdA = await repositoryA.signUp(makeSignUp());
    expect(createdA.ok && createdA.data.id).toBe('user-2');

    expect(await repositoryB.signIn({ identifier: 'new@hesabak.app', password: 'password123' })).toEqual(
      { ok: false, error: 'invalid_credentials' }
    );

    const createdB = await repositoryB.signUp(makeSignUp());
    expect(createdB.ok && createdB.data.id).toBe('user-2');
  });
});

describe('createMockAuthRepository latency', () => {
  it('AC-6: applies the default 600ms latency using timers', async () => {
    jest.useFakeTimers();
    const originalErrorFlag = process.env.EXPO_PUBLIC_MOCK_ERROR;
    delete process.env.EXPO_PUBLIC_MOCK_ERROR;

    try {
      const repository = createMockAuthRepository();
      let settled = false;
      const promise = repository
        .signIn({ identifier: 'demo', password: DEMO_PASSWORD })
        .then((result) => {
          settled = true;
          return result;
        });

      await jest.advanceTimersByTimeAsync(599);
      expect(settled).toBe(false);

      await jest.advanceTimersByTimeAsync(1);
      const result = await promise;
      expect(settled).toBe(true);
      expect(result.ok).toBe(true);
    } finally {
      if (originalErrorFlag === undefined) {
        delete process.env.EXPO_PUBLIC_MOCK_ERROR;
      } else {
        process.env.EXPO_PUBLIC_MOCK_ERROR = originalErrorFlag;
      }
      jest.useRealTimers();
    }
  });

  it('resolves without a timer when latency is zero or negative', async () => {
    const setTimeoutSpy = jest.spyOn(globalThis, 'setTimeout');
    try {
      const repository = createMockAuthRepository({ latencyMs: 0 });
      const result = await repository.signIn({ identifier: 'demo', password: DEMO_PASSWORD });
      expect(result.ok).toBe(true);
      expect(setTimeoutSpy).not.toHaveBeenCalled();
    } finally {
      setTimeoutSpy.mockRestore();
    }
  });
});
