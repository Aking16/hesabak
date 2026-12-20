import { TabStack } from '@/components/shell/tab-stack';
import { useT } from '@/lib/i18n';

export default function HomeStackLayout() {
  const t = useT();
  // Phase 0 has no profile name yet, so the large title falls back to «حسابک».
  return <TabStack title={t('home.greetingAnon')} largeTitle />;
}
