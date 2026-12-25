import { useCallback, useMemo, useState } from 'react';

import {
  addPeriods,
  startOfPeriod,
  todayDateString,
} from '@/lib/finance/calendar';
import { useLedger } from '@/lib/finance/ledger-context';
import {
  getTransactionFilterOptions,
  getTransactionList,
} from '@/lib/finance/selectors';
import type { TransactionListKind } from '@/lib/finance/selectors';

import type { TransactionListPeriod } from '@/components/ledger/transaction-display';

import type { FilterSelection } from '../components/filter-sheet';

export type UseTransactionListOptions = {
  kind: TransactionListKind;
};

const EMPTY_FILTERS: FilterSelection = {
  accountId: null,
  categoryId: null,
};

/**
 * State + derived selectors for the shared Expenses/Incomes list screen:
 * period (default month) anchored at a date, applied account/category filters,
 * filter-sheet visibility and pull-to-refresh.
 */
export function useTransactionList({ kind }: UseTransactionListOptions) {
  const { data, status, error, reload } = useLedger();
  const [period, setPeriodState] = useState<TransactionListPeriod>('month');
  const [anchorDate, setAnchorDate] = useState(() => todayDateString());
  const [filters, setFilters] = useState<FilterSelection>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const calendar = data?.ledger.calendar ?? 'gregorian';
  const today = todayDateString();

  const list = useMemo(() => {
    if (!data) return null;
    return getTransactionList(data, {
      kind,
      period,
      date: anchorDate,
      accountId: filters.accountId,
      categoryId: filters.categoryId,
    });
  }, [
    data,
    kind,
    period,
    anchorDate,
    filters.accountId,
    filters.categoryId,
  ]);

  /**
   * Whether this kind has ever been recorded (ignoring period and filters),
   * used to pick the first-run empty state over the period/filtered one.
   */
  const hasAnyKindTransactions = useMemo(() => {
    if (!data) return false;
    return getTransactionList(data, { kind }).count > 0;
  }, [data, kind]);

  const filterOptions = useMemo(() => {
    if (!data) return null;
    return getTransactionFilterOptions(data, kind);
  }, [data, kind]);

  const canGoNext = useMemo(() => {
    const anchorStart = startOfPeriod(anchorDate, period, calendar);
    const todayStart = startOfPeriod(today, period, calendar);
    return anchorStart < todayStart;
  }, [anchorDate, period, calendar, today]);

  const setPeriod = useCallback(
    (next: TransactionListPeriod) => {
      if (next === period) return;
      setPeriodState(next);
      setAnchorDate(todayDateString());
    },
    [period]
  );

  const goPrevious = useCallback(() => {
    setAnchorDate((current) =>
      addPeriods(
        startOfPeriod(current, period, calendar),
        period,
        -1,
        calendar
      )
    );
  }, [period, calendar]);

  const goNext = useCallback(() => {
    setAnchorDate((current) => {
      const currentStart = startOfPeriod(current, period, calendar);
      const todayStart = startOfPeriod(todayDateString(), period, calendar);
      const nextStart = addPeriods(currentStart, period, 1, calendar);
      return nextStart <= todayStart ? nextStart : current;
    });
  }, [period, calendar]);

  const applyFilters = useCallback((selection: FilterSelection) => {
    setFilters(selection);
    setFilterOpen(false);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  const removeAccountFilter = useCallback(() => {
    setFilters((current) =>
      current.accountId === null ? current : { ...current, accountId: null }
    );
  }, []);

  const removeCategoryFilter = useCallback(() => {
    setFilters((current) =>
      current.categoryId === null ? current : { ...current, categoryId: null }
    );
  }, []);

  const openFilters = useCallback(() => setFilterOpen(true), []);
  const closeFilters = useCallback(() => setFilterOpen(false), []);

  const refresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, reload]);

  const activeFilterCount =
    (filters.accountId !== null ? 1 : 0) +
    (filters.categoryId !== null ? 1 : 0);

  return {
    data,
    status,
    error,
    reload,
    calendar,
    today,
    period,
    setPeriod,
    anchorDate,
    canGoNext,
    goPrevious,
    goNext,
    list,
    hasAnyKindTransactions,
    filterOptions,
    filters,
    activeFilterCount,
    hasActiveFilters: activeFilterCount > 0,
    filterOpen,
    openFilters,
    closeFilters,
    applyFilters,
    clearFilters,
    removeAccountFilter,
    removeCategoryFilter,
    refreshing,
    refresh,
  };
}
