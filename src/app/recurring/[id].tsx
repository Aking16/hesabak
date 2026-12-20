import { useLocalSearchParams } from 'expo-router';

import { RoutePlaceholderScreen } from '@/features/shell/screens/route-placeholder-screen';

export default function RecurringDetailRoute() {
  useLocalSearchParams<{ id: string }>();

  return <RoutePlaceholderScreen titleKey="routes.recurringDetail" />;
}
