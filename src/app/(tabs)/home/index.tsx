import { icon } from '@/components/ui/app-icon';
import { TabPlaceholderScreen } from '@/features/shell/screens/tab-placeholder-screen';

export default function HomeScreen() {
  return (
    <TabPlaceholderScreen
      bodyKey="home.placeholderBody"
      iconName={icon('house', 'home')}
      quickAdd={{ mode: 'sheet' }}
    />
  );
}
