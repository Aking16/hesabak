import { render, screen } from '@testing-library/react-native';

import { AuthErrorBanner } from '../components/auth-error-banner';

describe('<AuthErrorBanner />', () => {
  it('AC-3: renders nothing when there is no message', async () => {
    await render(<AuthErrorBanner />);

    expect(screen.queryByTestId('auth-error-banner')).not.toBeOnTheScreen();
  });

  it('AC-3: announces the message with an assertive alert live region', async () => {
    await render(<AuthErrorBanner message="Incorrect email/username or password." />);

    const banner = screen.getByRole('alert');
    expect(banner).toBeOnTheScreen();
    expect(banner.props.testID).toBe('auth-error-banner');
    expect(banner.props.accessibilityLiveRegion).toBe('assertive');
    expect(
      screen.getByText('Incorrect email/username or password.')
    ).toBeOnTheScreen();
  });

  it('AC-11: shows a new message and clears when the message is removed', async () => {
    const { rerender } = await render(
      <AuthErrorBanner message="Could not connect. Check your connection and try again." />
    );

    expect(
      screen.getByText('Could not connect. Check your connection and try again.')
    ).toBeOnTheScreen();

    await rerender(<AuthErrorBanner message="Something went wrong. Please try again." />);

    expect(
      screen.getByText('Something went wrong. Please try again.')
    ).toBeOnTheScreen();

    await rerender(<AuthErrorBanner />);

    expect(screen.queryByTestId('auth-error-banner')).not.toBeOnTheScreen();
  });
});
