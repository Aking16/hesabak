import { TabStack } from '@/components/shell/tab-stack';
import { useT } from '@/lib/i18n';

export default function AnalysisStackLayout() {
  const t = useT();
  return <TabStack title={t('tabs.analysis')} />;
}
