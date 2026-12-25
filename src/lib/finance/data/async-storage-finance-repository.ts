import AsyncStorage from '@react-native-async-storage/async-storage';

import { createId, type IdPrefix } from '@/lib/id';
import { parseStoredAppearance } from '@/lib/settings/appearance-schema';
import { APPEARANCE_STORAGE_KEY } from '@/lib/settings/types';

import type { FinanceRepository } from '../api/finance-repository';
import { parseStoredLedger } from './migrations';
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
  updateOpeningBalance,
  updateProfileName as applyProfileName,
  updateSettings as applySettingsPatch,
  updateCalendar as applyCalendar,
  updateCategory,
  updateTransaction,
  type MutationContext,
  type OnboardingAppearanceDefaults,
} from './mutations';
import { fail, ok } from '../schemas/result';
import { LEDGER_STORAGE_KEY } from './storage-keys';
import type {
  AccountInput,
  AccountUpdateInput,
  BudgetInput,
  BudgetUpdateInput,
  Calendar,
  CategoryInput,
  CategoryUpdateInput,
  CreateTransactionInput,
  FinanceResult,
  ISODateTime,
  LedgerData,
  OnboardingInput,
  SettingsPatch,
  TransactionUpdateInput,
} from '../types';

/** Minimal key-value contract so tests can inject an in-memory storage. */
export type FinanceStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export type AsyncStorageFinanceRepositoryOptions = {
  /** Injectable clock for deterministic metadata in tests. */
  now?: () => ISODateTime;
  /** Injectable id generator for deterministic ids in tests. */
  newId?: (prefix: IdPrefix) => string;
  /** Legacy pre-ledger appearance key (read/folded on onboarding). */
  legacyAppearanceKey?: string;
};

/**
 * AsyncStorage-backed v1 ledger repository.
 *
 * All reads and whole-blob writes run through one promise queue, so a
 * concurrent mutation always loads the latest persisted snapshot and writes
 * land in call order. A failed read/validation/write returns a typed error and
 * leaves the stored snapshot untouched.
 */
export class AsyncStorageFinanceRepository implements FinanceRepository {
  private readonly storage: FinanceStorage;
  private readonly now: () => ISODateTime;
  private readonly newId: (prefix: IdPrefix) => string;
  private readonly legacyAppearanceKey: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    storage: FinanceStorage = AsyncStorage,
    options: AsyncStorageFinanceRepositoryOptions = {}
  ) {
    this.storage = storage;
    this.now = options.now ?? (() => new Date().toISOString());
    this.newId = options.newId ?? ((prefix) => createId(prefix));
    this.legacyAppearanceKey =
      options.legacyAppearanceKey ?? APPEARANCE_STORAGE_KEY;
  }

  private enqueue<T>(
    task: () => Promise<FinanceResult<T>>
  ): Promise<FinanceResult<T>> {
    const pending = this.queue.then(task, task);
    this.queue = pending.then(
      () => undefined,
      () => undefined
    );
    return pending;
  }

  private async readLedger(): Promise<FinanceResult<LedgerData | null>> {
    let raw: string | null;
    try {
      raw = await this.storage.getItem(LEDGER_STORAGE_KEY);
    } catch {
      return fail('read_failed');
    }
    if (raw === null) return ok(null);
    return parseStoredLedger(raw);
  }

  private async writeLedger(
    data: LedgerData
  ): Promise<FinanceResult<LedgerData>> {
    try {
      await this.storage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(data));
    } catch {
      return fail('write_failed');
    }
    return ok(data);
  }

  private async readLegacyAppearance(): Promise<OnboardingAppearanceDefaults | null> {
    let raw: string | null;
    try {
      raw = await this.storage.getItem(this.legacyAppearanceKey);
    } catch {
      return null;
    }
    if (raw === null) return null;
    const parsed = parseStoredAppearance(raw);
    if (!parsed) return null;
    return {
      theme: parsed.theme,
      fontScale: parsed.fontScale,
      currencyDisplay: parsed.currencyDisplay,
      digits: parsed.digits,
    };
  }

  private async clearLegacyAppearance(): Promise<void> {
    try {
      await this.storage.removeItem(this.legacyAppearanceKey);
    } catch {
      // The ledger is canonical now; a stale legacy key is ignored on load.
    }
  }

  private context(): MutationContext {
    return createMutationContext(this.now(), this.newId);
  }

  private mutate(
    apply: (
      data: LedgerData,
      context: MutationContext
    ) => FinanceResult<LedgerData>
  ): Promise<FinanceResult<LedgerData>> {
    return this.enqueue(async () => {
      const current = await this.readLedger();
      if (!current.ok) return current;
      if (current.data === null) return fail('ledger_missing');

      const next = apply(current.data, this.context());
      if (!next.ok) return next;
      return this.writeLedger(next.data);
    });
  }

  load(): Promise<FinanceResult<LedgerData | null>> {
    return this.enqueue(() => this.readLedger());
  }

  completeOnboarding(
    input: OnboardingInput
  ): Promise<FinanceResult<LedgerData>> {
    return this.enqueue(async () => {
      const existing = await this.readLedger();
      if (!existing.ok) return existing;
      if (existing.data !== null) return ok(existing.data);

      const appearance = await this.readLegacyAppearance();
      const created = createOnboardingLedger(
        input,
        this.context(),
        appearance
      );
      if (!created.ok) return created;

      const written = await this.writeLedger(created.data);
      if (!written.ok) return written;

      await this.clearLegacyAppearance();
      return written;
    });
  }

  updateSettings(patch: SettingsPatch): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      applySettingsPatch(data, patch, context)
    );
  }

  updateCalendar(calendar: Calendar): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      applyCalendar(data, calendar, context)
    );
  }

  updateProfileName(name: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      applyProfileName(data, name, context)
    );
  }

  saveAccount(input: AccountInput): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => saveAccount(data, input, context));
  }

  updateAccount(
    id: string,
    input: AccountUpdateInput
  ): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      updateAccount(data, id, input, context)
    );
  }

  archiveAccount(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => archiveAccount(data, id, context));
  }

  unarchiveAccount(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      unarchiveAccount(data, id, context)
    );
  }

  deleteAccount(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => deleteAccount(data, id, context));
  }

  updateOpeningBalance(
    id: string,
    amount: number
  ): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      updateOpeningBalance(data, id, amount, context)
    );
  }

  saveCategory(input: CategoryInput): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => saveCategory(data, input, context));
  }

  updateCategory(
    id: string,
    input: CategoryUpdateInput
  ): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      updateCategory(data, id, input, context)
    );
  }

  archiveCategory(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => archiveCategory(data, id, context));
  }

  unarchiveCategory(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      unarchiveCategory(data, id, context)
    );
  }

  saveTransaction(
    input: CreateTransactionInput
  ): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      saveTransaction(data, input, context)
    );
  }

  updateTransaction(
    id: string,
    input: TransactionUpdateInput
  ): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      updateTransaction(data, id, input, context)
    );
  }

  deleteTransaction(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      deleteTransaction(data, id, context)
    );
  }

  saveBudget(input: BudgetInput): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => saveBudget(data, input, context));
  }

  updateBudget(
    id: string,
    input: BudgetUpdateInput
  ): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) =>
      updateBudget(data, id, input, context)
    );
  }

  archiveBudget(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => archiveBudget(data, id, context));
  }

  unarchiveBudget(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => unarchiveBudget(data, id, context));
  }

  deleteBudget(id: string): Promise<FinanceResult<LedgerData>> {
    return this.mutate((data, context) => deleteBudget(data, id, context));
  }
}

/** App-wide default ledger repository. */
export const financeRepository: FinanceRepository =
  new AsyncStorageFinanceRepository();
