import { render, screen } from '@testing-library/react-native';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';

import { QuickAddSheet } from '../quick-add-sheet';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock('expo-symbols', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    SymbolView: (props: { name: { ios: string }; testID?: string; style?: StyleProp<ViewStyle> }) =>
      React.createElement(RN.View, {
        testID: props.testID ?? `symbol-${props.name.ios}`,
        style: props.style,
      }),
  };
});

jest.mock('@expo/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    BottomSheet: (props: {
      isPresented?: boolean;
      children?: import('react').ReactNode;
    }) => (props.isPresented ? React.createElement(RN.View, null, props.children) : null),
    RNHostView: (props: { children?: import('react').ReactNode }) =>
      React.createElement(RN.View, null, props.children),
  };
});

describe('<QuickAddSheet />', () => {
  it('keeps the sheet title and all row labels on logical RTL alignment', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, language: 'fa' },
    });

    await render(
      <Wrapper>
        <QuickAddSheet visible onDismiss={() => {}} />
      </Wrapper>
    );

    for (const label of ['ثبت جدید', 'هزینه', 'درآمد', 'انتقال']) {
      expect(StyleSheet.flatten(screen.getByText(label).props.style)).toMatchObject({
        writingDirection: 'rtl',
        textAlign: 'start',
      });
    }
  });

  it('mirrors directional arrow icons in RTL', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, language: 'fa' },
    });

    await render(
      <Wrapper>
        <QuickAddSheet visible onDismiss={() => {}} />
      </Wrapper>
    );

    for (const symbol of [
      'arrow.down.left',
      'arrow.up.right',
      'arrow.left.arrow.right',
      'chevron.forward',
    ]) {
      for (const icon of screen.getAllByTestId(`symbol-${symbol}`, {
        includeHiddenElements: true,
      })) {
        expect(StyleSheet.flatten(icon.props.style)).toMatchObject({
          transform: [{ scaleX: -1 }],
        });
      }
    }
  });

  it('does not mirror directional arrow icons in LTR', async () => {
    const { Wrapper } = createAppearanceWrapper({
      settings: { ...defaultAppearance, language: 'en' },
    });

    await render(
      <Wrapper>
        <QuickAddSheet visible onDismiss={() => {}} />
      </Wrapper>
    );

    for (const symbol of ['arrow.down.left', 'arrow.up.right', 'arrow.left.arrow.right']) {
      expect(
        StyleSheet.flatten(
          screen.getByTestId(`symbol-${symbol}`, { includeHiddenElements: true }).props.style
        )?.transform
      ).toBeUndefined();
    }
  });
});
