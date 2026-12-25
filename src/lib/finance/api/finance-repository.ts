import type {
  AccountInput,
  AccountUpdateInput,
  CategoryInput,
  CategoryUpdateInput,
  CreateTransactionInput,
  FinanceResult,
  LedgerData,
  OnboardingInput,
  SettleRecurringInput,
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

  /**
   * Settles the current occurrence of a recurring rule (mark paid).
   * Implemented by the AsyncStorage and mock repositories; lightweight test
   * fakes that only exercise other surfaces may omit it.
   */
  settleRecurringOccurrence?(
    ruleId: string,
    input: SettleRecurringInput
  ): Promise<FinanceResult<LedgerData>>;
}
