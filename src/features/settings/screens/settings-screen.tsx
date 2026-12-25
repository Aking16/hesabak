import { ScrollView, View } from 'react-native';

import { AppearanceSection } from '@/features/settings/components/appearance-section';

/**
 * Settings tab root (specs/10-SETTINGS.md). This branch owns the Appearance
 * section; Profile, Security, Data and About rows land with their own branches.
 */
export function SettingsScreen() {
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 p-4 pb-10">
        <AppearanceSection />
      </ScrollView>
    </View>
  );
}

export default SettingsScreen;
