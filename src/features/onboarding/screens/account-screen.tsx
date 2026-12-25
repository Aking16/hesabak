import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { useLedger } from '@/lib/finance/ledger-context';

import { OnboardingAccountForm } from '../components/onboarding-account-form';
import { OnboardingProgress } from '../components/onboarding-progress';
import { useOnboardingDraft } from '../hooks/onboarding-draft-context';
import type { OnboardingDraft } from '../types';

type AccountScreenContentProps = {
  draft: OnboardingDraft;
};

/**
 * Step 2 body. Split out so the account form only mounts once the draft is
 * resolved and always receives concrete initial values.
 */
function AccountScreenContent({ draft }: AccountScreenContentProps) {
  const { completeOnboarding } = useLedger();
  const { updateAccountDraft, clearDraft } = useOnboardingDraft();

  return (
    <GlassCanvas testID="onboarding-account-screen">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow gap-6 p-5 pb-10"
          keyboardShouldPersistTaps="handled">
          <OnboardingProgress step={2} />
          <OnboardingAccountForm
            initialValues={{
              profileName: draft.profileName,
              accountName: draft.accountName,
              accountType: draft.accountType,
              openingBalance: draft.openingBalance,
            }}
            language={draft.language}
            calendar={draft.calendar}
            onValuesChange={updateAccountDraft}
            onSubmit={completeOnboarding}
            onSuccess={clearDraft}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </GlassCanvas>
  );
}

/**
 * Step 2 of onboarding: the first account. Completion writes the ledger and
 * clears the draft; the root gate then swaps the onboarding stack for the app,
 * so there is no navigation here. The native stack header provides back.
 */
export function AccountScreen() {
  const { draft, setScreen } = useOnboardingDraft();

  useFocusEffect(
    useCallback(() => {
      setScreen('account');
    }, [setScreen])
  );

  if (!draft) {
    return null;
  }

  return <AccountScreenContent draft={draft} />;
}

export default AccountScreen;
