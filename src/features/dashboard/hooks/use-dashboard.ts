import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';

import { todayDateString } from '@/lib/finance/calendar';
import { useLedger } from '@/lib/finance/ledger-context';
import {
  getDashboardSummary,
  type DashboardPeriod,
} from '@/lib/finance/selectors';

/**
 * Home dashboard state: period selection (default Month), today refreshed on
 * focus and pull-to-refresh (never a ticking timer), memoized selector
 * summary, and pull-to-refresh that keeps existing content on failure.
 *
 * The repository is reloaded on subsequent focuses (so salary materialization
 * and external ledger changes land) and on pull-to-refresh. The first focus is
 * skipped because `LedgerProvider` already loads the ledger on mount.
 */
export function useDashboard() {
  const { data, status, error, reload: reloadLedger } = useLedger();
  const [period, setPeriodState] = useState<DashboardPeriod>('month');
  const [today, setToday] = useState(() => todayDateString());
  const [refreshing, setRefreshing] = useState(false);
  const hasFocused = useRef(false);
  const reloadInFlight = useRef<Promise<void> | null>(null);

  const setPeriod = useCallback((next: DashboardPeriod) => {
    setPeriodState(next);
  }, []);

  const reload = useCallback(async () => {
    setToday(todayDateString());
    const existing = reloadInFlight.current;
    if (existing) {
      await existing;
      return;
    }
    const pending = reloadLedger();
    reloadInFlight.current = pending;
    try {
      await pending;
    } finally {
      if (reloadInFlight.current === pending) {
        reloadInFlight.current = null;
      }
    }
  }, [reloadLedger]);

  useFocusEffect(
    useCallback(() => {
      setToday(todayDateString());
      if (!hasFocused.current) {
        hasFocused.current = true;
        return;
      }
      void reload();
    }, [reload])
  );

  const refresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, reload]);

  const calendar = data?.ledger.calendar ?? 'gregorian';
  const summary = useMemo(
    () => (data ? getDashboardSummary(data, { period, today }) : null),
    [data, period, today]
  );

  return {
    data,
    status,
    error,
    reload,
    calendar,
    today,
    period,
    setPeriod,
    summary,
    refreshing,
    refresh,
  };
}
