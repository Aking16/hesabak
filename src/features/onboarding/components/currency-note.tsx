import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { useI18n } from '@/lib/i18n';

/**
 * Fixed currency note for onboarding. Toman is the only currency in v1 and the
 * Rial display preference lives in Settings, so this is informational only —
 * no picker, switch or alternative currency control.
 */
export function CurrencyNote() {
  const { t } = useI18n();

  return (
    <View className="gap-3">
      <SectionHeader title={t('onboarding.currency.title')} />
      <Card testID="onboarding-currency-note" className="gap-1">
        <AppText role="heading">{t('onboarding.currency.toman')}</AppText>
        <AppText role="body" tone="muted">
          {t('onboarding.currency.note')}
        </AppText>
      </Card>
    </View>
  );
}
