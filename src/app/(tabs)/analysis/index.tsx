import { icon } from '@/components/ui/app-icon';
import { TabPlaceholderScreen } from '@/features/shell/screens/tab-placeholder-screen';

export default function AnalysisScreen() {
  return (
    <TabPlaceholderScreen
      bodyKey="placeholder.analysisBody"
      iconName={icon('chart.bar', 'bar_chart')}
    />
  );
}
