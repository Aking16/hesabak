import { useLocalSearchParams } from 'expo-router';

import { FormSheetPlaceholderScreen } from '@/features/shell/screens/route-placeholder-screen';

export default function EditTransactionRoute() {
  useLocalSearchParams<{ id: string }>();

  return <FormSheetPlaceholderScreen titleKey="routes.transactionsEdit" />;
}
