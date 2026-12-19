import { render, screen } from '@testing-library/react-native';

import { evaluatePasswordStrength } from '@/lib/auth/password-strength';

import { PasswordStrengthMeter } from '../components/password-strength-meter';
import { AuthProviders, createFakeAuthRepository } from './test-utils';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

async function renderMeter(password: string, locale: 'en' | 'fa' = 'en') {
  const fake = createFakeAuthRepository();
  const strength = evaluatePasswordStrength(password);

  return render(
    <AuthProviders repository={fake.repository} locale={locale}>
      <PasswordStrengthMeter strength={strength} />
    </AuthProviders>
  );
}

describe('<PasswordStrengthMeter />', () => {
  it('AC-8: renders four segments, verdict, and progressbar for an empty password', async () => {
    await renderMeter('');

    expect(screen.getByTestId('password-strength-meter')).toBeOnTheScreen();
    expect(screen.getByText('Password strength')).toBeOnTheScreen();
    expect(screen.getByText('Weak')).toBeOnTheScreen();

    for (let index = 0; index < 4; index += 1) {
      expect(
        screen.getByTestId(`password-strength-segment-${index}`)
      ).toBeOnTheScreen();
    }

    const progressbar = screen.getByRole('progressbar', {
      name: 'Password strength',
    });
    expect(progressbar.props.accessibilityValue).toEqual({
      min: 0,
      max: 4,
      now: 0,
      text: 'Weak',
    });
  });

  it('AC-8: maps each strength verdict to its progressbar value', async () => {
    const cases = [
      { password: 'abcdefgh', score: 1, verdict: 'Weak' },
      { password: 'abcdefg1', score: 2, verdict: 'Fair' },
      { password: 'Abcdefg1', score: 3, verdict: 'Good' },
      { password: 'Abcdef1!', score: 4, verdict: 'Strong' },
    ] as const;

    for (const { password, score, verdict } of cases) {
      const view = await renderMeter(password);
      const progressbar = screen.getByRole('progressbar', {
        name: 'Password strength',
      });

      expect(screen.getByText(verdict)).toBeOnTheScreen();
      expect(progressbar.props.accessibilityValue).toEqual({
        min: 0,
        max: 4,
        now: score,
        text: verdict,
      });
      await view.unmount();
    }
  });

  it('AC-8: lists four rule rows with visible labels, symbols, and state labels', async () => {
    await renderMeter('Abcdefg1');

    expect(screen.getByText('At least 8 characters')).toBeOnTheScreen();
    expect(screen.getByText('Upper and lowercase letters')).toBeOnTheScreen();
    expect(screen.getByText('At least one number')).toBeOnTheScreen();
    expect(screen.getByText('At least one symbol')).toBeOnTheScreen();

    expect(
      screen.getByLabelText('At least 8 characters: Met')
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Upper and lowercase letters: Met')
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('At least one number: Met')).toBeOnTheScreen();
    expect(
      screen.getByLabelText('At least one symbol: Not met')
    ).toBeOnTheScreen();

    expect(screen.getAllByText('✓')).toHaveLength(3);
    expect(screen.getAllByText('○')).toHaveLength(1);
  });

  it('AC-8: shows all rules unmet for an empty password', async () => {
    await renderMeter('');

    expect(
      screen.getByLabelText('At least 8 characters: Not met')
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Upper and lowercase letters: Not met')
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('At least one number: Not met')
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('At least one symbol: Not met')
    ).toBeOnTheScreen();
    expect(screen.getAllByText('○')).toHaveLength(4);
  });

  it('AC-8: updates without crashing when the strength changes', async () => {
    const fake = createFakeAuthRepository();
    const { rerender } = await render(
      <AuthProviders repository={fake.repository}>
        <PasswordStrengthMeter strength={evaluatePasswordStrength('')} />
      </AuthProviders>
    );

    await rerender(
      <AuthProviders repository={fake.repository}>
        <PasswordStrengthMeter strength={evaluatePasswordStrength('Abcdef1!')} />
      </AuthProviders>
    );

    expect(screen.getByText('Strong')).toBeOnTheScreen();
    expect(
      screen.getByRole('progressbar', { name: 'Password strength' }).props
        .accessibilityValue
    ).toEqual({
      min: 0,
      max: 4,
      now: 4,
      text: 'Strong',
    });
  });

  it('AC-10: renders the meter in Persian', async () => {
    await renderMeter('Abcdef1!', 'fa');

    expect(screen.getByText('قدرت گذرواژه')).toBeOnTheScreen();
    expect(screen.getByText('قوی')).toBeOnTheScreen();
    expect(
      screen.getByRole('progressbar', { name: 'قدرت گذرواژه' }).props
        .accessibilityValue
    ).toEqual({
      min: 0,
      max: 4,
      now: 4,
      text: 'قوی',
    });
  });
});
