import { Redirect } from 'expo-router';

import { useOnboardingDraft } from '@/features/onboarding/hooks/onboarding-draft-context';
import { useLedger } from '@/lib/finance/ledger-context';

/**
 * Entry route. A completed ledger opens the Home tab; otherwise onboarding
 * resumes on the step stored in the draft (Preferences when no draft exists).
 */
export default function IndexRoute() {
  const ledger = useLedger();
  const { draft } = useOnboardingDraft();

  if (
    ledger.status === 'ready' &&
    ledger.data?.ledger.onboardingComplete === true
  ) {
    return <Redirect href="/home" />;
  }

  const onboardingHref: '/account' | '/preferences' =
    draft?.screen === 'account' ? '/account' : '/preferences';

  return <Redirect href={onboardingHref} />;
}
