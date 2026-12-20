import { useLocalSearchParams } from 'expo-router';

import { RoutePlaceholderScreen } from '@/features/shell/screens/route-placeholder-screen';

export default function JobDetailRoute() {
  useLocalSearchParams<{ id: string }>();

  return <RoutePlaceholderScreen titleKey="routes.jobDetail" />;
}
