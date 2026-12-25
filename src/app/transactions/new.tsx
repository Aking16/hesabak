import { useLocalSearchParams } from 'expo-router';

import { TransactionFormScreen } from '@/features/transactions/screens/transaction-form-screen';
import type { TransactionInputType } from '@/lib/finance/schemas';

const ALLOWED_KINDS: readonly TransactionInputType[] = [
  'expense',
  'income',
  'transfer',
  'adjustment',
];

function parseKind(raw: string | string[] | undefined): TransactionInputType {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return ALLOWED_KINDS.includes(value as TransactionInputType)
    ? (value as TransactionInputType)
    : 'expense';
}

/** `/transactions/new?kind=expense|income|transfer|adjustment`. */
export default function NewTransactionRoute() {
  const params = useLocalSearchParams<{
    kind?: string | string[];
    from?: string | string[];
  }>();
  const kind = parseKind(params.kind);
  const from = Array.isArray(params.from) ? params.from[0] : params.from;

  return (
    <TransactionFormScreen
      mode="create"
      kind={kind}
      allowTypeSwitch={from === 'quick-add' && kind !== 'adjustment'}
    />
  );
}
