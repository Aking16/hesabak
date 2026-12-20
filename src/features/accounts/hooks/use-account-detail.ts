import { useLedger } from '@/lib/finance/ledger-context';
import {
  countAccountTransactions,
  getAccountBalance,
  getActiveAccounts,
  getActiveBoundJobs,
  getActiveBoundRecurringRules,
} from '@/lib/finance/selectors';
import type {
  Account,
  Calendar,
  FinanceErrorCode,
  Job,
  RecurringRule,
  Transaction,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';

export type AccountHistoryEntry = {
  transaction: Transaction;
  categoryLabel: string | null;
  categoryArchived: boolean;
};

export type AccountHistoryGroup = {
  date: string;
  items: AccountHistoryEntry[];
};

function sortTransactionsDesc(first: Transaction, second: Transaction): number {
  if (first.date !== second.date) return first.date < second.date ? 1 : -1;
  if (first.createdAt !== second.createdAt) {
    return first.createdAt < second.createdAt ? 1 : -1;
  }
  return second.id.localeCompare(first.id);
}

export function useAccountDetail(accountId: string) {
  const { data, status, error: ledgerError, reload } = useLedger();
  const { t } = useI18n();

  const account: Account | null =
    data?.accounts.find((item) => item.id === accountId) ?? null;

  const error: FinanceErrorCode | null =
    ledgerError ??
    (status === 'ready' && data === null ? 'ledger_missing' : null) ??
    (status === 'ready' && data !== null && !account
      ? 'account_not_found'
      : null);

  const balance = data && account ? getAccountBalance(data, account.id) : 0;
  const transactionCount =
    data && account ? countAccountTransactions(data, account.id) : 0;
  const boundRules: RecurringRule[] =
    data && account ? getActiveBoundRecurringRules(data, account.id) : [];
  const boundJobs: Job[] =
    data && account ? getActiveBoundJobs(data, account.id) : [];

  const activeCount = data
    ? getActiveAccounts(data).length
    : 0;
  const isLastActive = Boolean(account && !account.archived && activeCount <= 1);
  const isReferenced =
    Boolean(account) &&
    Boolean(
      data?.recurringRules.some((rule) => rule.accountId === accountId) ||
        data?.jobs.some((job) => job.accountId === accountId)
    );

  const transactions =
    data && account
      ? data.transactions
          .filter((transaction) => transaction.accountId === account.id)
          .sort(sortTransactionsDesc)
      : [];

  const historyGroups: AccountHistoryGroup[] = [];
  for (const transaction of transactions) {
    const categoryId =
      transaction.type === 'transfer' || transaction.type === 'adjustment'
        ? null
        : transaction.categoryId;
    const category = categoryId
      ? data?.categories.find((item) => item.id === categoryId)
      : null;
    const categoryLabel = category
      ? category.nameKey
        ? t(category.nameKey as TranslationKey)
        : category.name
      : null;

    const last = historyGroups[historyGroups.length - 1];
    const entry: AccountHistoryEntry = {
      transaction,
      categoryLabel,
      categoryArchived: category?.archived === true,
    };
    if (last && last.date === transaction.date) {
      last.items.push(entry);
    } else {
      historyGroups.push({ date: transaction.date, items: [entry] });
    }
  }

  const calendar: Calendar = data?.ledger.calendar ?? 'gregorian';
  const canEditOpeningBalance =
    Boolean(account) && transactionCount === 0;
  const canArchive = Boolean(account && !account.archived);
  const canUnarchive = Boolean(account && account.archived);
  const canDelete =
    Boolean(account) &&
    transactionCount === 0 &&
    !isLastActive &&
    !isReferenced;

  return {
    status,
    error,
    reload,
    account,
    balance,
    transactionCount,
    historyGroups,
    boundRules,
    boundJobs,
    calendar,
    isLastActive,
    canEditOpeningBalance,
    canArchive,
    canUnarchive,
    canDelete,
  };
}
