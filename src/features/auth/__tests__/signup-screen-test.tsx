import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import type { AuthResult } from '@/lib/auth/types';
import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
} from '@/lib/auth/validation';

import { SignUpScreen } from '../screens/signup-screen';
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

describe('<SignUpScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('AC-1: renders the title, labelled fields, submit button, sign-in link, and strength meter', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    expect(
      screen.getByRole('header', { name: 'Create your account' })
    ).toBeOnTheScreen();
    expect(screen.getByText('One account for every balance.')).toBeOnTheScreen();
    expect(screen.getByLabelText('Username')).toBeOnTheScreen();
    expect(screen.getByLabelText('Email')).toBeOnTheScreen();
    expect(screen.getByLabelText('Password')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Create account' })
    ).toBeOnTheScreen();
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeOnTheScreen();
    expect(screen.getByTestId('password-strength-meter')).toBeOnTheScreen();
  });

  it('AC-9: configures autofill, keyboard, max length, and password reveal', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    const username = screen.getByTestId('signup-username-input');
    expect(username.props.maxLength).toBe(USERNAME_MAX_LENGTH);
    expect(username.props.autoComplete).toBe('username-new');
    expect(username.props.textContentType).toBe('username');
    expect(username.props.autoCapitalize).toBe('none');
    expect(username.props.autoCorrect).toBe(false);

    const email = screen.getByTestId('signup-email-input');
    expect(email.props.maxLength).toBe(EMAIL_MAX_LENGTH);
    expect(email.props.autoComplete).toBe('email');
    expect(email.props.textContentType).toBe('emailAddress');
    expect(email.props.keyboardType).toBe('email-address');
    expect(email.props.autoCapitalize).toBe('none');
    expect(email.props.autoCorrect).toBe(false);

    const password = screen.getByTestId('signup-password-input');
    expect(password.props.maxLength).toBe(PASSWORD_MAX_LENGTH);
    expect(password.props.autoComplete).toBe('new-password');
    expect(password.props.textContentType).toBe('newPassword');
    expect(password.props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByTestId('signup-password-input').props.secureTextEntry).toBe(
      false
    );
    expect(
      screen.getByRole('button', { name: 'Hide password' })
    ).toBeOnTheScreen();
  });

  it('AC-5: shows inline errors and retains entered values on an invalid submit', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    await fireEvent.changeText(
      screen.getByTestId('signup-username-input'),
      'ab'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    expect(
      screen.getByText('Use 3-20 letters, numbers or underscores.')
    ).toBeOnTheScreen();
    expect(screen.getByText('Enter your email address.')).toBeOnTheScreen();
    expect(screen.getByText('Enter a password.')).toBeOnTheScreen();
    expect(fake.signUp).not.toHaveBeenCalled();
    expect(screen.getByTestId('signup-username-input').props.value).toBe('ab');

    await fireEvent.changeText(
      screen.getByTestId('signup-password-input'),
      'short'
    );

    expect(screen.queryByText('Enter a password.')).not.toBeOnTheScreen();
    expect(screen.getByText('Use at least 8 characters.')).toBeOnTheScreen();
  });

  it('AC-8: updates the strength meter as the password changes', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    expect(
      screen.getByRole('progressbar', { name: 'Password strength' }).props
        .accessibilityValue
    ).toEqual({ min: 0, max: 4, now: 0, text: 'Weak' });

    await fireEvent.changeText(
      screen.getByTestId('signup-password-input'),
      'Abcdef1!'
    );

    expect(screen.getByText('Strong')).toBeOnTheScreen();
    expect(
      screen.getByRole('progressbar', { name: 'Password strength' }).props
        .accessibilityValue
    ).toEqual({ min: 0, max: 4, now: 4, text: 'Strong' });
    expect(
      screen.getByLabelText('At least one symbol: Met')
    ).toBeOnTheScreen();
  });

  it('AC-7: trims the username and email and submits via the session', async () => {
    const fake = createFakeAuthRepository();
    fake.signUp.mockResolvedValueOnce({ ok: true, data: TEST_USER });

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    await fireEvent.changeText(
      screen.getByTestId('signup-username-input'),
      '  jane_doe  '
    );
    await fireEvent.changeText(
      screen.getByTestId('signup-email-input'),
      '  jane@hesabak.app  '
    );
    await fireEvent.changeText(
      screen.getByTestId('signup-password-input'),
      'password123'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(fake.signUp).toHaveBeenCalledWith({
        username: 'jane_doe',
        email: 'jane@hesabak.app',
        password: 'password123',
      });
    });
    expect(screen.queryByTestId('auth-error-banner')).not.toBeOnTheScreen();
  });

  it('AC-6: shows the duplicate email error banner and retains the form', async () => {
    const fake = createFakeAuthRepository();
    fake.signUp.mockResolvedValueOnce({ ok: false, error: 'email_taken' });

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    await fireEvent.changeText(
      screen.getByTestId('signup-username-input'),
      'demo'
    );
    await fireEvent.changeText(
      screen.getByTestId('signup-email-input'),
      'demo@hesabak.app'
    );
    await fireEvent.changeText(
      screen.getByTestId('signup-password-input'),
      'password123'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(
        screen.getByText('An account with this email already exists.')
      ).toBeOnTheScreen();
    });
    expect(screen.getByTestId('auth-error-banner')).toBeOnTheScreen();
    expect(screen.getByTestId('signup-username-input').props.value).toBe('demo');
    expect(screen.getByTestId('signup-email-input').props.value).toBe(
      'demo@hesabak.app'
    );
  });

  it('AC-11: disables submit and shows pending copy while the request is in flight', async () => {
    const fake = createFakeAuthRepository();
    const deferred = createDeferred<AuthResult>();
    fake.signUp.mockReturnValueOnce(deferred.promise);

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);

    await fireEvent.changeText(
      screen.getByTestId('signup-username-input'),
      'jane_doe'
    );
    await fireEvent.changeText(
      screen.getByTestId('signup-email-input'),
      'jane@hesabak.app'
    );
    await fireEvent.changeText(
      screen.getByTestId('signup-password-input'),
      'password123'
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Creating account…')).toBeOnTheScreen();
    expect(screen.getByTestId('signup-submit-button').props.accessibilityState).toEqual(
      { disabled: true, busy: true }
    );

    deferred.resolve({ ok: false, error: 'network_error' });

    await waitFor(() => {
      expect(
        screen.getByText('Could not connect. Check your connection and try again.')
      ).toBeOnTheScreen();
    });
    expect(screen.getByRole('button', { name: 'Create account' })).toBeOnTheScreen();
    expect(screen.getByTestId('signup-username-input').props.value).toBe(
      'jane_doe'
    );
  });

  it('AC-10: renders Persian copy for the sign-up form', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<SignUpScreen />, fake.repository, 'fa');

    expect(screen.getByLabelText('نام کاربری')).toBeOnTheScreen();
    expect(screen.getByLabelText('ایمیل')).toBeOnTheScreen();
    expect(screen.getByLabelText('گذرواژه')).toBeOnTheScreen();
    expect(screen.getAllByText('ساخت حساب').length).toBeGreaterThan(0);
    expect(screen.getByText('قبلاً حساب دارید؟')).toBeOnTheScreen();
  });

  it('AC-1: navigates back to sign-in from the footer link', async () => {
    const fake = createFakeAuthRepository();

    await renderWithAuthProviders(<SignUpScreen />, fake.repository);
    await fireEvent.press(screen.getByTestId('signup-signin-link'));

    expect(router.replace).toHaveBeenCalledWith('/login');
  });
});
