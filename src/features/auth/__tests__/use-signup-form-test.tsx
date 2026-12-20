import { act } from '@testing-library/react-native';
import type { TextInputInstance } from 'react-native';

import type { AuthResult } from '@/lib/auth/types';

import { useSignUpForm } from '../hooks/use-signup-form';
import {
  createDeferred,
  createFakeAuthRepository,
  renderAuthHook,
  TEST_USER,
} from './test-utils';

type SignUpFormResult = ReturnType<typeof useSignUpForm>;

function attachFocusMocks(current: SignUpFormResult) {
  const usernameFocus = jest.fn();
  const emailFocus = jest.fn();
  const passwordFocus = jest.fn();
  current.usernameInputRef.current = {
    focus: usernameFocus,
  } as unknown as TextInputInstance;
  current.emailInputRef.current = {
    focus: emailFocus,
  } as unknown as TextInputInstance;
  current.passwordInputRef.current = {
    focus: passwordFocus,
  } as unknown as TextInputInstance;

  return { usernameFocus, emailFocus, passwordFocus };
}

async function fillForm(
  result: { current: SignUpFormResult },
  values: { username: string; email: string; password: string }
) {
  await act(async () => {
    result.current.handleUsernameChange(values.username);
    result.current.handleEmailChange(values.email);
    result.current.handlePasswordChange(values.password);
  });
}

async function submitForm(result: { current: SignUpFormResult }) {
  await act(async () => {
    await result.current.handleSubmit();
  });
}

describe('useSignUpForm', () => {
  it('AC-5: rejects an empty submit and focuses the username field first', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);
    const { usernameFocus, emailFocus, passwordFocus } = attachFocusMocks(
      result.current
    );

    await submitForm(result);

    expect(result.current.errors).toEqual({
      username: 'auth.error.usernameRequired',
      email: 'auth.error.emailRequired',
      password: 'auth.error.passwordRequired',
    });
    expect(usernameFocus).toHaveBeenCalledTimes(1);
    expect(emailFocus).not.toHaveBeenCalled();
    expect(passwordFocus).not.toHaveBeenCalled();
    expect(fake.signUp).not.toHaveBeenCalled();
    expect(result.current.formError).toBeUndefined();
  });

  it('AC-5: focuses the email field when only the email is invalid', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);
    const { usernameFocus, emailFocus, passwordFocus } = attachFocusMocks(
      result.current
    );

    await fillForm(result, {
      username: 'new_user',
      email: 'not-an-email',
      password: 'password123',
    });
    await submitForm(result);

    expect(result.current.errors.username).toBeUndefined();
    expect(result.current.errors.email).toBe('auth.error.emailInvalid');
    expect(result.current.errors.password).toBeUndefined();
    expect(emailFocus).toHaveBeenCalledTimes(1);
    expect(usernameFocus).not.toHaveBeenCalled();
    expect(passwordFocus).not.toHaveBeenCalled();
    expect(fake.signUp).not.toHaveBeenCalled();
  });

  it('AC-5: focuses the password field when only the password is invalid', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);
    const { usernameFocus, emailFocus, passwordFocus } = attachFocusMocks(
      result.current
    );

    await fillForm(result, {
      username: 'new_user',
      email: 'new@hesabak.app',
      password: 'short',
    });
    await submitForm(result);

    expect(result.current.errors.username).toBeUndefined();
    expect(result.current.errors.email).toBeUndefined();
    expect(result.current.errors.password).toBe('auth.error.passwordTooShort');
    expect(passwordFocus).toHaveBeenCalledTimes(1);
    expect(usernameFocus).not.toHaveBeenCalled();
    expect(emailFocus).not.toHaveBeenCalled();
    expect(fake.signUp).not.toHaveBeenCalled();
  });

  it('AC-5: applies username, email, and password boundary validators', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    await fillForm(result, {
      username: 'ab',
      email: 'user@invalid',
      password: 'a'.repeat(129),
    });
    await submitForm(result);

    expect(result.current.errors).toEqual({
      username: 'auth.error.usernameInvalid',
      email: 'auth.error.emailInvalid',
      password: 'auth.error.passwordTooLong',
    });

    await fillForm(result, {
      username: 'a'.repeat(21),
      email: `${'a'.repeat(255)}@example.com`,
      password: 'short',
    });
    await submitForm(result);

    expect(result.current.errors).toEqual({
      username: 'auth.error.usernameInvalid',
      email: 'auth.error.emailTooLong',
      password: 'auth.error.passwordTooShort',
    });
    expect(fake.signUp).not.toHaveBeenCalled();
  });

  it('AC-5: revalidates changed fields only after the first submit attempt', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    await act(async () => {
      result.current.handleUsernameChange('x');
      result.current.handleEmailChange('x');
      result.current.handlePasswordChange('x');
    });
    expect(result.current.errors).toEqual({});

    await submitForm(result);
    expect(result.current.errors.username).toBe('auth.error.usernameInvalid');
    expect(result.current.errors.email).toBe('auth.error.emailInvalid');
    expect(result.current.errors.password).toBe('auth.error.passwordTooShort');

    await act(async () => {
      result.current.handleUsernameChange('new_user');
      result.current.handleEmailChange('new@hesabak.app');
      result.current.handlePasswordChange('password123');
    });
    expect(result.current.errors).toEqual({
      username: undefined,
      email: undefined,
      password: undefined,
    });

    await act(async () => {
      result.current.handleUsernameChange('no spaces allowed');
    });
    expect(result.current.errors.username).toBe('auth.error.usernameInvalid');
  });

  it('AC-8: updates derived password strength as the password changes without storing it in state', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    expect(result.current.strength.score).toBe(0);
    expect(result.current.strength.level).toBe('weak');

    await act(async () => {
      result.current.handlePasswordChange('abcdefgh');
    });
    expect(result.current.strength.score).toBe(1);

    await act(async () => {
      result.current.handlePasswordChange('Abcdef1!');
    });
    expect(result.current.strength.score).toBe(4);
    expect(result.current.strength.level).toBe('strong');

    expect(
      Object.values(result.current).some(
        (value) => typeof value === 'string' && value.includes('Abcdef1!')
      )
    ).toBe(false);
  });

  it('AC-7: trims username and email and submits the password from the input ref', async () => {
    const fake = createFakeAuthRepository();
    fake.signUp.mockResolvedValueOnce({ ok: true, data: TEST_USER });
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    await fillForm(result, {
      username: '  jane_doe  ',
      email: '  jane@hesabak.app  ',
      password: 'password123',
    });
    await submitForm(result);

    expect(fake.signUp).toHaveBeenCalledTimes(1);
    expect(fake.signUp).toHaveBeenCalledWith({
      username: 'jane_doe',
      email: 'jane@hesabak.app',
      password: 'password123',
    });
    expect(result.current.formError).toBeUndefined();
    expect(result.current.errors).toEqual({});
    expect(result.current.username).toBe('  jane_doe  ');
    expect(result.current.email).toBe('  jane@hesabak.app  ');
    expect(result.current.isSubmitting).toBe(false);
  });

  it('AC-7: clears the retained password after a successful submit', async () => {
    const fake = createFakeAuthRepository();
    fake.signUp.mockResolvedValueOnce({ ok: true, data: TEST_USER });
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    await fillForm(result, {
      username: 'jane_doe',
      email: 'jane@hesabak.app',
      password: 'password123',
    });
    await submitForm(result);

    await submitForm(result);

    expect(result.current.errors.password).toBe('auth.error.passwordRequired');
    expect(fake.signUp).toHaveBeenCalledTimes(1);
  });

  it('AC-6: maps duplicate email and username errors without field errors', async () => {
    const fake = createFakeAuthRepository();
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    fake.signUp.mockResolvedValueOnce({ ok: false, error: 'email_taken' });
    await fillForm(result, {
      username: 'jane_doe',
      email: 'demo@hesabak.app',
      password: 'password123',
    });
    await submitForm(result);

    expect(result.current.formError).toBe('auth.error.emailTaken');
    expect(result.current.errors).toEqual({});
    expect(result.current.email).toBe('demo@hesabak.app');

    fake.signUp.mockResolvedValueOnce({ ok: false, error: 'username_taken' });
    await act(async () => {
      result.current.handleUsernameChange('demo');
    });
    await submitForm(result);

    expect(result.current.formError).toBe('auth.error.usernameTaken');
    expect(result.current.username).toBe('demo');
  });

  it('AC-11: exposes pending state, blocks a second submit, and maps network_error', async () => {
    const fake = createFakeAuthRepository();
    const deferred = createDeferred<AuthResult>();
    fake.signUp.mockReturnValueOnce(deferred.promise);
    const { result } = await renderAuthHook(() => useSignUpForm(), fake.repository);

    await fillForm(result, {
      username: 'jane_doe',
      email: 'jane@hesabak.app',
      password: 'password123',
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
    expect(fake.signUp).toHaveBeenCalledTimes(1);

    await act(async () => {
      deferred.resolve({ ok: false, error: 'network_error' });
      await pending;
    });

    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.formError).toBe('auth.error.networkError');
    expect(result.current.username).toBe('jane_doe');

    fake.signUp.mockResolvedValueOnce({ ok: true, data: TEST_USER });
    await submitForm(result);

    expect(result.current.formError).toBeUndefined();
    expect(fake.signUp).toHaveBeenCalledTimes(2);
  });

  it('AC-11: ignores a late failure after the form unmounts', async () => {
    const fake = createFakeAuthRepository();
    const deferred = createDeferred<AuthResult>();
    fake.signUp.mockReturnValueOnce(deferred.promise);
    const { result, unmount } = await renderAuthHook(
      () => useSignUpForm(),
      fake.repository
    );

    await fillForm(result, {
      username: 'jane_doe',
      email: 'jane@hesabak.app',
      password: 'password123',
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
