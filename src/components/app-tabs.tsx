import { NativeTabs } from 'expo-router/native-tabs';

import { TAB_DEFINITIONS } from '@/components/shell/tab-config';
import { Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useT } from '@/lib/i18n';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

export default function AppTabs() {
  const t = useT();
  const colors = nativeColors[resolveScheme(useColorScheme())];

  return (
    <NativeTabs
      backgroundColor={colors.surface}
      tintColor={colors.primary}
      iconColor={{ default: colors.textMuted, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 12 },
        selected: { color: colors.primary, fontFamily: Fonts.semibold, fontSize: 12 },
      }}>
      {TAB_DEFINITIONS.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Label>{t(tab.labelKey)}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
