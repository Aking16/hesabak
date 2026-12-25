import type { PropsWithChildren } from 'react';

import { I18nProvider } from '@/lib/i18n';
import { createMockAppearanceRepository } from '@/lib/settings/mock/appearance-repository.mock';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';
import type {
  AppearanceSettings,
  SettingsErrorCode,
} from '@/lib/settings/types';

import {
  AppearanceProvider,
  useAppearance,
} from '../appearance-context';
import type { AppearanceRepository } from '@/lib/settings/appearance-repository';

export type AppearanceWrapperOptions = {
  settings?: AppearanceSettings;
  repository?: AppearanceRepository;
  loadError?: SettingsErrorCode | null;
};

function LocaleBridge({ children }: PropsWithChildren) {
  const { language, digits, calendar, currencyDisplay } = useAppearance();
  return (
    <I18nProvider
      locale={language}
      digits={digits}
      calendar={calendar}
      currencyDisplay={currencyDisplay}>
      {children}
    </I18nProvider>
  );
}

/**
 * Builds a wrapper around `AppearanceProvider` that also feeds its locale into
 * `I18nProvider`, mirroring the root layout without router/splash modules.
 */
export function createAppearanceWrapper(options: AppearanceWrapperOptions = {}) {
  const settings = options.settings ?? defaultAppearance;
  const repository =
    options.repository ??
    createMockAppearanceRepository({ initial: settings });
  const loadError = options.loadError ?? null;

  function Wrapper({ children }: PropsWithChildren) {
    return (
      <AppearanceProvider
        initialSettings={settings}
        initialLoadError={loadError}
        repository={repository}>
        <LocaleBridge>{children}</LocaleBridge>
      </AppearanceProvider>
    );
  }

  return { Wrapper, settings, repository };
}
