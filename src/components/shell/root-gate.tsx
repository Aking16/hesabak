import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { ErrorState } from '@/components/ui/states';
import { useOnboardingDraft } from '@/features/onboarding/hooks/onboarding-draft-context';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useLedger } from '@/lib/finance/ledger-context';
import { useT } from '@/lib/i18n';

/**
 * Holds the root navigator back until the app knows where the user belongs.
 *
 * - Ledger loading: a plain background view, so neither tabs nor onboarding
 *   can flash before the stored ledger resolves.
 * - Ledger read failure: a retryable error instead of the navigator.
 * - Missing/incomplete ledger: also waits for the persisted onboarding draft
 *   so the first onboarding route resumes on the right step. A completed
 *   ledger is authoritative and never waits for (or routes back to) onboarding.
 */
export function RootGate({ children }: PropsWithChildren) {
  const t = useT();
  const ledger = useLedger();
  const draft = useOnboardingDraft();

  if (ledger.status === 'loading') {
    return <View testID="root-loading" className="flex-1 bg-background" />;
  }

  if (ledger.status === 'error') {
    return (
      <View testID="root-error" className="flex-1 justify-center bg-background">
        <ErrorState
          message={t(getFinanceErrorKey(ledger.error ?? 'read_failed'))}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void ledger.reload();
          }}
        />
      </View>
    );
  }

  const onboardingComplete = ledger.data?.ledger.onboardingComplete === true;
  if (!onboardingComplete && draft.status !== 'ready') {
    return <View testID="root-loading" className="flex-1 bg-background" />;
  }

  return <>{children}</>;
}
