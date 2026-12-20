import { render, screen, within } from '@testing-library/react-native';

import AppTabs from '@/components/app-tabs';
import { I18nProvider } from '@/lib/i18n';

jest.mock('expo-router/native-tabs', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const RN = jest.requireActual<typeof import('react-native')>('react-native');

  function NativeTabs({ children }: { children?: React.ReactNode }) {
    return React.createElement(RN.View, { testID: 'native-tabs' }, children);
  }

  function Trigger({ name, children }: { name: string; children?: React.ReactNode }) {
    return React.createElement(RN.View, { testID: `tab-trigger-${name}` }, children);
  }

  function Label({ children }: { children?: React.ReactNode }) {
    return React.createElement(RN.Text, null, children);
  }

  function Icon() {
    return null;
  }

  const CompoundTrigger = Object.assign(Trigger, { Label, Icon });

  return { NativeTabs: Object.assign(NativeTabs, { Trigger: CompoundTrigger }) };
});

describe('AppTabs (native)', () => {
  it('renders the five tabs in order with English labels', async () => {
    await render(
      <I18nProvider initialLocale="en">
        <AppTabs />
      </I18nProvider>
    );

    const triggers = screen.getAllByTestId(/^tab-trigger-/);
    expect(triggers.map((node) => node.props.testID)).toEqual([
      'tab-trigger-home',
      'tab-trigger-expenses',
      'tab-trigger-incomes',
      'tab-trigger-analysis',
      'tab-trigger-settings',
    ]);
    expect(triggers.map((node) => within(node).getByText(/./).props.children)).toEqual([
      'Home',
      'Expenses',
      'Incomes',
      'Analysis',
      'Settings',
    ]);
  });

  it('renders translated Persian labels', async () => {
    await render(
      <I18nProvider initialLocale="fa">
        <AppTabs />
      </I18nProvider>
    );

    const triggers = screen.getAllByTestId(/^tab-trigger-/);
    expect(triggers.map((node) => within(node).getByText(/./).props.children)).toEqual([
      'خانه',
      'هزینه‌ها',
      'درآمدها',
      'تحلیل',
      'تنظیمات',
    ]);
  });
});
