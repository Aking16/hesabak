import { icon } from '@/components/ui/app-icon';
import { TabPlaceholderScreen } from '@/features/shell/screens/tab-placeholder-screen';

export default function ExpensesScreen() {
  return (
    <TabPlaceholderScreen
      bodyKey="placeholder.expensesBody"
      iconName={icon('arrow.up.right.circle', 'north_east')}
      quickAdd={{ mode: 'direct', kind: 'expense' }}
    />
  );
}
