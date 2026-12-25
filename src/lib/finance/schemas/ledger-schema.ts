/**
 * Stored-ledger boundary validation (`DATA_MODEL.md`).
 *
 * Every record read back from storage passes through these pure validators
 * before it is treated as a domain type. Invalid stored data maps to
 * `corrupt_data` (never to a field-level input error) so the app can fail
 * closed instead of silently resetting the user's ledger.
 */

import type {
  Account,
  AdjustmentTransaction,
  BillRule,
  Budget,
  Category,
  DebtPaymentTransaction,
  DebtRule,
  ExpenseTransaction,
  FinanceResult,
  HourLog,
  IncomeTransaction,
  Job,
  Ledger,
  LedgerData,
  RecurringRule,
  Settings,
  Transaction,
  TransferLegTransaction,
} from '../types';
import { isValidDateString } from '../calendar/jdn';
import {
  ACCOUNT_NAME_MAX_LENGTH,
  CATEGORY_NAME_MAX_LENGTH,
  MAX_MONEY_AMOUNT,
  NOTE_MAX_LENGTH,
  PROFILE_NAME_MAX_LENGTH,
  cleanText,
  isAccountType,
  isCategoryColor,
  isCategoryIcon,
  isCategoryKind,
  isCurrencyDisplay,
  isDigitStyle,
  isFontScale,
  isIsoDateTime,
  isLanguage,
  isPositiveMoneyAmount,
  isRecord,
  isSafeInteger,
  isThemeMode,
  isValidId,
  isValidMoneyAmount,
} from './primitives';
import { fail, ok } from './result';

const LEDGER_SCHEMA_VERSION = 1;
const CADENCES = ['daily', 'weekly', 'monthly', 'yearly'] as const;
const RULE_KINDS = ['bill', 'subscription', 'debt'] as const;
const DIRECTIONS = ['payable', 'receivable'] as const;
const JOB_KINDS = ['hourly', 'weekly', 'monthly', 'project'] as const;
const BUDGET_PERIODS = ['daily', 'weekly', 'monthly'] as const;
const BUDGET_SCOPES = ['overall', 'category'] as const;

function corrupt<T = never>(): FinanceResult<T> {
  return fail('corrupt_data');
}

function isNonEmptyTrimmed(
  value: unknown,
  maxLength: number
): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLength &&
    cleanText(value) === value
  );
}

function isOptionalTrimmed(
  value: unknown,
  maxLength: number
): value is string | null {
  return value === null || isNonEmptyTrimmed(value, maxLength);
}

function isNullableId(value: unknown): value is string | null {
  return value === null || isValidId(value);
}

function isNullableDateString(value: unknown): value is string | null {
  return value === null || isValidDateString(value);
}

function isNonNegativeMoney(value: unknown): value is number {
  return isValidMoneyAmount(value) && value >= 0;
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return isSafeInteger(value) && value >= min && value <= max;
}

function isOneOfString<T extends string>(
  value: unknown,
  allowed: readonly T[]
): value is T {
  return (
    typeof value === 'string' && (allowed as readonly string[]).includes(value)
  );
}

export function validateAccountRecord(raw: unknown): FinanceResult<Account> {
  if (!isRecord(raw)) return corrupt();
  if (!isValidId(raw.id)) return corrupt();
  if (!isNonEmptyTrimmed(raw.name, ACCOUNT_NAME_MAX_LENGTH)) return corrupt();
  if (!isAccountType(raw.type)) return corrupt();
  if (!isValidMoneyAmount(raw.openingBalance)) return corrupt();
  if (typeof raw.archived !== 'boolean') return corrupt();
  if (!isSafeInteger(raw.sortOrder) || raw.sortOrder < 0) return corrupt();
  if (!isIsoDateTime(raw.createdAt)) return corrupt();

  return ok({
    id: raw.id,
    name: raw.name,
    type: raw.type,
    openingBalance: raw.openingBalance,
    archived: raw.archived,
    sortOrder: raw.sortOrder,
    createdAt: raw.createdAt,
  });
}

export function validateCategoryRecord(raw: unknown): FinanceResult<Category> {
  if (!isRecord(raw)) return corrupt();
  if (!isValidId(raw.id)) return corrupt();
  if (!isCategoryKind(raw.kind)) return corrupt();

  const hasNameKey = raw.nameKey !== null;
  const hasName = raw.name !== null;
  if (hasNameKey === hasName) return corrupt();

  if (hasNameKey) {
    if (
      typeof raw.nameKey !== 'string' ||
      raw.nameKey.length === 0 ||
      raw.nameKey.length > 100 ||
      !raw.nameKey.startsWith(`categories.${raw.kind}.`)
    ) {
      return corrupt();
    }
    if (!raw.id.startsWith(`${raw.kind}:`)) return corrupt();
  } else {
    if (
      raw.id.startsWith('expense:') ||
      raw.id.startsWith('income:')
    ) {
      return corrupt();
    }
    if (!isNonEmptyTrimmed(raw.name, CATEGORY_NAME_MAX_LENGTH)) {
      return corrupt();
    }
  }

  if (!isCategoryColor(raw.color)) return corrupt();
  if (!isCategoryIcon(raw.icon)) return corrupt();
  if (typeof raw.archived !== 'boolean') return corrupt();
  if (!isSafeInteger(raw.sortOrder) || raw.sortOrder < 0) return corrupt();
  if (!isIsoDateTime(raw.createdAt)) return corrupt();

  return ok({
    id: raw.id,
    kind: raw.kind,
    nameKey: hasNameKey ? (raw.nameKey as string) : null,
    name: hasName ? (raw.name as string) : null,
    color: raw.color,
    icon: raw.icon,
    archived: raw.archived,
    sortOrder: raw.sortOrder,
    createdAt: raw.createdAt,
  });
}

export function validateSettingsRecord(raw: unknown): FinanceResult<Settings> {
  if (!isRecord(raw)) return corrupt();
  if (!isLanguage(raw.language)) return corrupt();
  if (!isThemeMode(raw.theme)) return corrupt();
  if (!isFontScale(raw.fontScale)) return corrupt();
  if (!isCurrencyDisplay(raw.currencyDisplay)) return corrupt();
  if (raw.digits !== undefined && !isDigitStyle(raw.digits)) return corrupt();
  const digits =
    raw.digits !== undefined
      ? raw.digits
      : raw.language === 'fa'
        ? 'persian'
        : 'latin';
  if (typeof raw.appLockEnabled !== 'boolean') return corrupt();
  if (!isIsoDateTime(raw.updatedAt)) return corrupt();

  return ok({
    language: raw.language,
    theme: raw.theme,
    fontScale: raw.fontScale,
    currencyDisplay: raw.currencyDisplay,
    digits,
    appLockEnabled: raw.appLockEnabled,
    updatedAt: raw.updatedAt,
  });
}

export function validateLedgerRecord(raw: unknown): FinanceResult<Ledger> {
  if (!isRecord(raw)) return corrupt();
  if (raw.schemaVersion !== LEDGER_SCHEMA_VERSION) {
    if (isSafeInteger(raw.schemaVersion) && raw.schemaVersion > LEDGER_SCHEMA_VERSION) {
      return fail('unsupported_version');
    }
    return corrupt();
  }
  if (typeof raw.profileName !== 'string') return corrupt();
  if (
    raw.profileName.length > PROFILE_NAME_MAX_LENGTH ||
    cleanText(raw.profileName) !== raw.profileName
  ) {
    return corrupt();
  }
  if (raw.calendar !== 'jalali' && raw.calendar !== 'gregorian') return corrupt();
  if (raw.currency !== 'toman') return corrupt();
  if (typeof raw.onboardingComplete !== 'boolean') return corrupt();
  if (!isIsoDateTime(raw.createdAt)) return corrupt();
  if (!isIsoDateTime(raw.updatedAt)) return corrupt();

  return ok({
    schemaVersion: 1,
    profileName: raw.profileName,
    calendar: raw.calendar,
    currency: 'toman',
    onboardingComplete: raw.onboardingComplete,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  });
}

type TransactionBaseFields = {
  id: string;
  date: string;
  createdAt: string;
  note: string | null;
};

function parseTransactionBase(
  raw: Record<string, unknown>
): TransactionBaseFields | null {
  if (!isValidId(raw.id)) return null;
  if (!isValidDateString(raw.date)) return null;
  if (!isIsoDateTime(raw.createdAt)) return null;
  if (raw.note !== null) {
    if (!isNonEmptyTrimmed(raw.note, NOTE_MAX_LENGTH)) return null;
  }
  return {
    id: raw.id,
    date: raw.date,
    createdAt: raw.createdAt,
    note: raw.note as string | null,
  };
}

export function validateTransactionRecord(
  raw: unknown
): FinanceResult<Transaction> {
  if (!isRecord(raw)) return corrupt();
  const base = parseTransactionBase(raw);
  if (!base) return corrupt();

  switch (raw.type) {
    case 'expense': {
      if (!isPositiveMoneyAmount(raw.amount)) return corrupt();
      if (!isValidId(raw.accountId)) return corrupt();
      if (!isNullableId(raw.categoryId)) return corrupt();
      if (!isNullableId(raw.recurringId)) return corrupt();
      if (!isNullableDateString(raw.occurrenceDate)) return corrupt();
      const transaction: ExpenseTransaction = {
        ...base,
        type: 'expense',
        amount: raw.amount,
        accountId: raw.accountId,
        categoryId: raw.categoryId,
        recurringId: raw.recurringId,
        occurrenceDate: raw.occurrenceDate,
      };
      return ok(transaction);
    }
    case 'income': {
      if (!isPositiveMoneyAmount(raw.amount)) return corrupt();
      if (!isValidId(raw.accountId)) return corrupt();
      if (!isNullableId(raw.categoryId)) return corrupt();
      if (!isNullableId(raw.recurringId)) return corrupt();
      if (!isNullableDateString(raw.occurrenceDate)) return corrupt();
      if (!isNullableId(raw.jobId)) return corrupt();
      if (!isNullableDateString(raw.periodKey)) return corrupt();
      if (!isNullableId(raw.hourLogId)) return corrupt();
      const transaction: IncomeTransaction = {
        ...base,
        type: 'income',
        amount: raw.amount,
        accountId: raw.accountId,
        categoryId: raw.categoryId,
        recurringId: raw.recurringId,
        occurrenceDate: raw.occurrenceDate,
        jobId: raw.jobId,
        periodKey: raw.periodKey,
        hourLogId: raw.hourLogId,
      };
      return ok(transaction);
    }
    case 'transfer': {
      if (!isPositiveMoneyAmount(raw.amount)) return corrupt();
      if (!isValidId(raw.accountId)) return corrupt();
      if (!isValidId(raw.transferId)) return corrupt();
      if (raw.direction !== 'out' && raw.direction !== 'in') return corrupt();
      const transaction: TransferLegTransaction = {
        ...base,
        type: 'transfer',
        amount: raw.amount,
        accountId: raw.accountId,
        transferId: raw.transferId,
        direction: raw.direction,
      };
      return ok(transaction);
    }
    case 'debt_payment': {
      if (!isNonNegativeMoney(raw.principal)) return corrupt();
      if (!isNonNegativeMoney(raw.interest)) return corrupt();
      const total = raw.principal + raw.interest;
      if (total <= 0 || total > MAX_MONEY_AMOUNT) return corrupt();
      if (!isValidId(raw.accountId)) return corrupt();
      if (!isValidId(raw.recurringId)) return corrupt();
      if (raw.direction !== 'payable' && raw.direction !== 'receivable') {
        return corrupt();
      }
      if (!isNullableId(raw.categoryId)) return corrupt();
      if (!isValidDateString(raw.occurrenceDate)) return corrupt();
      const transaction: DebtPaymentTransaction = {
        ...base,
        type: 'debt_payment',
        principal: raw.principal,
        interest: raw.interest,
        accountId: raw.accountId,
        recurringId: raw.recurringId,
        direction: raw.direction,
        categoryId: raw.categoryId,
        occurrenceDate: raw.occurrenceDate,
      };
      return ok(transaction);
    }
    case 'adjustment': {
      if (!isValidMoneyAmount(raw.amount) || raw.amount === 0) return corrupt();
      if (!isValidId(raw.accountId)) return corrupt();
      const transaction: AdjustmentTransaction = {
        ...base,
        type: 'adjustment',
        amount: raw.amount,
        accountId: raw.accountId,
      };
      return ok(transaction);
    }
    default:
      return corrupt();
  }
}

type RecurringRuleBaseFields = {
  id: string;
  title: string;
  counterparty: string | null;
  direction: 'payable' | 'receivable';
  accountId: string;
  categoryId: string | null;
  cadence: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  startDate: string;
  currentDueDate: string;
  endDate: string | null;
  paused: boolean;
  completedAt: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
};

export function validateRecurringRuleRecord(
  raw: unknown
): FinanceResult<RecurringRule> {
  if (!isRecord(raw)) return corrupt();
  if (!isValidId(raw.id)) return corrupt();
  if (!isNonEmptyTrimmed(raw.title, ACCOUNT_NAME_MAX_LENGTH)) return corrupt();
  if (!isOptionalTrimmed(raw.counterparty, ACCOUNT_NAME_MAX_LENGTH)) return corrupt();
  if (!isOneOfString(raw.direction, DIRECTIONS)) return corrupt();
  if (!isValidId(raw.accountId)) return corrupt();
  if (!isNullableId(raw.categoryId)) return corrupt();
  if (!isOneOfString(raw.cadence, CADENCES)) return corrupt();
  if (!isSafeInteger(raw.interval) || raw.interval < 1) return corrupt();
  if (!isValidDateString(raw.startDate)) return corrupt();
  if (!isValidDateString(raw.currentDueDate)) return corrupt();
  if (raw.endDate !== null) {
    if (!isValidDateString(raw.endDate)) return corrupt();
    if (raw.endDate < raw.startDate) return corrupt();
  }
  if (typeof raw.paused !== 'boolean') return corrupt();
  if (raw.completedAt !== null && !isIsoDateTime(raw.completedAt)) {
    return corrupt();
  }
  if (typeof raw.archived !== 'boolean') return corrupt();
  if (!isIsoDateTime(raw.createdAt)) return corrupt();
  if (!isIsoDateTime(raw.updatedAt)) return corrupt();

  const base: RecurringRuleBaseFields = {
    id: raw.id,
    title: raw.title,
    counterparty: raw.counterparty,
    direction: raw.direction,
    accountId: raw.accountId,
    categoryId: raw.categoryId,
    cadence: raw.cadence,
    interval: raw.interval,
    startDate: raw.startDate,
    currentDueDate: raw.currentDueDate,
    endDate: raw.endDate,
    paused: raw.paused,
    completedAt: raw.completedAt,
    archived: raw.archived,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };

  if (!isOneOfString(raw.kind, RULE_KINDS)) return corrupt();
  if (raw.kind === 'debt') {
    if (!isPositiveMoneyAmount(raw.principalTotal)) return corrupt();
    if (raw.amount !== undefined) return corrupt();
    const rule: DebtRule = {
      ...base,
      kind: 'debt',
      principalTotal: raw.principalTotal,
    };
    return ok(rule);
  }

  if (!isPositiveMoneyAmount(raw.amount)) return corrupt();
  if (raw.principalTotal !== undefined) return corrupt();
  const rule: BillRule = {
    ...base,
    kind: raw.kind,
    amount: raw.amount,
  };
  return ok(rule);
}

type JobBaseFields = {
  id: string;
  title: string;
  employer: string | null;
  accountId: string;
  categoryId: string | null;
  startDate: string;
  endDate: string | null;
  active: boolean;
  completedAt: string | null;
  postedPeriodKeys: string[];
  createdAt: string;
  updatedAt: string;
};

export function validateJobRecord(raw: unknown): FinanceResult<Job> {
  if (!isRecord(raw)) return corrupt();
  if (!isValidId(raw.id)) return corrupt();
  if (!isNonEmptyTrimmed(raw.title, ACCOUNT_NAME_MAX_LENGTH)) return corrupt();
  if (!isOptionalTrimmed(raw.employer, ACCOUNT_NAME_MAX_LENGTH)) return corrupt();
  if (!isValidId(raw.accountId)) return corrupt();
  if (!isNullableId(raw.categoryId)) return corrupt();
  if (!isValidDateString(raw.startDate)) return corrupt();
  if (raw.endDate !== null) {
    if (!isValidDateString(raw.endDate)) return corrupt();
    if (raw.endDate < raw.startDate) return corrupt();
  }
  if (typeof raw.active !== 'boolean') return corrupt();
  if (raw.completedAt !== null && !isIsoDateTime(raw.completedAt)) {
    return corrupt();
  }
  if (!Array.isArray(raw.postedPeriodKeys)) return corrupt();
  const postedPeriodKeys: string[] = [];
  for (const key of raw.postedPeriodKeys) {
    if (!isValidDateString(key)) return corrupt();
    postedPeriodKeys.push(key);
  }
  if (!isIsoDateTime(raw.createdAt)) return corrupt();
  if (!isIsoDateTime(raw.updatedAt)) return corrupt();

  const base: JobBaseFields = {
    id: raw.id,
    title: raw.title,
    employer: raw.employer,
    accountId: raw.accountId,
    categoryId: raw.categoryId,
    startDate: raw.startDate,
    endDate: raw.endDate,
    active: raw.active,
    completedAt: raw.completedAt,
    postedPeriodKeys,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };

  if (!isOneOfString(raw.kind, JOB_KINDS)) return corrupt();
  if (!isPositiveMoneyAmount(raw.rate)) return corrupt();

  if (raw.kind === 'hourly' || raw.kind === 'project') {
    if (raw.payday !== null) return corrupt();
    return ok({ ...base, kind: raw.kind, rate: raw.rate, payday: null });
  }
  if (raw.kind === 'weekly') {
    if (!isIntegerInRange(raw.payday, 1, 7)) return corrupt();
    return ok({ ...base, kind: 'weekly', rate: raw.rate, payday: raw.payday });
  }
  if (!isIntegerInRange(raw.payday, 1, 31)) return corrupt();
  return ok({ ...base, kind: 'monthly', rate: raw.rate, payday: raw.payday });
}

export function validateHourLogRecord(raw: unknown): FinanceResult<HourLog> {
  if (!isRecord(raw)) return corrupt();
  if (!isValidId(raw.id)) return corrupt();
  if (!isValidId(raw.jobId)) return corrupt();
  if (!isValidDateString(raw.date)) return corrupt();
  if (typeof raw.hours !== 'number' || !Number.isFinite(raw.hours)) {
    return corrupt();
  }
  if (raw.hours <= 0 || raw.hours > 24) return corrupt();
  const cents = Math.round(raw.hours * 100);
  if (Math.abs(raw.hours * 100 - cents) > 1e-9) return corrupt();
  if (raw.note !== null && !isNonEmptyTrimmed(raw.note, NOTE_MAX_LENGTH)) {
    return corrupt();
  }
  if (!isValidId(raw.incomeTransactionId)) return corrupt();
  if (!isIsoDateTime(raw.createdAt)) return corrupt();

  return ok({
    id: raw.id,
    jobId: raw.jobId,
    date: raw.date,
    hours: raw.hours,
    note: raw.note as string | null,
    incomeTransactionId: raw.incomeTransactionId,
    createdAt: raw.createdAt,
  });
}

export function validateBudgetRecord(raw: unknown): FinanceResult<Budget> {
  if (!isRecord(raw)) return corrupt();
  if (!isValidId(raw.id)) return corrupt();
  if (!isOneOfString(raw.scope, BUDGET_SCOPES)) return corrupt();
  if (!isNullableId(raw.categoryId)) return corrupt();
  if (raw.scope === 'overall' && raw.categoryId !== null) return corrupt();
  if (raw.scope === 'category' && raw.categoryId === null) return corrupt();
  if (!isOneOfString(raw.period, BUDGET_PERIODS)) return corrupt();
  if (!isPositiveMoneyAmount(raw.amount)) return corrupt();
  if (typeof raw.archived !== 'boolean') return corrupt();
  if (!isIsoDateTime(raw.createdAt)) return corrupt();
  if (!isIsoDateTime(raw.updatedAt)) return corrupt();

  return ok({
    id: raw.id,
    scope: raw.scope,
    categoryId: raw.categoryId,
    period: raw.period,
    amount: raw.amount,
    archived: raw.archived,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  });
}

function validateRecordArray<T>(
  value: unknown,
  validate: (item: unknown) => FinanceResult<T>
): FinanceResult<T[]> {
  if (!Array.isArray(value)) return corrupt();
  const items: T[] = [];
  for (const item of value) {
    const result = validate(item);
    if (!result.ok) return result;
    items.push(result.data);
  }
  return ok(items);
}

function hasDuplicateIds(items: readonly { id: string }[]): boolean {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) return true;
    seen.add(item.id);
  }
  return false;
}

function validateTransactionGraph(
  accounts: readonly Account[],
  categories: readonly Category[],
  transactions: readonly Transaction[],
  recurringRules: readonly RecurringRule[],
  jobs: readonly Job[],
  hourLogs: readonly HourLog[]
): boolean {
  const accountIds = new Set(accounts.map((account) => account.id));
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const ruleById = new Map(recurringRules.map((rule) => [rule.id, rule]));
  const jobById = new Map(jobs.map((job) => [job.id, job]));
  const hourLogById = new Map(hourLogs.map((log) => [log.id, log]));

  for (const rule of recurringRules) {
    if (!accountIds.has(rule.accountId)) return false;
    if (rule.categoryId !== null) {
      const category = categoryById.get(rule.categoryId);
      if (!category) return false;
      const expectedKind = rule.direction === 'payable' ? 'expense' : 'income';
      if (category.kind !== expectedKind) return false;
    }
  }

  for (const job of jobs) {
    if (!accountIds.has(job.accountId)) return false;
    if (job.categoryId !== null) {
      const category = categoryById.get(job.categoryId);
      if (!category || category.kind !== 'income') return false;
    }
  }

  for (const log of hourLogs) {
    const job = jobById.get(log.jobId);
    if (!job || job.kind !== 'hourly') return false;
  }

  const transferLegs = new Map<string, TransferLegTransaction[]>();

  for (const transaction of transactions) {
    if (!accountIds.has(transaction.accountId)) return false;

    if (transaction.type === 'transfer') {
      const legs = transferLegs.get(transaction.transferId) ?? [];
      legs.push(transaction);
      transferLegs.set(transaction.transferId, legs);
      continue;
    }

    if (transaction.type === 'expense') {
      if (transaction.categoryId !== null) {
        const category = categoryById.get(transaction.categoryId);
        if (!category || category.kind !== 'expense') return false;
      }
      if (
        transaction.recurringId !== null &&
        !ruleById.has(transaction.recurringId)
      ) {
        return false;
      }
      continue;
    }

    if (transaction.type === 'income') {
      if (transaction.categoryId !== null) {
        const category = categoryById.get(transaction.categoryId);
        if (!category || category.kind !== 'income') return false;
      }
      if (transaction.recurringId !== null) {
        const rule = ruleById.get(transaction.recurringId);
        if (!rule || rule.kind === 'debt') return false;
      }
      if (transaction.jobId !== null) {
        const job = jobById.get(transaction.jobId);
        if (!job) return false;
        if (transaction.hourLogId !== null) {
          const log = hourLogById.get(transaction.hourLogId);
          if (!log) return false;
          if (log.incomeTransactionId !== transaction.id) return false;
          if (log.jobId !== job.id) return false;
        }
      } else if (transaction.hourLogId !== null) {
        return false;
      }
      continue;
    }

    if (transaction.type === 'debt_payment') {
      const rule = ruleById.get(transaction.recurringId);
      if (!rule || rule.kind !== 'debt') return false;
      if (rule.direction !== transaction.direction) return false;
      if (transaction.categoryId !== null) {
        const category = categoryById.get(transaction.categoryId);
        if (!category) return false;
        const expectedKind =
          transaction.direction === 'payable' ? 'expense' : 'income';
        if (category.kind !== expectedKind) return false;
      }
    }
  }

  for (const legs of transferLegs.values()) {
    if (legs.length !== 2) return false;
    const outLeg = legs.find((leg) => leg.direction === 'out');
    const inLeg = legs.find((leg) => leg.direction === 'in');
    if (!outLeg || !inLeg) return false;
    if (outLeg.accountId === inLeg.accountId) return false;
    if (outLeg.amount !== inLeg.amount) return false;
    if (outLeg.date !== inLeg.date) return false;
  }

  for (const log of hourLogs) {
    const linked = transactions.find(
      (transaction) => transaction.id === log.incomeTransactionId
    );
    if (!linked || linked.type !== 'income') return false;
    if (linked.hourLogId !== log.id) return false;
    if (linked.jobId !== log.jobId) return false;
  }

  return true;
}

function validateBudgetGraph(
  categories: readonly Category[],
  budgets: readonly Budget[]
): boolean {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const activeTuples = new Set<string>();

  for (const budget of budgets) {
    if (budget.categoryId !== null) {
      const category = categoryById.get(budget.categoryId);
      if (!category || category.kind !== 'expense') return false;
    }
    if (!budget.archived) {
      const key = `${budget.scope}|${budget.categoryId ?? ''}|${budget.period}`;
      if (activeTuples.has(key)) return false;
      activeTuples.add(key);
    }
  }
  return true;
}

/**
 * Validates the complete persisted document, including referential integrity
 * (accounts/categories/rules/jobs/hour logs, paired transfers, active budget
 * uniqueness). Used by the storage layer after migrations.
 */
export function validateLedgerData(raw: unknown): FinanceResult<LedgerData> {
  if (!isRecord(raw)) return corrupt();

  const rawLedger = raw.ledger;
  if (!isRecord(rawLedger)) return corrupt();
  const version = rawLedger.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return corrupt();
  }
  if (version !== LEDGER_SCHEMA_VERSION) {
    return version > LEDGER_SCHEMA_VERSION
      ? fail('unsupported_version')
      : corrupt();
  }

  const ledger = validateLedgerRecord(rawLedger);
  if (!ledger.ok) return ledger;
  const settings = validateSettingsRecord(raw.settings);
  if (!settings.ok) return settings;

  const accounts = validateRecordArray(raw.accounts, validateAccountRecord);
  if (!accounts.ok) return accounts;
  const categories = validateRecordArray(raw.categories, validateCategoryRecord);
  if (!categories.ok) return categories;
  const transactions = validateRecordArray(
    raw.transactions,
    validateTransactionRecord
  );
  if (!transactions.ok) return transactions;
  const recurringRules = validateRecordArray(
    raw.recurringRules,
    validateRecurringRuleRecord
  );
  if (!recurringRules.ok) return recurringRules;
  const jobs = validateRecordArray(raw.jobs, validateJobRecord);
  if (!jobs.ok) return jobs;
  const hourLogs = validateRecordArray(raw.hourLogs, validateHourLogRecord);
  if (!hourLogs.ok) return hourLogs;
  const budgets = validateRecordArray(raw.budgets, validateBudgetRecord);
  if (!budgets.ok) return budgets;

  const collections: readonly { id: string }[][] = [
    accounts.data,
    categories.data,
    transactions.data,
    recurringRules.data,
    jobs.data,
    hourLogs.data,
    budgets.data,
  ];
  if (collections.some((items) => hasDuplicateIds(items))) return corrupt();

  if (
    !validateTransactionGraph(
      accounts.data,
      categories.data,
      transactions.data,
      recurringRules.data,
      jobs.data,
      hourLogs.data
    )
  ) {
    return corrupt();
  }
  if (!validateBudgetGraph(categories.data, budgets.data)) return corrupt();

  return ok({
    ledger: ledger.data,
    settings: settings.data,
    accounts: accounts.data,
    categories: categories.data,
    transactions: transactions.data,
    recurringRules: recurringRules.data,
    jobs: jobs.data,
    hourLogs: hourLogs.data,
    budgets: budgets.data,
  });
}
