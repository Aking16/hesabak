import { render, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { Card } from '@/components/ui/card';
import { GlassSurface } from '@/components/ui/glass-surface';
import { GradientFill } from '@/components/ui/gradient-fill';
import { I18nProvider } from '@/lib/i18n';

describe('<GradientFill />', () => {
  it('lays out left-to-right in LTR and mirrors horizontally in RTL', async () => {
    const ltr = await render(
      <I18nProvider locale="en">
        <GradientFill tone="primary" testID="gradient" />
      </I18nProvider>
    );
    expect(ltr.getByTestId('gradient').props.startPoint).toEqual([0, 0.5]);
    expect(ltr.getByTestId('gradient').props.endPoint).toEqual([1, 0.5]);
    await ltr.unmount();

    const rtl = await render(
      <I18nProvider locale="fa">
        <GradientFill tone="primary" testID="gradient" />
      </I18nProvider>
    );
    expect(rtl.getByTestId('gradient').props.startPoint).toEqual([1, 0.5]);
    expect(rtl.getByTestId('gradient').props.endPoint).toEqual([0, 0.5]);
  });
});

describe('<GlassSurface />', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders blur plus a translucent tint and hero sheen by default', async () => {
    const view = await render(
      <Card size="hero" testID="hero">
        <></>
      </Card>
    );
    expect(view.getByTestId('glass-blur-hero')).toBeOnTheScreen();
    expect(view.getByTestId('glass-tint').props.className).toContain(
      'bg-glass'
    );
    expect(view.getByTestId('glass-sheen')).toBeOnTheScreen();
  });

  it('drops sheen for plain card glass unless requested', async () => {
    const view = await render(
      <GlassSurface radius="card">
        <></>
      </GlassSurface>
    );
    expect(view.getByTestId('glass-blur-card')).toBeOnTheScreen();
    expect(view.queryByTestId('glass-sheen')).toBeNull();
  });

  it('switches to an opaque solid surface when Reduce Transparency is on', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled')
      .mockResolvedValue(true);
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() } as unknown as ReturnType<
        typeof AccessibilityInfo.addEventListener
      >);

    const view = await render(
      <Card size="hero" testID="hero">
        <></>
      </Card>
    );

    await waitFor(() => {
      expect(view.getByTestId('glass-tint').props.className).toContain(
        'bg-surface'
      );
    });
    expect(view.queryByTestId('glass-blur-hero')).toBeNull();
    expect(view.queryByTestId('glass-sheen')).toBeNull();
  });
});
