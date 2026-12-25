import { render } from '@testing-library/react-native';
import type { PropsWithChildren, ReactElement } from 'react';

import { ToastProvider } from '@/components/ui/toast';
import { createAppearanceWrapper } from '@/lib/appearance/__tests__/test-utils';
import { defaultAppearance } from '@/lib/settings/mock/fixtures';
import type { AppearanceSettings } from '@/lib/settings/types';

import { LedgerProvider } from '../ledger-context';
import { populatedLedgerData } from '../mock/fixtures';
import {
  createMockFinanceRepository,
  type MockFinanceRepository,
} from '../mock/finance-repository.mock';
import type { FinanceErrorCode, LedgerData } from '../types';

export type LedgerWrapperOptions = {
  data?: LedgerData | null;
  settings?: AppearanceSettings;
  repository?: MockFinanceRepository;
  loadError?: FinanceErrorCode | null;
};

function appearanceFromLedger(data: LedgerData): AppearanceSettings {
  return {
    language: data.settings.language,
    theme: data.settings.theme,
    fontScale: data.settings.fontScale,
    currencyDisplay: data.settings.currencyDisplay,
    digits: data.settings.digits,
    calendar: data.ledger.calendar,
  };
}

/**
 * Wraps screens with the full app provider chain (appearance → i18n → ledger →
 * toast) without router/splash modules. The repository is seeded with the same
 * fixture so mutations update both the mock store and provider state.
 */
export function createLedgerWrapper(options: LedgerWrapperOptions = {}) {
  const data =
    options.data === undefined ? populatedLedgerData : options.data;
  const repository =
    options.repository ?? createMockFinanceRepository({ initial: data });
  const settings =
    options.settings ??
    (data ? appearanceFromLedger(data) : defaultAppearance);
  const { Wrapper: AppearanceWrapper } = createAppearanceWrapper({ settings });

  function Wrapper({ children }: PropsWithChildren) {
    return (
      <AppearanceWrapper>
        <LedgerProvider
          initialData={data}
          initialLoadError={options.loadError}
          repository={repository}>
          <ToastProvider>{children}</ToastProvider>
        </LedgerProvider>
      </AppearanceWrapper>
    );
  }

  return {
    Wrapper,
    repository,
    data,
    settings,
    renderScreen: (element: ReactElement) =>
      render(<Wrapper>{element}</Wrapper>),
  };
}
