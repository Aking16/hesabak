import { useLedger } from '@/lib/finance/ledger-context';

/**
 * Mutation commands for the transactions feature. Screens and sheets call
 * these instead of touching the repository directly.
 */
export function useTransactionCommands() {
  const { saveTransaction, updateTransaction, deleteTransaction } = useLedger();

  return {
    saveTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
