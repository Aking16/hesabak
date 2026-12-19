import { act } from '@testing-library/react-native';
import type { TextInputInstance } from 'react-native';

import type { AuthResult } from '@/lib/auth/types';

import { useLoginForm } from '../hooks/use-login-form';
import {
  createDeferred,
  createFakeAuthRepository,
  renderAuthHook,
  TEST_USER,
} from './test-utils';

type LoginFormResult = ReturnType<typeof useLoginForm>;

function attachFocusMocks(current: LoginFormResult) {
  const identifierFocus = jest.fn();
  const passwordFocus = jest.fn();
  current.identifierInputRef.current = {
    focus: identifierFocus,
  } as unknown as TextInputInstance;
  current.passwordInputRef.current = {
    focus: passwordFocus,
  } as unknown as TextInputInstance;

  return { identifierFocus, passwordFocus };
}

async function submitForm(result: { current: LoginFormResult }) {
  await act(async () => {
    await result.current.handleSubmit();
  });
}

describe('useLoginForm', () => {
  it('AC-4: rejects an empty submit and focuses the first invalid field', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);
    const { identifierFocus, passwordFocus } = attachFocusMocks(result.current);

    await submitForm(result);

    expect(result.current.errors).toEqual({
      identifier: 'auth.error.identifierRequired',
      password: 'auth.error.passwordRequired',
    });
    expect(identifierFocus).toHaveBeenCalledTimes(1);
    expect(passwordFocus).not.toHaveBeenCalled();
    expect(fake.signIn).not.toHaveBeenCalled();
    expect(result.current.formError).toBeUndefined();
  });

  it('AC-4: treats a whitespace-only identifier as required and does not call the repository', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);
    const { identifierFocus, passwordFocus } = attachFocusMocks(result.current);

    await act(async () => {
      result.current.handleIdentifierChange('   ');
      result.current.handlePasswordChange('password123');
    });
    await submitForm(result);

    expect(result.current.errors.identifier).toBe('auth.error.identifierRequired');
    expect(result.current.errors.password).toBeUndefined();
    expect(identifierFocus).toHaveBeenCalledTimes(1);
    expect(passwordFocus).not.toHaveBeenCalled();
    expect(fake.signIn).not.toHaveBeenCalled();
  });

  it('AC-4: focuses the password field when only the password is invalid', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);
    const { identifierFocus, passwordFocus } = attachFocusMocks(result.current);

    await act(async () => {
      result.current.handleIdentifierChange('demo');
    });
    await submitForm(result);

    expect(result.current.errors.identifier).toBeUndefined();
    expect(result.current.errors.password).toBe('auth.error.passwordRequired');
    expect(passwordFocus).toHaveBeenCalledTimes(1);
    expect(identifierFocus).not.toHaveBeenCalled();
    expect(fake.signIn).not.toHaveBeenCalled();
  });

  it('AC-4: maps identifier and password boundary limits to translation keys', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);

    await act(async () => {
      result.current.handleIdentifierChange('a'.repeat(255));
      result.current.handlePasswordChange('a'.repeat(129));
    });
    await submitForm(result);

    expect(result.current.errors.identifier).toBe('auth.error.identifierTooLong');
    expect(result.current.errors.password).toBe('auth.error.passwordTooLong');
    expect(fake.signIn).not.toHaveBeenCalled();
  });

  it('AC-4: revalidates changed fields only after the first submit attempt', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);

    await act(async () => {
      result.current.handleIdentifierChange('   ');
      result.current.handlePasswordChange('x');
    });
    expect(result.current.errors).toEqual({});

    await submitForm(result);
    expect(result.current.errors.identifier).toBe('auth.error.identifierRequired');
    expect(result.current.errors.password).toBe('auth.error.passwordTooShort');

    await act(async () => {
      result.current.handleIdentifierChange('demo');
    });
    expect(result.current.errors.identifier).toBeUndefined();
    expect(result.current.errors.password).toBe('auth.error.passwordTooShort');

    await act(async () => {
      result.current.handlePasswordChange('short');
    });
    expect(result.current.errors.password).toBe('auth.error.passwordTooShort');

    await act(async () => {
      result.current.handlePasswordChange('password123');
    });
    expect(result.current.errors.password).toBeUndefined();
  });

  it('AC-2: trims the identifier and submits the password from the input ref', async () => {
    const fake = createFakeAuthRepository();
    fake.signIn.mockResolvedValueOnce({ ok: true, data: TEST_USER });
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);

    await act(async () => {
      result.current.handleIdentifierChange('  demo@hesabak.app  ');
      result.current.handlePasswordChange('password123');
    });
    await submitForm(result);

    expect(fake.signIn).toHaveBeenCalledTimes(1);
    expect(fake.signIn).toHaveBeenCalledWith({
      identifier: 'demo@hesabak.app',
      password: 'password123',
    });
    expect(result.current.formError).toBeUndefined();
    expect(result.current.errors).toEqual({});
    expect(result.current.identifier).toBe('  demo@hesabak.app  ');
    expect(result.current.isSubmitting).toBe(false);
  });

  it('AC-3: maps invalid credentials to the generic error key without field errors', async () => {
    const fake = createFakeAuthRepository();
    fake.signIn.mockResolvedValueOnce({ ok: false, error: 'invalid_credentials' });
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);

    await act(async () => {
      result.current.handleIdentifierChange('unknown_user');
      result.current.handlePasswordChange('wrongpassword');
    });
    await submitForm(result);

    expect(result.current.formError).toBe('auth.error.invalidCredentials');
    expect(result.current.errors).toEqual({});
    expect(result.current.identifier).toBe('unknown_user');
    expect(result.current.isSubmitting).toBe(false);
  });

  it('AC-11: exposes pending state, blocks a second submit, and maps network_error', async () => {
    const fake = createFakeAuthRepository();
    const deferred = createDeferred<AuthResult>();
    fake.signIn.mockReturnValueOnce(deferred.promise);
    const { result } = await renderAuthHook(() => useLoginForm(), fake.repository);

    await act(async () => {
      result.current.handleIdentifierChange('demo');
      result.current.handlePasswordChange('password123');
    });

    let pending!: Promise<void>;
    await act(async () => {
      pending = result.current.handleSubmit();
    });

    expect(result.current.isSubmitting).toBe(true);
    expect(result.current.formError).toBeUndefined();

    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(fake.signIn).toHaveBeenCalledTimes(1);

    await act(async () => {
      deferred.resolve({ ok: false, error: 'network_error' });
      await pending;
    });

    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.formError).toBe('auth.error.networkError');
    expect(result.current.identifier).toBe('demo');

    fake.signIn.mockResolvedValueOnce({ ok: true, data: TEST_USER });
    await submitForm(result);

    expect(result.current.formError).toBeUndefined();
    expect(fake.signIn).toHaveBeenLastCalledWith({
      identifier: 'demo',
      password: 'password123',
    });
  });

  it('AC-11: ignores a late failure after the form unmounts', async () => {
    const fake = createFakeAuthRepository();
    const deferred = createDeferred<AuthResult>();
    fake.signIn.mockReturnValueOnce(deferred.promise);
    const { result, unmount } = await renderAuthHook(
      () => useLoginForm(),
      fake.repository
    );

    await act(async () => {
      result.current.handleIdentifierChange('demo');
      result.current.handlePasswordChange('password123');
    });
    await act(async () => {
      void result.current.handleSubmit();
    });
    await unmount();

    await act(async () => {
      deferred.resolve({ ok: false, error: 'unexpected' });
      await deferred.promise;
    });

    expect(result.current.formError).toBeUndefined();
  });
});
