import type { IdPrefix } from '@/lib/id';

import type { FinanceRepository } from '../api/finance-repository';
import {
  archiveAccount,
  archiveBudget,
  archiveCategory,
  createMutationContext,
  createOnboardingLedger,
  deleteAccount,
  deleteBudget,
  deleteTransaction,
  saveAccount,
  saveBudget,
  saveCategory,
  saveTransaction,
  unarchiveAccount,
  unarchiveBudget,
  unarchiveCategory,
  updateAccount,
  updateBudget,
  updateCategory,
  updateOpeningBalance,
  updateProfileName as applyProfileName,
  updateSettings as applySettingsPatch,
  updateCalendar as applyCalendar,
  updateTransaction,
  type MutationContext,
} from '../data/mutations';
import type {
  AccountInput,
  AccountUpdateInput,
  BudgetInput,
  BudgetUpdateInput,
  Calendar,
  CategoryInput,
  CategoryUpdateInput,
  CreateTransactionInput,
  FinanceErrorCode,
  FinanceResult,
  ISODateTime,
  LedgerData,
  OnboardingInput,
  SettingsPatch,
  TransactionUpdateInput,
} from '../types';

export type MockFinanceRepository = FinanceRepository & {
  getStored(): LedgerData | null;
  failNextLoad(error?: FinanceErrorCode): void;
  failNextMutation(error?: FinanceErrorCode): void;
};

export type MockFinanceRepositoryOptions = {
  initial?: LedgerData | null;
  /** Injectable clock; defaults to the real current time like the real adapter. */
  now?: () => ISODateTime;
};

/**
 * In-memory finance repository for hooks and screens. It reuses the real pure
 * mutations, so validation and invariants match the AsyncStorage adapter.
 * Failure injection returns a typed error without mutating the stored ledger.
 */
export function createMockFinanceRepository(
  options: MockFinanceRepositoryOptions = {}
): MockFinanceRepository {
  let stored: LedgerData | null = options.initial ?? null;
  let nextLoadError: FinanceErrorCode | null = null;
  let nextMutationError: FinanceErrorCode | null = null;
  let idCounter = 0;

  const nextId = (prefix: IdPrefix) => `${prefix}_mock_${++idCounter}`;
  const now = options.now ?? (() => new Date().toISOString() as ISODateTime);
  const context = (): MutationContext =>
    createMutationContext(now(), nextId);

  async function mutate(
    apply: (
      data: LedgerData,
      ctx: MutationContext
    ) => FinanceResult<LedgerData>
  ): Promise<FinanceResult<LedgerData>> {
    if (nextMutationError) {
      const error = nextMutationError;
      nextMutationError = null;
      return { ok: false, error };
    }
    if (!stored) return { ok: false, error: 'ledger_missing' };

    const result = apply(stored, context());
    if (result.ok) stored = result.data;
    return result;
  }

  return {
    getStored: () => stored,
    failNextLoad(error: FinanceErrorCode = 'read_failed') {
      nextLoadError = error;
    },
    failNextMutation(error: FinanceErrorCode = 'write_failed') {
      nextMutationError = error;
    },

    async load() {
      if (nextLoadError) {
        const error = nextLoadError;
        nextLoadError = null;
        return { ok: false, error };
      }
      return { ok: true, data: stored };
    },

    async completeOnboarding(input: OnboardingInput) {
      if (nextMutationError) {
        const error = nextMutationError;
        nextMutationError = null;
        return { ok: false, error };
      }
      if (stored) return { ok: true, data: stored };
      const created = createOnboardingLedger(input, context());
      if (!created.ok) return created;
      stored = created.data;
      return created;
    },

    updateSettings(patch: SettingsPatch) {
      return mutate((data, ctx) => applySettingsPatch(data, patch, ctx));
    },
    updateCalendar(calendar: Calendar) {
      return mutate((data, ctx) => applyCalendar(data, calendar, ctx));
    },
    updateProfileName(name: string) {
      return mutate((data, ctx) => applyProfileName(data, name, ctx));
    },
    saveAccount(input: AccountInput) {
      return mutate((data, ctx) => saveAccount(data, input, ctx));
    },
    updateAccount(id: string, input: AccountUpdateInput) {
      return mutate((data, ctx) => updateAccount(data, id, input, ctx));
    },
    archiveAccount(id: string) {
      return mutate((data, ctx) => archiveAccount(data, id, ctx));
    },
    unarchiveAccount(id: string) {
      return mutate((data, ctx) => unarchiveAccount(data, id, ctx));
    },
    deleteAccount(id: string) {
      return mutate((data, ctx) => deleteAccount(data, id, ctx));
    },
    updateOpeningBalance(id: string, amount: number) {
      return mutate((data, ctx) =>
        updateOpeningBalance(data, id, amount, ctx)
      );
    },
    saveCategory(input: CategoryInput) {
      return mutate((data, ctx) => saveCategory(data, input, ctx));
    },
    updateCategory(id: string, input: CategoryUpdateInput) {
      return mutate((data, ctx) => updateCategory(data, id, input, ctx));
    },
    archiveCategory(id: string) {
      return mutate((data, ctx) => archiveCategory(data, id, ctx));
    },
    unarchiveCategory(id: string) {
      return mutate((data, ctx) => unarchiveCategory(data, id, ctx));
    },
    saveTransaction(input: CreateTransactionInput) {
      return mutate((data, ctx) => saveTransaction(data, input, ctx));
    },
    updateTransaction(id: string, input: TransactionUpdateInput) {
      return mutate((data, ctx) => updateTransaction(data, id, input, ctx));
    },
    deleteTransaction(id: string) {
      return mutate((data, ctx) => deleteTransaction(data, id, ctx));
    },
    saveBudget(input: BudgetInput) {
      return mutate((data, ctx) => saveBudget(data, input, ctx));
    },
    updateBudget(id: string, input: BudgetUpdateInput) {
      return mutate((data, ctx) => updateBudget(data, id, input, ctx));
    },
    archiveBudget(id: string) {
      return mutate((data, ctx) => archiveBudget(data, id, ctx));
    },
    unarchiveBudget(id: string) {
      return mutate((data, ctx) => unarchiveBudget(data, id, ctx));
    },
    deleteBudget(id: string) {
      return mutate((data, ctx) => deleteBudget(data, id, ctx));
    },
  };
}
