import { TabStack } from '@/components/shell/tab-stack';
import { useOptionalLedger } from '@/lib/finance/ledger-context';
import { useT } from '@/lib/i18n';

export default function HomeStackLayout() {
  const t = useT();
  const ledger = useOptionalLedger();
  const profileName = ledger?.data?.ledger.profileName?.trim();

  // Wait for the ledger without crashing, then greet by profile name, falling
  // back to the app name until one exists (DESIGN_SYSTEM.md §6.2, D44).
  const title = profileName
    ? t('home.greetingName', { name: profileName })
    : t('home.greetingAnon');

  return <TabStack title={title} largeTitle />;
}
