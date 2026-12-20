import { useLocalSearchParams } from 'expo-router';

import { RoutePlaceholderScreen } from '@/features/shell/screens/route-placeholder-screen';

export default function AccountDetailRoute() {
  useLocalSearchParams<{ id: string }>();

  return <RoutePlaceholderScreen titleKey="routes.accountDetail" />;
}
