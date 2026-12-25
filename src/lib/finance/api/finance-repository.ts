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
  LedgerData,
  OnboardingInput,
  SettingsPatch,
  TransactionUpdateInput,
} from '../types';

/**
 * Persistence boundary for the local v1 ledger.
 *
 * One intent per method. Implementations serialize whole-blob writes so
 * concurrent mutations cannot overwrite each other, validate every input at
 * this boundary, and return typed errors instead of throwing.
 */
export interface FinanceRepository {
  /** Reads the ledger (applying migrations). `null` means not onboarded yet. */
  load(): Promise<FinanceResult<LedgerData | null>>;

  /** Creates the first ledger with seeded categories (idempotent when done). */
  completeOnboarding(input: OnboardingInput): Promise<FinanceResult<LedgerData>>;

  updateSettings(patch: SettingsPatch): Promise<FinanceResult<LedgerData>>;
  updateCalendar(calendar: Calendar): Promise<FinanceResult<LedgerData>>;
  updateProfileName(name: string): Promise<FinanceResult<LedgerData>>;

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

  saveBudget(input: BudgetInput): Promise<FinanceResult<LedgerData>>;
  updateBudget(
    id: string,
    input: BudgetUpdateInput
  ): Promise<FinanceResult<LedgerData>>;
  archiveBudget(id: string): Promise<FinanceResult<LedgerData>>;
  unarchiveBudget(id: string): Promise<FinanceResult<LedgerData>>;
  deleteBudget(id: string): Promise<FinanceResult<LedgerData>>;
}
