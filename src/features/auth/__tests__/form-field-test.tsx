import { fireEvent, render, screen } from '@testing-library/react-native';

import { FormField } from '../components/form-field';
import { AuthProviders, createFakeAuthRepository } from './test-utils';

function renderField(
  props: Partial<Parameters<typeof FormField>[0]> = {}
) {
  const fake = createFakeAuthRepository();

  return render(
    <AuthProviders repository={fake.repository}>
      <FormField label="Email or username" testID="field-input" {...props} />
    </AuthProviders>
  );
}

describe('<FormField />', () => {
  it('AC-4: renders a visible label and exposes an accessible name for the input', async () => {
    await renderField({ error: 'Enter your email or username.' });

    expect(screen.getByLabelText('Email or username')).toBeOnTheScreen();
    expect(screen.getByTestId('field-input').props['aria-label']).toBe(
      'Email or username'
    );
    expect(screen.getByRole('alert')).toBeOnTheScreen();
    expect(screen.getByText('Enter your email or username.')).toBeOnTheScreen();
  });

  it('AC-4: hides the error live region while there is no error', async () => {
    await renderField();

    expect(screen.getByLabelText('Email or username')).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
  });

  it('AC-9: reveals and hides a secure value via a labelled button', async () => {
    await renderField({ secure: true });

    expect(screen.getByTestId('field-input').props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByTestId('field-input').props.secureTextEntry).toBe(false);
    expect(screen.getByText('Hide')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Hide password' }));

    expect(screen.getByTestId('field-input').props.secureTextEntry).toBe(true);
    expect(screen.getByText('Show')).toBeOnTheScreen();
  });

  it('does not render a reveal button for non-secure fields and forwards input props', async () => {
    const onChangeText = jest.fn();
    await renderField({
      maxLength: 12,
      autoComplete: 'username',
      onChangeText,
    });

    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
    expect(screen.getByTestId('field-input').props.maxLength).toBe(12);
    expect(screen.getByTestId('field-input').props.autoComplete).toBe('username');

    await fireEvent.changeText(screen.getByTestId('field-input'), 'demo');
    expect(onChangeText).toHaveBeenCalledWith('demo');
  });
});
