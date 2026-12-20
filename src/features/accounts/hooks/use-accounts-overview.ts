import { useLedger } from '@/lib/finance/ledger-context';
import {
  countAccountTransactions,
  getAccountBalance,
  getActiveAccounts,
  getArchivedAccounts,
  getTotalBalance,
} from '@/lib/finance/selectors';
import type {
  Account,
  Calendar,
  FinanceErrorCode,
} from '@/lib/finance/types';

export type AccountOverviewRow = Account & {
  balance: number;
  transactionCount: number;
};

export function useAccountsOverview() {
  const { data, status, error: ledgerError, reload } = useLedger();

  const rows: AccountOverviewRow[] = data
    ? [...getActiveAccounts(data), ...getArchivedAccounts(data)].map(
        (account) => ({
          ...account,
          balance: getAccountBalance(data, account.id),
          transactionCount: countAccountTransactions(data, account.id),
        })
      )
    : [];
  const activeAccounts = rows.filter((row) => !row.archived);
  const archivedAccounts = rows.filter((row) => row.archived);
  const error: FinanceErrorCode | null =
    ledgerError ?? (status === 'ready' && data === null ? 'ledger_missing' : null);
  const calendar: Calendar = data?.ledger.calendar ?? 'gregorian';

  return {
    status,
    error,
    reload,
    activeAccounts,
    archivedAccounts,
    totalBalance: data ? getTotalBalance(data) : 0,
    calendar,
  };
}
