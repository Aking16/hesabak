import { render, screen } from '@testing-library/react-native';
import { useContext } from 'react';
import { StyleSheet, Text } from 'react-native';
import { LocaleDirContext } from 'expo-router/react-navigation';

import { I18nProvider } from '@/lib/i18n';

import { DirectionRoot } from '../direction-root';

function LocaleProbe() {
  const direction = useContext(LocaleDirContext);
  return <Text testID="locale-probe">{direction}</Text>;
}

function renderWithLocale(locale: 'en' | 'fa') {
  return (
    <I18nProvider locale={locale}>
      <DirectionRoot>
        <LocaleProbe />
      </DirectionRoot>
    </I18nProvider>
  );
}

describe('<DirectionRoot />', () => {
  it('drives LocaleProvider and the root View direction from an English locale', async () => {
    await render(renderWithLocale('en'));

    expect(StyleSheet.flatten(screen.getByTestId('direction-root').props.style)).toMatchObject({
      flex: 1,
      direction: 'ltr',
    });
    expect(screen.getByTestId('direction-root').props.collapsable).toBe(false);
    expect(screen.getByTestId('locale-probe')).toHaveTextContent('ltr');
  });

  it('switches both navigation locale and root View direction live for Persian', async () => {
    const view = await render(renderWithLocale('en'));

    await view.rerender(renderWithLocale('fa'));

    expect(StyleSheet.flatten(screen.getByTestId('direction-root').props.style)).toMatchObject({
      flex: 1,
      direction: 'rtl',
    });
    expect(screen.getByTestId('locale-probe')).toHaveTextContent('rtl');
  });
});
