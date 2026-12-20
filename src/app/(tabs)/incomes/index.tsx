import { icon } from '@/components/ui/app-icon';
import { TabPlaceholderScreen } from '@/features/shell/screens/tab-placeholder-screen';

export default function IncomesScreen() {
  return (
    <TabPlaceholderScreen
      bodyKey="placeholder.incomesBody"
      iconName={icon('arrow.down.left.circle', 'south_west')}
      quickAdd={{ mode: 'direct', kind: 'income' }}
    />
  );
}
