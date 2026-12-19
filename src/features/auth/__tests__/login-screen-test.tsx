import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import type { AuthResult } from '@/lib/auth/types';
import { IDENTIFIER_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '@/lib/auth/validation';

import { LoginScreen } from '../screens/login-screen';
import {
  createDeferred,
  createFakeAuthRepository,
  renderWithAuthProviders,
  TEST_USER,
} from './test-utils';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

describe('<LoginScreen />', () => {
  it('AC-1: renders the title, labelled fields, submit button, and sign-up link', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<LoginScreen />, fake.repository);

    expect(screen.getByRole('header', { name: 'Sign in' })).toBeOnTheScreen();
    expect(screen.getByText('Track your money with confidence.')).toBeOnTheScreen();
    expect(screen.getByText('Email or username')).toBeOnTheScreen();
    expect(screen.getByText('Password')).toBeOnTheScreen();
    expect(screen.getByLabelText('Email or username')).toBeOnTheScreen();
    expect(screen.getByLabelText('Password')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeOnTheScreen();
  });

  it('AC-9: configures autofill, keyboard, max length, and a working password reveal', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<LoginScreen />, fake.repository);

    const identifier = screen.getByTestId('login-identifier-input');
    expect(identifier.props.maxLength).toBe(IDENTIFIER_MAX_LENGTH);
    expect(identifier.props.autoComplete).toBe('username');
    expect(identifier.props.textContentType).toBe('username');
    expect(identifier.props.keyboardType).toBe('email-address');
    expect(identifier.props.autoCapitalize).toBe('none');
    expect(identifier.props.autoCorrect).toBe(false);

    const password = screen.getByTestId('login-password-input');
    expect(password.props.maxLength).toBe(PASSWORD_MAX_LENGTH);
    expect(password.props.autoComplete).toBe('current-password');
    expect(password.props.textContentType).toBe('password');
    expect(password.props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByTestId('login-password-input').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeOnTheScreen();
  });

  it('AC-4: validates required fields and keeps the entered values', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<LoginScreen />, fake.repository);

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter your email or username.')).toBeOnTheScreen();
    expect(screen.getByText('Enter a password.')).toBeOnTheScreen();
    expect(fake.signIn).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId('login-identifier-input'), 'demo');
    await fireEvent.changeText(screen.getByTestId('login-password-input'), 'short');

    expect(screen.queryByText('Enter your email or username.')).not.toBeOnTheScreen();
    expect(screen.getByText('Use at least 8 characters.')).toBeOnTheScreen();
  });

  it('AC-2: trims the identifier, submits credentials, and clears the form error on success', async () => {
    const fake = createFakeAuthRepository();
    fake.signIn.mockResolvedValueOnce({ ok: true, data: TEST_USER });

    await renderWithAuthProviders(<LoginScreen />, fake.repository);

    await fireEvent.changeText(
      screen.getByTestId('login-identifier-input'),
      '  demo@hesabak.app  '
    );
    await fireEvent.changeText(
      screen.getByTestId('login-password-input'),
      'password123'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(fake.signIn).toHaveBeenCalledWith({
        identifier: 'demo@hesabak.app',
        password: 'password123',
      });
    });
    expect(screen.queryByTestId('auth-error-banner')).not.toBeOnTheScreen();
  });

  it('AC-3: shows one generic error banner for invalid credentials', async () => {
    const fake = createFakeAuthRepository();
    fake.signIn.mockResolvedValueOnce({ ok: false, error: 'invalid_credentials' });

    await renderWithAuthProviders(<LoginScreen />, fake.repository);

    await fireEvent.changeText(
      screen.getByTestId('login-identifier-input'),
      'unknown_user'
    );
    await fireEvent.changeText(
      screen.getByTestId('login-password-input'),
      'wrongpassword'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(screen.getByText('Incorrect email/username or password.')).toBeOnTheScreen();
    });
    expect(screen.getByTestId('auth-error-banner')).toBeOnTheScreen();
    expect(screen.getAllByText('Incorrect email/username or password.')).toHaveLength(1);
    expect(screen.getByTestId('login-identifier-input').props.value).toBe('unknown_user');
  });

  it('AC-11: disables submit and shows pending copy while the request is in flight', async () => {
    const fake = createFakeAuthRepository();
    const deferred = createDeferred<AuthResult>();
    fake.signIn.mockReturnValueOnce(deferred.promise);

    await renderWithAuthProviders(<LoginScreen />, fake.repository);

    await fireEvent.changeText(screen.getByTestId('login-identifier-input'), 'demo');
    await fireEvent.changeText(
      screen.getByTestId('login-password-input'),
      'password123'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Signing in…')).toBeOnTheScreen();
    expect(screen.getByTestId('login-submit-button').props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });

    deferred.resolve({ ok: false, error: 'network_error' });

    await waitFor(() => {
      expect(
        screen.getByText('Could not connect. Check your connection and try again.')
      ).toBeOnTheScreen();
    });
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    expect(screen.getByTestId('login-identifier-input').props.value).toBe('demo');
  });

  it('AC-10: renders Persian auth copy for a Persian locale', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<LoginScreen />, fake.repository, 'fa');

    expect(screen.getByLabelText('ایمیل یا نام کاربری')).toBeOnTheScreen();
    expect(screen.getByLabelText('گذرواژه')).toBeOnTheScreen();
    expect(screen.getAllByText('ورود').length).toBeGreaterThan(0);
    expect(screen.getByText('حساب ندارید؟')).toBeOnTheScreen();
  });

  it('AC-1: navigates to sign-up from the footer link', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<LoginScreen />, fake.repository);
    await fireEvent.press(screen.getByTestId('login-signup-link'));

    expect(router.push).toHaveBeenCalledWith('/signup');
  });
});
