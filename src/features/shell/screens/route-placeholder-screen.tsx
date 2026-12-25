import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { icon } from '@/components/ui/app-icon';
import { useT, type TranslationKey } from '@/lib/i18n';

export type RoutePlaceholderScreenProps = {
  titleKey: TranslationKey;
  bodyKey?: TranslationKey;
};

/** Phase 0 skeleton for shared detail routes; replaced as features land. */
export function RoutePlaceholderScreen({
  titleKey,
  bodyKey = 'placeholder.nextMilestone',
}: RoutePlaceholderScreenProps) {
  const t = useT();
  return (
    <GlassCanvas>
      <ScrollView
        className="flex-1"
        contentContainerClassName="flex-grow p-4">
        <View className="gap-3">
          <Badge label={t('placeholder.comingSoon')} tone="primary" />
          <AppText role="title" accessibilityRole="header">
            {t(titleKey)}
          </AppText>
          <EmptyState
            icon={icon('square.stack.3d.up', 'account_balance_wallet')}
            message={t(bodyKey)}
          />
        </View>
      </ScrollView>
    </GlassCanvas>
  );
}

export type FormSheetPlaceholderScreenProps = {
  titleKey: TranslationKey;
  bodyKey?: TranslationKey;
};

/**
 * Phase 0 skeleton for form-sheet routes. Android form sheets have no native
 * header, so the body renders its own translated title and close action.
 */
export function FormSheetPlaceholderScreen({
  titleKey,
  bodyKey = 'placeholder.nextMilestone',
}: FormSheetPlaceholderScreenProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <GlassCanvas
      className="gap-4 px-4"
      style={{ paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 16) }}>
      <View className="flex-row items-center justify-between gap-3">
        <AppText role="heading" accessibilityRole="header" className="flex-1">
          {t(titleKey)}
        </AppText>
        <Button variant="ghost" size="sm" onPress={() => router.back()}>
          {t('common.close')}
        </Button>
      </View>
      <EmptyState
        icon={icon('square.and.pencil', 'edit')}
        message={t(bodyKey)}
      />
    </GlassCanvas>
  );
}
