import { useLedger } from '@/lib/finance/ledger-context';
import {
  getCategories,
  getCategoryUsage,
} from '@/lib/finance/selectors';
import type { CategoryUsage } from '@/lib/finance/selectors';
import type { Category, CategoryKind, LedgerData } from '@/lib/finance/types';

export type CategoryOverviewRow = Category & {
  usage: CategoryUsage;
};

function withUsage(data: LedgerData, categories: Category[]): CategoryOverviewRow[] {
  return categories.map((category) => ({
    ...category,
    usage: getCategoryUsage(data, category.id),
  }));
}

export function useCategoriesOverview(kind: CategoryKind) {
  const { data, status, error: ledgerError, reload } = useLedger();

  const activeCategories = data
    ? withUsage(data, getCategories(data, kind, false))
    : [];
  const archivedCategories = data
    ? withUsage(data, getCategories(data, kind, true))
    : [];
  const error =
    ledgerError ??
    (status === 'ready' && data === null ? 'ledger_missing' : null);

  return {
    status,
    error,
    reload,
    activeCategories,
    archivedCategories,
  };
}
