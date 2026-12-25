import { useLocalSearchParams } from 'expo-router';

import { TransactionFormScreen } from '@/features/transactions/screens/transaction-form-screen';

/** `/transactions/[id]` edits a stored transaction (transfer legs edit both). */
export default function EditTransactionRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const transactionId = Array.isArray(id) ? (id[0] ?? '') : (id ?? '');

  return (
    <TransactionFormScreen mode="edit" transactionId={transactionId} />
  );
}
