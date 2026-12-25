import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { financeRepository as defaultRepository } from './data/async-storage-finance-repository';
import type { FinanceRepository } from './api/finance-repository';
import type {
  AccountInput,
  AccountUpdateInput,
  CategoryInput,
  CategoryUpdateInput,
  CreateTransactionInput,
  FinanceErrorCode,
  FinanceResult,
  LedgerData,
  OnboardingInput,
  SettleRecurringInput,
  TransactionUpdateInput,
} from './types';

export type LedgerStatus = 'loading' | 'ready' | 'error';

export type LedgerContextValue = {
  data: LedgerData | null;
  status: LedgerStatus;
  error: FinanceErrorCode | null;
  /** Retries loading the stored ledger. */
  reload(): Promise<void>;
  /** Creates the first ledger. Missing ledger is the onboarding starting state. */
  completeOnboarding(input: OnboardingInput): Promise<FinanceResult<LedgerData>>;
  saveAccount(input: AccountInput): Promise<FinanceResult<LedgerData>>;
  updateAccount(
    id: string,
    input: AccountUpdateInput
  ): Promise<FinanceResult<LedgerData>>;
  archiveAccount(id: string): Promise<FinanceResult<LedgerData>>;
  unarchiveAccount(id: string): Promise<FinanceResult<LedgerData>>;
  deleteAccount(id: string): Promise<FinanceResult<LedgerData>>;
  updateOpeningBalance(
    id: string,
    amount: number
  ): Promise<FinanceResult<LedgerData>>;
  saveCategory(input: CategoryInput): Promise<FinanceResult<LedgerData>>;
  updateCategory(
    id: string,
    input: CategoryUpdateInput
  ): Promise<FinanceResult<LedgerData>>;
  archiveCategory(id: string): Promise<FinanceResult<LedgerData>>;
  unarchiveCategory(id: string): Promise<FinanceResult<LedgerData>>;
  saveTransaction(
    input: CreateTransactionInput
  ): Promise<FinanceResult<LedgerData>>;
  updateTransaction(
    id: string,
    input: TransactionUpdateInput
  ): Promise<FinanceResult<LedgerData>>;
  deleteTransaction(id: string): Promise<FinanceResult<LedgerData>>;
  settleRecurringOccurrence(
    ruleId: string,
    input: SettleRecurringInput
  ): Promise<FinanceResult<LedgerData>>;
};

const LedgerContext = createContext<LedgerContextValue | null>(null);

export type LedgerProviderProps = PropsWithChildren<{
  /** Preloaded ledger for boot/tests. Omit to load through the repository. */
  initialData?: LedgerData | null;
  initialLoadError?: FinanceErrorCode | null;
  repository?: FinanceRepository;
}>;

export function LedgerProvider({
  children,
  initialData,
  initialLoadError = null,
  repository = defaultRepository,
}: LedgerProviderProps) {
  const hasInitial = initialData !== undefined;
  const [data, setData] = useState<LedgerData | null>(
    hasInitial ? (initialData ?? null) : null
  );
  const [status, setStatus] = useState<LedgerStatus>(() => {
    if (hasInitial) return 'ready';
    return initialLoadError ? 'error' : 'loading';
  });
  const [error, setError] = useState<FinanceErrorCode | null>(
    initialLoadError
  );
  const dataRef = useRef(data);
  const mountedRef = useRef(true);
  const completingRef = useRef<Promise<FinanceResult<LedgerData>> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const commit = useCallback((next: LedgerData) => {
    dataRef.current = next;
    setData(next);
    setStatus('ready');
    setError(null);
  }, []);

  const reload = useCallback(async () => {
    setStatus('loading');
    const result = await repository.load();
    if (!mountedRef.current) return;
    if (!result.ok) {
      setError(result.error);
      setStatus('error');
      return;
    }
    dataRef.current = result.data;
    setData(result.data);
    setError(null);
    setStatus('ready');
  }, [repository]);

  useEffect(() => {
    if (hasInitial) return;
    let cancelled = false;
    void (async () => {
      const result = await repository.load();
      if (cancelled || !mountedRef.current) return;
      if (!result.ok) {
        setError(result.error);
        setStatus('error');
        return;
      }
      dataRef.current = result.data;
      setData(result.data);
      setError(null);
      setStatus('ready');
    })();
    return () => {
      cancelled = true;
    };
  }, [hasInitial, repository]);

  const mutate = useCallback(
    async (
      run: (current: LedgerData) => Promise<FinanceResult<LedgerData>>
    ): Promise<FinanceResult<LedgerData>> => {
      const current = dataRef.current;
      if (!current) return { ok: false, error: 'ledger_missing' };
      const result = await run(current);
      if (result.ok && mountedRef.current) {
        commit(result.data);
      }
      return result;
    },
    [commit]
  );

  const completeOnboarding = useCallback(
    (input: OnboardingInput): Promise<FinanceResult<LedgerData>> => {
      const pending = completingRef.current;
      if (pending) return pending;

      const completion = (async (): Promise<FinanceResult<LedgerData>> => {
        try {
          const result = await repository.completeOnboarding(input);
          if (result.ok && mountedRef.current) {
            commit(result.data);
          }
          return result;
        } finally {
          completingRef.current = null;
        }
      })();

      completingRef.current = completion;
      return completion;
    },
    [commit, repository]
  );

  const saveAccount = useCallback(
    (input: AccountInput) => mutate(() => repository.saveAccount(input)),
    [mutate, repository]
  );
  const updateAccount = useCallback(
    (id: string, input: AccountUpdateInput) =>
      mutate(() => repository.updateAccount(id, input)),
    [mutate, repository]
  );
  const archiveAccount = useCallback(
    (id: string) => mutate(() => repository.archiveAccount(id)),
    [mutate, repository]
  );
  const unarchiveAccount = useCallback(
    (id: string) => mutate(() => repository.unarchiveAccount(id)),
    [mutate, repository]
  );
  const deleteAccount = useCallback(
    (id: string) => mutate(() => repository.deleteAccount(id)),
    [mutate, repository]
  );
  const updateOpeningBalance = useCallback(
    (id: string, amount: number) =>
      mutate(() => repository.updateOpeningBalance(id, amount)),
    [mutate, repository]
  );
  const saveCategory = useCallback(
    (input: CategoryInput) => mutate(() => repository.saveCategory(input)),
    [mutate, repository]
  );
  const updateCategory = useCallback(
    (id: string, input: CategoryUpdateInput) =>
      mutate(() => repository.updateCategory(id, input)),
    [mutate, repository]
  );
  const archiveCategory = useCallback(
    (id: string) => mutate(() => repository.archiveCategory(id)),
    [mutate, repository]
  );
  const unarchiveCategory = useCallback(
    (id: string) => mutate(() => repository.unarchiveCategory(id)),
    [mutate, repository]
  );
  const saveTransaction = useCallback(
    (input: CreateTransactionInput) =>
      mutate(() => repository.saveTransaction(input)),
    [mutate, repository]
  );
  const updateTransaction = useCallback(
    (id: string, input: TransactionUpdateInput) =>
      mutate(() => repository.updateTransaction(id, input)),
    [mutate, repository]
  );
  const deleteTransaction = useCallback(
    (id: string) => mutate(() => repository.deleteTransaction(id)),
    [mutate, repository]
  );
  const settleRecurringOccurrence = useCallback(
    (
      ruleId: string,
      input: SettleRecurringInput
    ): Promise<FinanceResult<LedgerData>> => {
      const settle = repository.settleRecurringOccurrence;
      if (!settle) {
        return Promise.resolve({ ok: false, error: 'write_failed' });
      }
      return mutate(() => settle.call(repository, ruleId, input));
    },
    [mutate, repository]
  );

  const value = useMemo<LedgerContextValue>(
    () => ({
      data,
      status,
      error,
      reload,
      completeOnboarding,
      saveAccount,
      updateAccount,
      archiveAccount,
      unarchiveAccount,
      deleteAccount,
      updateOpeningBalance,
      saveCategory,
      updateCategory,
      archiveCategory,
      unarchiveCategory,
      saveTransaction,
      updateTransaction,
      deleteTransaction,
      settleRecurringOccurrence,
    }),
    [
      data,
      status,
      error,
      reload,
      completeOnboarding,
      saveAccount,
      updateAccount,
      archiveAccount,
      unarchiveAccount,
      deleteAccount,
      updateOpeningBalance,
      saveCategory,
      updateCategory,
      archiveCategory,
      unarchiveCategory,
      saveTransaction,
      updateTransaction,
      deleteTransaction,
      settleRecurringOccurrence,
    ]
  );

  return (
    <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>
  );
}

export function useLedger(): LedgerContextValue {
  const value = useContext(LedgerContext);
  if (!value) {
    throw new Error('useLedger must be used inside a <LedgerProvider />');
  }
  return value;
}

export function useOptionalLedger(): LedgerContextValue | null {
  return useContext(LedgerContext);
}
