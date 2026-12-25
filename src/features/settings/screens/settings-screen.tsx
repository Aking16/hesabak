import { ScrollView } from 'react-native';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { AppearanceSection } from '@/features/settings/components/appearance-section';

/**
 * Settings tab root (specs/10-SETTINGS.md). This branch owns the Appearance
 * section; Profile, Security, Data and About rows land with their own branches.
 */
export function SettingsScreen() {
  return (
    <GlassCanvas>
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 p-4 pb-28">
        <AppearanceSection />
      </ScrollView>
    </GlassCanvas>
  );
}

export default SettingsScreen;
