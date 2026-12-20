import { useLocalSearchParams } from 'expo-router';

import { AccountDetailScreen } from '@/features/accounts/screens/account-detail-screen';

export default function AccountDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const accountId = Array.isArray(id) ? (id[0] ?? '') : (id ?? '');

  return <AccountDetailScreen accountId={accountId} />;
}
