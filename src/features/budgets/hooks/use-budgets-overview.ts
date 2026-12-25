import { useLedger } from '@/lib/finance/ledger-context';
import {
  getArchivedBudgets,
  getBudgetStatus,
  getBudgetSummaries,
  type BudgetStatus,
} from '@/lib/finance/selectors';
import { todayDateString } from '@/lib/finance/calendar';
import type { FinanceErrorCode } from '@/lib/finance/types';

/**
 * Active budget summaries (scoped to the current day) and archived budgets
 * with their period status for the Budgets tab.
 */
export function useBudgetsOverview() {
  const { data, status, error: ledgerError, reload } = useLedger();
  const today = todayDateString();

  const active: BudgetStatus[] = data ? getBudgetSummaries(data, today) : [];
  const archived: BudgetStatus[] = data
    ? getArchivedBudgets(data).map((budget) => getBudgetStatus(data, budget, today))
    : [];

  const error: FinanceErrorCode | null =
    ledgerError ?? (status === 'ready' && data === null ? 'ledger_missing' : null);

  return {
    status,
    error,
    reload,
    data,
    today,
    active,
    archived,
  };
}
