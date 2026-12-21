import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useI18n } from '@/lib/i18n';

export type OnboardingProgressProps = {
  step: 1 | 2;
  total?: 2;
};

/**
 * Localized step indicator. Column layout (label above a flexible bar) keeps
 * the label readable at 320 pt / 200% font scale and in RTL without clipping.
 */
export function OnboardingProgress({ step, total = 2 }: OnboardingProgressProps) {
  const { t } = useI18n();
  const label = t('onboarding.progress', { step, total });

  return (
    <View testID="onboarding-progress" className="gap-2">
      <AppText role="caption" tone="muted" testID="onboarding-progress-label">
        {label}
      </AppText>
      <ProgressBar
        progress={step / total}
        accessibilityLabel={label}
        accessibilityValueText={label}
      />
    </View>
  );
}
