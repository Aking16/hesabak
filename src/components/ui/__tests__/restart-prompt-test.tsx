import { fireEvent, render, screen } from '@testing-library/react-native';

import { I18nProvider } from '@/lib/i18n';

import { RestartPrompt } from '../restart-prompt';

const PROPS = {
  title: 'Restart needed',
  message: 'Right-to-left and left-to-right layouts only update after the app restarts.',
  hint: 'If the layout does not change, close and reopen the app.',
  restartLabel: 'Restart now',
  laterLabel: 'Later',
};

describe('<RestartPrompt />', () => {
  it('renders accessible dialog copy and invokes the chosen action', async () => {
    const onRestart = jest.fn();
    const onLater = jest.fn();
    await render(
      <I18nProvider initialLocale="en">
        <RestartPrompt visible {...PROPS} onRestart={onRestart} onLater={onLater} />
      </I18nProvider>
    );

    expect(screen.getByRole('header', { name: PROPS.title })).toBeOnTheScreen();
    expect(screen.getByText(PROPS.message)).toBeOnTheScreen();
    expect(screen.getByText(PROPS.hint)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: PROPS.restartLabel }));
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(onLater).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: PROPS.laterLabel }));
    expect(onLater).toHaveBeenCalledTimes(1);
  });

  it('renders nothing while hidden', async () => {
    const onRestart = jest.fn();
    const onLater = jest.fn();
    await render(
      <I18nProvider initialLocale="en">
        <RestartPrompt visible={false} {...PROPS} onRestart={onRestart} onLater={onLater} />
      </I18nProvider>
    );

    expect(screen.queryByTestId('restart-prompt')).toBeNull();
  });
});
