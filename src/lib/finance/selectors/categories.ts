import type { Category, CategoryKind, LedgerData } from '../types';

export type CategoryUsage = {
  /** Historical transactions referencing the category (any kind). */
  transactionCount: number;
  /** Non-archived budgets scoped to the category. */
  activeBudgetCount: number;
  /** Non-archived, non-completed recurring rules using the category. */
  activeRuleCount: number;
  /** Active jobs using the category as their default income category. */
  activeJobCount: number;
};

export function getCategoryTransactionCount(
  data: LedgerData,
  categoryId: string
): number {
  let count = 0;
  for (const transaction of data.transactions) {
    if (transaction.type === 'transfer' || transaction.type === 'adjustment') {
      continue;
    }
    if (transaction.categoryId === categoryId) count += 1;
  }
  return count;
}

export function getCategoryActiveBudgetCount(
  data: LedgerData,
  categoryId: string
): number {
  let count = 0;
  for (const budget of data.budgets) {
    if (!budget.archived && budget.categoryId === categoryId) count += 1;
  }
  return count;
}

/**
 * Existing rules referencing the category: not archived and not completed.
 * Paused rules still count because they keep the archived-category marker
 * and may be resumed.
 */
export function getCategoryActiveRuleCount(
  data: LedgerData,
  categoryId: string
): number {
  let count = 0;
  for (const rule of data.recurringRules) {
    if (!rule.archived && rule.completedAt === null && rule.categoryId === categoryId) {
      count += 1;
    }
  }
  return count;
}

export function getCategoryActiveJobCount(
  data: LedgerData,
  categoryId: string
): number {
  let count = 0;
  for (const job of data.jobs) {
    if (job.active && job.categoryId === categoryId) count += 1;
  }
  return count;
}

export function getCategoryUsage(
  data: LedgerData,
  categoryId: string
): CategoryUsage {
  return {
    transactionCount: getCategoryTransactionCount(data, categoryId),
    activeBudgetCount: getCategoryActiveBudgetCount(data, categoryId),
    activeRuleCount: getCategoryActiveRuleCount(data, categoryId),
    activeJobCount: getCategoryActiveJobCount(data, categoryId),
  };
}

export function getCategories(
  data: LedgerData,
  kind: CategoryKind,
  archived: boolean
): Category[] {
  return data.categories
    .filter((category) => category.kind === kind && category.archived === archived)
    .sort(
      (first, second) =>
        first.sortOrder - second.sortOrder || first.id.localeCompare(second.id)
    );
}

export function getActiveCategories(
  data: LedgerData,
  kind?: CategoryKind
): Category[] {
  const kinds: readonly CategoryKind[] = kind ? [kind] : ['expense', 'income'];
  return kinds.flatMap((item) => getCategories(data, item, false));
}

export function getArchivedCategories(
  data: LedgerData,
  kind?: CategoryKind
): Category[] {
  const kinds: readonly CategoryKind[] = kind ? [kind] : ['expense', 'income'];
  return kinds.flatMap((item) => getCategories(data, item, true));
}
