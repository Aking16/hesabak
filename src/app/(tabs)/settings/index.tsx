import { icon } from '@/components/ui/app-icon';
import { TabPlaceholderScreen } from '@/features/shell/screens/tab-placeholder-screen';

export default function SettingsScreen() {
  return (
    <TabPlaceholderScreen
      bodyKey="placeholder.settingsBody"
      iconName={icon('gearshape', 'settings')}
    />
  );
}
