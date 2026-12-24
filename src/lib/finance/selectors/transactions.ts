/**
 * Transaction list selectors (spec 04).
 *
 * Reads are pure over `LedgerData`: transfer legs and adjustments never show
 * up in income/expense lists, debt payments show under the side matching their
 * direction using `principal + interest` as the row amount, and period
 * boundaries follow the ledger's canonical calendar.
 */

import { endOfPeriod, startOfPeriod, type Period } from '../calendar';
import type {
  Account,
  Category,
  DateString,
  LedgerData,
  Transaction,
} from '../types';

export type TransactionListKind = 'expense' | 'income';

export type TransactionListOptions = {
  kind: TransactionListKind;
  /** Period bucket; omit to list every date. */
  period?: Period;
  /** Anchor date inside the desired period. */
  date?: DateString;
  /** Alias for `date`. */
  anchorDate?: DateString;
  accountId?: string | null;
  categoryId?: string | null;
};

export type TransactionListItem = {
  transaction: Transaction;
  /** Positive display magnitude: row amount or debt payment principal+interest. */
  amount: number;
};

export type TransactionListSection = {
  date: DateString;
  total: number;
  items: TransactionListItem[];
};

export type TransactionList = {
  sections: TransactionListSection[];
  total: number;
  count: number;
};

export type TransactionFilterOptions = {
  accounts: Account[];
  categories: Category[];
};

function belongsToList(
  transaction: Transaction,
  kind: TransactionListKind
): boolean {
  switch (transaction.type) {
    case 'expense':
      return kind === 'expense';
    case 'income':
      return kind === 'income';
    case 'debt_payment':
      return kind === 'expense'
        ? transaction.direction === 'payable'
        : transaction.direction === 'receivable';
    case 'transfer':
    case 'adjustment':
      return false;
  }
}

function transactionCategoryId(transaction: Transaction): string | null {
  if (transaction.type === 'transfer' || transaction.type === 'adjustment') {
    return null;
  }
  return transaction.categoryId;
}

function transactionAmount(transaction: Transaction): number {
  if (transaction.type === 'debt_payment') {
    return transaction.principal + transaction.interest;
  }
  if (transaction.type === 'expense' || transaction.type === 'income') {
    return transaction.amount;
  }
  return 0;
}

function compareDescending(first: string, second: string): number {
  if (first === second) return 0;
  return first < second ? 1 : -1;
}

function sortByOrderThenId(
  first: { sortOrder: number; id: string },
  second: { sortOrder: number; id: string }
): number {
  return (
    first.sortOrder - second.sortOrder || first.id.localeCompare(second.id)
  );
}

export function getTransactionList(
  data: LedgerData,
  options: TransactionListOptions
): TransactionList {
  const anchor = options.date ?? options.anchorDate;
  let range: { start: DateString; end: DateString } | null = null;
  if (options.period && anchor) {
    const calendar = data.ledger.calendar;
    range = {
      start: startOfPeriod(anchor, options.period, calendar),
      end: endOfPeriod(anchor, options.period, calendar),
    };
  }
  const accountId = options.accountId ?? null;
  const categoryId = options.categoryId ?? null;

  const items: TransactionListItem[] = [];
  let total = 0;

  for (const transaction of data.transactions) {
    if (!belongsToList(transaction, options.kind)) continue;
    if (accountId !== null && transaction.accountId !== accountId) continue;
    if (
      categoryId !== null &&
      transactionCategoryId(transaction) !== categoryId
    ) {
      continue;
    }
    if (
      range !== null &&
      (transaction.date < range.start || transaction.date > range.end)
    ) {
      continue;
    }
    const amount = transactionAmount(transaction);
    items.push({ transaction, amount });
    total += amount;
  }

  items.sort((first, second) => {
    const byDate = compareDescending(
      first.transaction.date,
      second.transaction.date
    );
    if (byDate !== 0) return byDate;
    const byCreatedAt = compareDescending(
      first.transaction.createdAt,
      second.transaction.createdAt
    );
    if (byCreatedAt !== 0) return byCreatedAt;
    return compareDescending(first.transaction.id, second.transaction.id);
  });

  const sections: TransactionListSection[] = [];
  for (const item of items) {
    const date = item.transaction.date;
    let section = sections[sections.length - 1];
    if (!section || section.date !== date) {
      section = { date, total: 0, items: [] };
      sections.push(section);
    }
    section.items.push(item);
    section.total += item.amount;
  }

  return { sections, total, count: items.length };
}

/**
 * Filter dropdown data: active accounts/categories plus archived ones still
 * referenced by transactions in the list (so historical rows stay filterable).
 */
export function getTransactionFilterOptions(
  data: LedgerData,
  kind?: TransactionListKind
): TransactionFilterOptions {
  const usedAccountIds = new Set<string>();
  const usedCategoryIds = new Set<string>();

  for (const transaction of data.transactions) {
    if (kind && !belongsToList(transaction, kind)) continue;
    if (transaction.type === 'transfer' || transaction.type === 'adjustment') {
      continue;
    }
    usedAccountIds.add(transaction.accountId);
    if (transaction.categoryId !== null) {
      usedCategoryIds.add(transaction.categoryId);
    }
  }

  const accounts = data.accounts
    .filter((account) => !account.archived || usedAccountIds.has(account.id))
    .sort(sortByOrderThenId);
  const categories = data.categories
    .filter((category) => {
      if (kind && category.kind !== kind) return false;
      return !category.archived || usedCategoryIds.has(category.id);
    })
    .sort(sortByOrderThenId);

  return { accounts, categories };
}
