import { useLedger } from '@/lib/finance/ledger-context';

/**
 * Mutation commands for the accounts feature. Screens and sheets call these
 * instead of touching the repository directly.
 */
export function useAccountCommands() {
  const {
    saveAccount,
    updateAccount,
    archiveAccount,
    unarchiveAccount,
    deleteAccount,
    updateOpeningBalance,
  } = useLedger();

  return {
    saveAccount,
    updateAccount,
    archiveAccount,
    unarchiveAccount,
    deleteAccount,
    updateOpeningBalance,
  };
}
