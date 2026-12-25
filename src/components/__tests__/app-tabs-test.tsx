import { fireEvent, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import AppTabs from '@/components/app-tabs';
import { createLedgerWrapper } from '@/lib/finance/__tests__/test-utils';
import { populatedLedgerData } from '@/lib/finance/mock/fixtures';
import { translate, type TranslationKey } from '@/lib/i18n';
import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';

jest.mock('expo-router/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  function Tabs({ children }: { children?: React.ReactNode }) {
    return React.createElement(RN.View, { testID: 'tabs-root' }, children);
  }

  function TabSlot() {
    return React.createElement(RN.View, { testID: 'tab-slot' });
  }

  function TabList({
    asChild,
    children,
    ...rest
  }: {
    asChild?: boolean;
    children?: React.ReactNode;
  } & Record<string, unknown>) {
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, rest);
    }
    return React.createElement(RN.View, { testID: 'tab-list' }, children);
  }

  function TabTrigger({
    asChild,
    name,
    children,
  }: {
    asChild?: boolean;
    name: string;
    children?: React.ReactNode;
  }) {
    const content =
      asChild && React.isValidElement(children)
        ? React.cloneElement(children as ReactElement<Record<string, unknown>>, {
            isFocused: name === 'home',
          })
        : children;
    return React.createElement(
      RN.View,
      { testID: `tab-host-${name}` },
      content
    );
  }

  return { Tabs, TabSlot, TabList, TabTrigger };
});

jest.mock('expo-symbols', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    SymbolView: (props: { name: { ios: string }; testID?: string }) =>
      React.createElement(RN.View, {
        testID: props.testID ?? `symbol-${props.name.ios}`,
      }),
  };
});

jest.mock('@expo/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    BottomSheet: (props: {
      isPresented?: boolean;
      testID?: string;
      children?: React.ReactNode;
    }) =>
      props.isPresented
        ? React.createElement(
            RN.View,
            { testID: props.testID },
            props.children
          )
        : null,
    RNHostView: (props: { children?: React.ReactNode }) =>
      React.createElement(RN.View, null, props.children),
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

function text(key: TranslationKey): string {
  return translate(en, 'en', key);
}

function textFa(key: TranslationKey): string {
  return translate(fa, 'fa', key);
}

function renderTabs(options?: { language?: 'en' | 'fa' }) {
  const language = options?.language ?? 'en';
  const data =
    language === 'fa'
      ? {
          ...populatedLedgerData,
          settings: {
            ...populatedLedgerData.settings,
            language: 'fa' as const,
            digits: 'persian' as const,
          },
        }
      : populatedLedgerData;
  const harness = createLedgerWrapper({ data });
  return harness.renderScreen(<AppTabs />);
}

describe('AppTabs (headless shell)', () => {
  it('renders the four tabs and the centered quick-add FAB in mirrored order', async () => {
    await renderTabs();

    const bar = screen.getByTestId('tab-bar');
    // Logical render order: two tabs, centered FAB, two tabs. DirectionRoot
    // mirrors the whole flex row for RTL without reordering the triggers.
    const ordered = within(bar)
      .getAllByTestId(/^(tab-trigger|tab-quick-add)/)
      .map((node) => node.props.testID);
    expect(ordered).toEqual([
      'tab-trigger-home',
      'tab-trigger-activity',
      'tab-quick-add',
      'tab-trigger-budgets',
      'tab-trigger-accounts',
    ]);

    expect(
      screen.getByTestId('tab-trigger-home').props.accessibilityState
    ).toEqual({ selected: true });
    expect(
      screen.getByTestId('tab-trigger-activity').props.accessibilityState
    ).toEqual({ selected: false });
    expect(
      screen.getByTestId('tab-trigger-budgets').props.accessibilityState
    ).toEqual({ selected: false });
    expect(
      screen.getByTestId('tab-trigger-accounts').props.accessibilityState
    ).toEqual({ selected: false });
  });

  it('renders English tab labels', async () => {
    await renderTabs();

    for (const [testID, key] of [
      ['tab-trigger-home', 'tabs.overview'],
      ['tab-trigger-activity', 'tabs.activity'],
      ['tab-trigger-budgets', 'tabs.budgets'],
      ['tab-trigger-accounts', 'tabs.accounts'],
    ] as const) {
      expect(
        within(screen.getByTestId(testID)).getByText(text(key))
      ).toBeOnTheScreen();
    }
  });

  it('renders translated Persian tab labels', async () => {
    await renderTabs({ language: 'fa' });

    for (const [testID, key] of [
      ['tab-trigger-home', 'tabs.overview'],
      ['tab-trigger-activity', 'tabs.activity'],
      ['tab-trigger-budgets', 'tabs.budgets'],
      ['tab-trigger-accounts', 'tabs.accounts'],
    ] as const) {
      expect(
        within(screen.getByTestId(testID)).getByText(textFa(key))
      ).toBeOnTheScreen();
    }
  });

  it('opens the quick-log keypad sheet from the FAB and labels the FAB accessibly', async () => {
    await renderTabs();

    const fab = screen.getByTestId('tab-quick-add');
    expect(fab.props.accessibilityLabel).toBe(text('quickLog.title'));
    expect(screen.queryByTestId('quick-log-keypad')).toBeNull();

    await fireEvent.press(fab);

    expect(screen.getByTestId('quick-add-sheet')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-log-keypad')).toBeOnTheScreen();
    expect(screen.getByText(text('quickLog.title'))).toBeOnTheScreen();
  });

  it('renders without the legacy five-tab labels', async () => {
    await renderTabs();

    for (const key of [
      'tabs.expenses',
      'tabs.incomes',
      'tabs.analysis',
      'tabs.settings',
    ] as const) {
      expect(screen.queryByText(text(key))).toBeNull();
    }
  });
});

