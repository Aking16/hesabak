import { endOfPeriod, startOfPeriod, type Period } from '../calendar';
import { dateStringToJdn, jdnToDateString } from '../calendar/jdn';
import type {
  DateString,
  LedgerData,
  Transaction,
} from '../types';

export type ActivityFilterKind = 'all' | 'expense' | 'income' | 'transfer';
export type ActivityEntryType =
  | 'expense'
  | 'income'
  | 'transfer'
  | 'adjustment'
  | 'debt_payment';

export type ActivityEntry = {
  id: string;
  transaction: Transaction;
  type: ActivityEntryType;
  /** Positive display magnitude. */
  amount: number;
  /** Signed effect on net worth / totals. */
  signedAmount: number;
  date: DateString;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
};

export type ActivitySection = {
  date: DateString;
  total: number;
  items: ActivityEntry[];
};

export type ActivityList = {
  sections: ActivitySection[];
  total: number;
  count: number;
  spent: number;
  received: number;
};

export type ActivityListOptions = {
  kind?: ActivityFilterKind;
  period?: Period;
  date?: DateString;
  search?: string;
};

function matchesKind(entry: ActivityEntry, kind: ActivityFilterKind): boolean {
  if (kind === 'all') return true;
  if (kind === 'transfer') return entry.type === 'transfer';
  if (kind === 'expense') {
    return (
      entry.type === 'expense' ||
      (entry.type === 'debt_payment' &&
        entry.transaction.type === 'debt_payment' &&
        entry.transaction.direction === 'payable')
    );
  }
  return (
    entry.type === 'income' ||
    (entry.type === 'debt_payment' &&
      entry.transaction.type === 'debt_payment' &&
      entry.transaction.direction === 'receivable')
  );
}

function matchesSearch(data: LedgerData, entry: ActivityEntry, search: string): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  if (entry.note && entry.note.toLowerCase().includes(needle)) return true;
  if (entry.categoryId) {
    const category = data.categories.find((item) => item.id === entry.categoryId);
    if (category) {
      if (category.name && category.name.toLowerCase().includes(needle)) return true;
      if (category.nameKey && category.nameKey.toLowerCase().includes(needle)) return true;
    }
  }
  return false;
}

function buildEntries(data: LedgerData): ActivityEntry[] {
  const transferInByTransferId = new Map<string, string>();
  for (const transaction of data.transactions) {
    if (transaction.type === 'transfer' && transaction.direction === 'in') {
      transferInByTransferId.set(transaction.transferId, transaction.accountId);
    }
  }

  const entries: ActivityEntry[] = [];
  for (const transaction of data.transactions) {
    switch (transaction.type) {
      case 'expense':
        entries.push({
          id: transaction.id,
          transaction,
          type: 'expense',
          amount: transaction.amount,
          signedAmount: -transaction.amount,
          date: transaction.date,
          accountId: transaction.accountId,
          toAccountId: null,
          categoryId: transaction.categoryId,
          note: transaction.note,
        });
        break;
      case 'income':
        entries.push({
          id: transaction.id,
          transaction,
          type: 'income',
          amount: transaction.amount,
          signedAmount: transaction.amount,
          date: transaction.date,
          accountId: transaction.accountId,
          toAccountId: null,
          categoryId: transaction.categoryId,
          note: transaction.note,
        });
        break;
      case 'transfer': {
        if (transaction.direction === 'in') break;
        entries.push({
          id: transaction.id,
          transaction,
          type: 'transfer',
          amount: transaction.amount,
          signedAmount: 0,
          date: transaction.date,
          accountId: transaction.accountId,
          toAccountId: transferInByTransferId.get(transaction.transferId) ?? null,
          categoryId: null,
          note: transaction.note,
        });
        break;
      }
      case 'adjustment':
        entries.push({
          id: transaction.id,
          transaction,
          type: 'adjustment',
          amount: transaction.amount,
          signedAmount: transaction.amount,
          date: transaction.date,
          accountId: transaction.accountId,
          toAccountId: null,
          categoryId: null,
          note: transaction.note,
        });
        break;
      case 'debt_payment': {
        const amount = transaction.principal + transaction.interest;
        entries.push({
          id: transaction.id,
          transaction,
          type: 'debt_payment',
          amount,
          signedAmount:
            transaction.direction === 'receivable' ? amount : -amount,
          date: transaction.date,
          accountId: transaction.accountId,
          toAccountId: null,
          categoryId: transaction.categoryId,
          note: transaction.note,
        });
        break;
      }
    }
  }
  return entries;
}

function compareDescending(first: string, second: string): number {
  if (first === second) return 0;
  return first < second ? 1 : -1;
}

/**
 * Unified ledger activity: expenses, income, transfers (one row per pair),
 * adjustments and debt payments, grouped by day, newest first.
 */
export function getActivityList(
  data: LedgerData,
  options: ActivityListOptions = {}
): ActivityList {
  const kind = options.kind ?? 'all';
  const search = options.search ?? '';
  let range: { start: DateString; end: DateString } | null = null;
  if (options.period && options.date) {
    const calendar = data.ledger.calendar;
    range = {
      start: startOfPeriod(options.date, options.period, calendar),
      end: endOfPeriod(options.date, options.period, calendar),
    };
  }

  const entries = buildEntries(data).filter((entry) => {
    if (!matchesKind(entry, kind)) return false;
    if (range && (entry.date < range.start || entry.date > range.end)) return false;
    if (!matchesSearch(data, entry, search)) return false;
    return true;
  });

  entries.sort((first, second) => {
    const byDate = compareDescending(first.date, second.date);
    if (byDate !== 0) return byDate;
    const byCreated = compareDescending(
      first.transaction.createdAt,
      second.transaction.createdAt
    );
    if (byCreated !== 0) return byCreated;
    return compareDescending(first.id, second.id);
  });

  let spent = 0;
  let received = 0;
  let total = 0;
  const sections: ActivitySection[] = [];

  for (const entry of entries) {
    if (entry.signedAmount < 0) spent += -entry.signedAmount;
    if (entry.signedAmount > 0) received += entry.signedAmount;
    total += Math.abs(entry.signedAmount);

    let section = sections[sections.length - 1];
    if (!section || section.date !== entry.date) {
      section = { date: entry.date, total: 0, items: [] };
      sections.push(section);
    }
    section.items.push(entry);
    section.total += Math.abs(entry.signedAmount);
  }

  return { sections, total, count: entries.length, spent, received };
}

export type PeriodCashflow = {
  start: DateString;
  end: DateString;
  income: number;
  expenses: number;
  net: number;
};

/** Income / expense totals for an arbitrary date range. */
export function getCashflowForRange(
  data: LedgerData,
  start: DateString,
  end: DateString
): PeriodCashflow {
  let income = 0;
  let expenses = 0;
  for (const transaction of data.transactions) {
    if (transaction.date < start || transaction.date > end) continue;
    if (transaction.type === 'income') income += transaction.amount;
    if (transaction.type === 'expense') expenses += transaction.amount;
  }
  return { start, end, income, expenses, net: income - expenses };
}

/** Daily expense/income series over the last `days` ending at `anchorDate`. */
export type DailyCashflowPoint = {
  date: DateString;
  income: number;
  expenses: number;
};

export function getDailyCashflow(
  data: LedgerData,
  anchorDate: DateString,
  days: number
): DailyCashflowPoint[] {
  const anchorJdn = dateStringToJdn(anchorDate);
  const points: DailyCashflowPoint[] = [];
  const byDate = new Map<string, DailyCashflowPoint>();
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = jdnToDateString(anchorJdn - offset);
    const point: DailyCashflowPoint = { date, income: 0, expenses: 0 };
    points.push(point);
    byDate.set(date, point);
  }
  for (const transaction of data.transactions) {
    const point = byDate.get(transaction.date);
    if (!point) continue;
    if (transaction.type === 'income') point.income += transaction.amount;
    if (transaction.type === 'expense') point.expenses += transaction.amount;
  }
  return points;
}
