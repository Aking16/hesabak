import type {
  Account,
  Job,
  LedgerData,
  RecurringRule,
  Transaction,
} from '../types';

/** Non-archived, not paused, not completed: still due/active (D32). */
export function isActiveRecurringRule(rule: RecurringRule): boolean {
  return !rule.archived && !rule.paused && rule.completedAt === null;
}

export function isActiveBoundRecurringRule(
  rule: RecurringRule,
  accountId: string
): boolean {
  return rule.accountId === accountId && isActiveRecurringRule(rule);
}

/** `active = true` jobs bound to the account (D32). */
export function isActiveBoundJob(job: Job, accountId: string): boolean {
  return job.accountId === accountId && job.active;
}

export function getActiveBoundRecurringRules(
  data: LedgerData,
  accountId: string
): RecurringRule[] {
  return data.recurringRules.filter((rule) =>
    isActiveBoundRecurringRule(rule, accountId)
  );
}

export function getActiveBoundJobs(data: LedgerData, accountId: string): Job[] {
  return data.jobs.filter((job) => isActiveBoundJob(job, accountId));
}

function transactionDelta(transaction: Transaction): number {
  switch (transaction.type) {
    case 'expense':
      return -transaction.amount;
    case 'income':
      return transaction.amount;
    case 'transfer':
      return transaction.direction === 'in'
        ? transaction.amount
        : -transaction.amount;
    case 'debt_payment': {
      const total = transaction.principal + transaction.interest;
      return transaction.direction === 'receivable' ? total : -total;
    }
    case 'adjustment':
      return transaction.amount;
  }
}

/**
 * Account balance = opening balance + inflows − outflows across every
 * transaction type (`DATA_MODEL.md` Aggregates). Unknown accounts yield 0.
 */
export function getAccountBalance(data: LedgerData, accountId: string): number {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return 0;

  let balance = account.openingBalance;
  for (const transaction of data.transactions) {
    if (transaction.accountId === accountId) {
      balance += transactionDelta(transaction);
    }
  }
  return balance;
}

/** Sum of active (`archived = false`) account balances only. */
export function getTotalBalance(data: LedgerData): number {
  let total = 0;
  for (const account of data.accounts) {
    if (!account.archived) {
      total += getAccountBalance(data, account.id);
    }
  }
  return total;
}

/** Every transaction pointing at the account, including transfer/adjustment. */
export function countAccountTransactions(
  data: LedgerData,
  accountId: string
): number {
  let count = 0;
  for (const transaction of data.transactions) {
    if (transaction.accountId === accountId) count += 1;
  }
  return count;
}

export function getAccounts(
  data: LedgerData,
  archived: boolean
): Account[] {
  return data.accounts
    .filter((account) => account.archived === archived)
    .sort(
      (first, second) =>
        first.sortOrder - second.sortOrder || first.id.localeCompare(second.id)
    );
}

export function getActiveAccounts(data: LedgerData): Account[] {
  return getAccounts(data, false);
}

export function getArchivedAccounts(data: LedgerData): Account[] {
  return getAccounts(data, true);
}
