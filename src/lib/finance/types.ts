/**
 * Canonical v1 ledger domain model (`docs/DATA_MODEL.md`).
 *
 * Pure types only — no imports, no runtime code. Money is an integer Toman
 * (`Number.isSafeInteger` and within the 15-digit cap enforced by validators).
 * Dates stored as `DateString` are Gregorian ISO days (`YYYY-MM-DD`) and are
 * rendered in the ledger's canonical `Calendar`; timestamps are full ISO 8601
 * UTC strings.
 */

export type Calendar = 'jalali' | 'gregorian';
export type Currency = 'toman';
export type CurrencyDisplay = 'toman' | 'rial';
export type ThemeMode = 'system' | 'light' | 'dark';
export type FontScale = 'small' | 'medium' | 'large';
export type Language = 'fa' | 'en';

/** Gregorian ISO day identifier, `YYYY-MM-DD`. */
export type DateString = string;

/** Full ISO 8601 UTC timestamp. */
export type ISODateTime = string;

// ── Ledger root ────────────────────────────────────────────────────────────

export type Ledger = {
  schemaVersion: 1;
  profileName: string;
  /** Fixed at onboarding; never derived from the UI language. */
  calendar: Calendar;
  /** Fixed at onboarding; only `toman` exists in v1. */
  currency: Currency;
  onboardingComplete: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Settings = {
  language: Language;
  theme: ThemeMode;
  fontScale: FontScale;
  currencyDisplay: CurrencyDisplay;
  appLockEnabled: boolean;
  updatedAt: ISODateTime;
};

// ── Accounts ───────────────────────────────────────────────────────────────

export type AccountType = 'cash' | 'bank' | 'card';

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  /** Integer Toman; may be negative. Editable only while zero transactions. */
  openingBalance: number;
  archived: boolean;
  sortOrder: number;
  createdAt: ISODateTime;
};

// ── Categories ─────────────────────────────────────────────────────────────

export type CategoryKind = 'expense' | 'income';

/** Semantic colour token keys available to categories (`src/global.css`). */
export type CategoryColorKey =
  | 'chart-1'
  | 'chart-2'
  | 'chart-3'
  | 'chart-4'
  | 'chart-5'
  | 'chart-6';

/** Stable icon keys mapped to platform symbols by the UI layer. */
export type CategoryIconKey =
  | 'food'
  | 'transport'
  | 'housing'
  | 'bills'
  | 'shopping'
  | 'health'
  | 'education'
  | 'entertainment'
  | 'gifts'
  | 'other'
  | 'salary'
  | 'freelance'
  | 'business'
  | 'investment'
  | 'gift'
  | 'wallet'
  | 'home'
  | 'car'
  | 'phone'
  | 'coffee'
  | 'heart'
  | 'book'
  | 'game'
  | 'star';

export type Category = {
  id: string;
  kind: CategoryKind;
  /** Seeded only: translation key (`categories.expense.food`). */
  nameKey: string | null;
  /** Custom only: literal name as typed, never translated. */
  name: string | null;
  color: string;
  icon: string;
  archived: boolean;
  sortOrder: number;
  createdAt: ISODateTime;
};

// ── Transactions ───────────────────────────────────────────────────────────

type TransactionBase = {
  id: string;
  date: DateString;
  createdAt: ISODateTime;
  note: string | null;
};

export type ExpenseTransaction = TransactionBase & {
  type: 'expense';
  amount: number;
  accountId: string;
  categoryId: string | null;
  recurringId: string | null;
  occurrenceDate: DateString | null;
};

export type IncomeTransaction = TransactionBase & {
  type: 'income';
  amount: number;
  accountId: string;
  categoryId: string | null;
  recurringId: string | null;
  occurrenceDate: DateString | null;
  jobId: string | null;
  periodKey: DateString | null;
  hourLogId: string | null;
};

export type TransferLegTransaction = TransactionBase & {
  type: 'transfer';
  amount: number;
  accountId: string;
  transferId: string;
  direction: 'out' | 'in';
};

export type DebtPaymentTransaction = TransactionBase & {
  type: 'debt_payment';
  principal: number;
  interest: number;
  accountId: string;
  recurringId: string;
  direction: 'payable' | 'receivable';
  categoryId: string | null;
  occurrenceDate: DateString;
};

export type AdjustmentTransaction = TransactionBase & {
  type: 'adjustment';
  amount: number;
  accountId: string;
};

export type Transaction =
  | ExpenseTransaction
  | IncomeTransaction
  | TransferLegTransaction
  | DebtPaymentTransaction
  | AdjustmentTransaction;

// ── Recurring rules ────────────────────────────────────────────────────────

export type RecurringKind = 'bill' | 'subscription' | 'debt';
export type RecurringDirection = 'payable' | 'receivable';
export type Cadence = 'daily' | 'weekly' | 'monthly' | 'yearly';

type RecurringRuleBase = {
  id: string;
  title: string;
  counterparty: string | null;
  direction: RecurringDirection;
  accountId: string;
  categoryId: string | null;
  cadence: Cadence;
  interval: number;
  startDate: DateString;
  currentDueDate: DateString;
  endDate: DateString | null;
  paused: boolean;
  completedAt: ISODateTime | null;
  archived: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type BillRule = RecurringRuleBase & {
  kind: 'bill' | 'subscription';
  amount: number;
  principalTotal?: never;
};

export type DebtRule = RecurringRuleBase & {
  kind: 'debt';
  principalTotal: number;
  amount?: never;
};

export type RecurringRule = BillRule | DebtRule;

// ── Jobs ───────────────────────────────────────────────────────────────────

export type JobKind = 'hourly' | 'weekly' | 'monthly' | 'project';

type JobBase = {
  id: string;
  title: string;
  employer: string | null;
  accountId: string;
  categoryId: string | null;
  startDate: DateString;
  endDate: DateString | null;
  active: boolean;
  completedAt: ISODateTime | null;
  postedPeriodKeys: DateString[];
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type HourlyJob = JobBase & { kind: 'hourly'; rate: number; payday: null };
export type WeeklyJob = JobBase & { kind: 'weekly'; rate: number; payday: number };
export type MonthlyJob = JobBase & { kind: 'monthly'; rate: number; payday: number };
export type ProjectJob = JobBase & { kind: 'project'; rate: number; payday: null };

export type Job = HourlyJob | WeeklyJob | MonthlyJob | ProjectJob;

export type HourLog = {
  id: string;
  jobId: string;
  date: DateString;
  hours: number;
  note: string | null;
  incomeTransactionId: string;
  createdAt: ISODateTime;
};

// ── Budgets ────────────────────────────────────────────────────────────────

export type BudgetPeriod = 'daily' | 'weekly' | 'monthly';

export type Budget = {
  id: string;
  scope: 'overall' | 'category';
  categoryId: string | null;
  period: BudgetPeriod;
  amount: number;
  archived: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

// ── Root document ──────────────────────────────────────────────────────────

export type LedgerData = {
  ledger: Ledger;
  settings: Settings;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  recurringRules: RecurringRule[];
  jobs: Job[];
  hourLogs: HourLog[];
  budgets: Budget[];
};

// ── Inputs ─────────────────────────────────────────────────────────────────

export type AccountInput = {
  name: string;
  type: AccountType;
  openingBalance: number;
};

export type AccountUpdateInput = {
  name: string;
  type: AccountType;
};

export type CategoryInput = {
  kind: CategoryKind;
  name: string;
  color: CategoryColorKey;
  icon: CategoryIconKey;
};

export type CategoryUpdateInput = {
  name: string;
  color: CategoryColorKey;
  icon: CategoryIconKey;
};

export type OnboardingInput = {
  language: Language;
  calendar: Calendar;
  profileName: string;
  account: AccountInput;
};

export type SettingsPatch = Partial<
  Pick<Settings, 'language' | 'theme' | 'fontScale' | 'currencyDisplay' | 'appLockEnabled'>
>;

// ── Transaction inputs ─────────────────────────────────────────────────────

export type ExpenseInput = {
  type: 'expense';
  amount: number;
  accountId: string;
  categoryId: string | null;
  date: DateString;
  note: string | null;
};

export type IncomeInput = {
  type: 'income';
  amount: number;
  accountId: string;
  categoryId: string | null;
  date: DateString;
  note: string | null;
};

export type TransferInput = {
  type: 'transfer';
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  date: DateString;
  note: string | null;
};

export type AdjustmentInput = {
  type: 'adjustment';
  amount: number;
  accountId: string;
  date: DateString;
  note: string | null;
};

export type CreateTransactionInput =
  | ExpenseInput
  | IncomeInput
  | TransferInput
  | AdjustmentInput;

export type TransactionUpdateInput = CreateTransactionInput;

// ── Recurring settlement input ─────────────────────────────────────────────

export type SettleRecurringInput = {
  /** Must equal the rule's `currentDueDate` (optimistic concurrency). */
  occurrenceDate: DateString;
  /** Settlement date; valid and `<= today`. */
  settledDate: DateString;
  /** Bill/subscription amount override (integer > 0); defaults to rule amount. */
  amount?: number;
  /** Debt principal payment (integer >= 0, <= remaining); defaults to remaining. */
  principal?: number;
  /** Debt interest payment (integer >= 0); defaults to 0. */
  interest?: number;
  /** Must equal the rule's bound `accountId`. */
  accountId: string;
  note: string | null;
};

// ── Errors ─────────────────────────────────────────────────────────────────

export type FinanceErrorCode =
  // Storage / ledger lifecycle
  | 'read_failed'
  | 'write_failed'
  | 'corrupt_data'
  | 'unsupported_version'
  | 'ledger_missing'
  // Accounts
  | 'account_not_found'
  | 'account_name_required'
  | 'account_name_too_long'
  | 'account_type_invalid'
  | 'opening_balance_required'
  | 'opening_balance_invalid'
  | 'account_has_transactions'
  | 'account_in_use'
  | 'last_active_account'
  // Categories
  | 'category_not_found'
  | 'category_name_required'
  | 'category_name_too_long'
  | 'category_kind_invalid'
  | 'category_color_invalid'
  | 'category_icon_invalid'
  | 'category_seeded_readonly'
  // Transactions
  | 'transaction_not_found'
  | 'transaction_type_invalid'
  | 'transaction_type_mismatch'
  | 'transaction_amount_required'
  | 'transaction_amount_invalid'
  | 'transaction_amount_zero'
  | 'transaction_date_invalid'
  | 'transaction_date_future'
  | 'transaction_account_not_found'
  | 'transaction_account_archived'
  | 'transaction_transfer_same_account'
  | 'transaction_category_not_found'
  | 'transaction_category_kind_mismatch'
  | 'transaction_category_archived'
  | 'transaction_note_invalid'
  | 'transaction_note_too_long'
  // Recurring settlement
  | 'recurring_not_found'
  | 'recurring_inactive'
  | 'recurring_archived'
  | 'recurring_completed'
  | 'recurring_paused'
  | 'recurring_occurrence_mismatch'
  | 'recurring_date_invalid'
  | 'recurring_date_future'
  | 'recurring_amount_invalid'
  | 'recurring_principal_invalid'
  | 'recurring_interest_invalid'
  | 'recurring_payment_zero'
  | 'recurring_account_mismatch'
  | 'recurring_account_archived'
  // Profile / settings / onboarding
  | 'profile_name_too_long'
  | 'profile_name_invalid'
  | 'settings_invalid'
  | 'onboarding_language_invalid'
  | 'onboarding_calendar_invalid'
  | 'onboarding_profile_too_long'
  | 'onboarding_profile_invalid';

export type FinanceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: FinanceErrorCode };
