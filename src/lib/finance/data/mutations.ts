/**
 * Pure ledger mutations. Each operation validates its untrusted input,
 * returns a new `LedgerData` snapshot (never mutating the previous one), and
 * returns a typed `FinanceErrorCode` on rejection. Storage and queueing live
 * in the repository layer.
 */

import { createId, type IdPrefix } from '@/lib/id';

import { todayDateString } from '../calendar';
import { SEEDED_CATEGORY_BLUEPRINTS, seededCategoryId } from '../seeds';
import {
  validateAccountInput,
  validateAccountUpdateInput,
  validateBudgetInput,
  validateCategoryInput,
  validateCategoryUpdateInput,
  validateOnboardingInput,
  validateOpeningBalance,
  validateProfileName,
  validateSettingsPatch,
  validateTransactionInput,
  isCalendar,
} from '../schemas';
import { fail, ok } from '../schemas/result';
import {
  countAccountTransactions,
  getActiveBoundJobs,
  getActiveBoundRecurringRules,
} from '../selectors';
import type {
  Account,
  AccountUpdateInput,
  AdjustmentTransaction,
  Category,
  CategoryUpdateInput,
  DateString,
  ExpenseTransaction,
  FinanceResult,
  FontScale,
  ISODateTime,
  IncomeTransaction,
  Ledger,
  LedgerData,
  OnboardingInput,
  Settings,
  ThemeMode,
  Transaction,
  TransferLegTransaction,
  CurrencyDisplay,
  Budget,
  BudgetInput,
  DigitStyle,
} from '../types';

export type MutationContext = {
  now: ISODateTime;
  newId: (prefix: IdPrefix) => string;
};

export type OnboardingAppearanceDefaults = {
  theme: ThemeMode;
  fontScale: FontScale;
  currencyDisplay: CurrencyDisplay;
  digits?: DigitStyle;
};

function withLedgerUpdated(data: LedgerData, now: ISODateTime): LedgerData {
  return { ...data, ledger: { ...data.ledger, updatedAt: now } };
}

function nextSortOrder(items: readonly { sortOrder: number }[]): number {
  let max = -1;
  for (const item of items) {
    if (item.sortOrder > max) max = item.sortOrder;
  }
  return max + 1;
}

export function createOnboardingLedger(
  rawInput: unknown,
  context: MutationContext,
  appearanceDefaults: OnboardingAppearanceDefaults | null = null
): FinanceResult<LedgerData> {
  const parsed = validateOnboardingInput(rawInput);
  if (!parsed.ok) return parsed;
  const input: OnboardingInput = parsed.data;
  const now = context.now;

  const account: Account = {
    id: context.newId('acct'),
    name: input.account.name,
    type: input.account.type,
    openingBalance: input.account.openingBalance,
    archived: false,
    sortOrder: 0,
    createdAt: now,
  };

  const categories: Category[] = SEEDED_CATEGORY_BLUEPRINTS.map((blueprint) => ({
    id: seededCategoryId(blueprint),
    kind: blueprint.kind,
    nameKey: blueprint.nameKey,
    name: null,
    color: blueprint.color,
    icon: blueprint.icon,
    archived: false,
    sortOrder: blueprint.sortOrder,
    createdAt: now,
  }));

  const ledger: Ledger = {
    schemaVersion: 1,
    profileName: input.profileName,
    calendar: input.calendar,
    currency: 'toman',
    onboardingComplete: true,
    createdAt: now,
    updatedAt: now,
  };

  const settings: Settings = {
    language: input.language,
    theme: appearanceDefaults?.theme ?? 'system',
    fontScale: appearanceDefaults?.fontScale ?? 'medium',
    currencyDisplay: appearanceDefaults?.currencyDisplay ?? 'toman',
    digits:
      appearanceDefaults?.digits ??
      (input.language === 'fa' ? 'persian' : 'latin'),
    appLockEnabled: false,
    updatedAt: now,
  };

  return ok({
    ledger,
    settings,
    accounts: [account],
    categories,
    transactions: [],
    recurringRules: [],
    jobs: [],
    hourLogs: [],
    budgets: [],
  });
}

export function updateSettings(
  data: LedgerData,
  rawPatch: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateSettingsPatch(rawPatch);
  if (!parsed.ok) return parsed;

  const nextSettings: Settings = {
    ...data.settings,
    ...parsed.data,
    updatedAt: context.now,
  };
  return ok({
    ...withLedgerUpdated(data, context.now),
    settings: nextSettings,
  });
}

export function updateProfileName(
  data: LedgerData,
  rawName: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateProfileName(rawName);
  if (!parsed.ok) return parsed;

  return ok({
    ...data,
    ledger: {
      ...data.ledger,
      profileName: parsed.data,
      updatedAt: context.now,
    },
  });
}

export function updateCalendar(
  data: LedgerData,
  rawCalendar: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  if (!isCalendar(rawCalendar)) return fail('settings_invalid');
  if (data.ledger.calendar === rawCalendar) return ok(data);
  return ok({
    ...data,
    ledger: {
      ...data.ledger,
      calendar: rawCalendar,
      updatedAt: context.now,
    },
  });
}

export function saveAccount(
  data: LedgerData,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateAccountInput(rawInput);
  if (!parsed.ok) return parsed;

  const account: Account = {
    id: context.newId('acct'),
    name: parsed.data.name,
    type: parsed.data.type,
    openingBalance: parsed.data.openingBalance,
    archived: false,
    sortOrder: nextSortOrder(data.accounts),
    createdAt: context.now,
  };

  return ok({
    ...withLedgerUpdated(data, context.now),
    accounts: [...data.accounts, account],
  });
}

export function updateAccount(
  data: LedgerData,
  accountId: string,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');

  const parsed = validateAccountUpdateInput(rawInput);
  if (!parsed.ok) return parsed;
  const input: AccountUpdateInput = parsed.data;

  const accounts = data.accounts.map((item) =>
    item.id === accountId
      ? { ...item, name: input.name, type: input.type }
      : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), accounts });
}

export function archiveAccount(
  data: LedgerData,
  accountId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (account.archived) return ok(data);

  const activeCount = data.accounts.filter((item) => !item.archived).length;
  if (activeCount <= 1) return fail('last_active_account');

  const now = context.now;
  const boundRuleIds = new Set(
    getActiveBoundRecurringRules(data, accountId).map((rule) => rule.id)
  );
  const boundJobIds = new Set(
    getActiveBoundJobs(data, accountId).map((job) => job.id)
  );

  const accounts = data.accounts.map((item) =>
    item.id === accountId ? { ...item, archived: true } : item
  );
  const recurringRules = data.recurringRules.map((rule) =>
    boundRuleIds.has(rule.id) ? { ...rule, paused: true, updatedAt: now } : rule
  );
  const jobs = data.jobs.map((job) =>
    boundJobIds.has(job.id) ? { ...job, active: false, updatedAt: now } : job
  );

  return ok({
    ...withLedgerUpdated(data, now),
    accounts,
    recurringRules,
    jobs,
  });
}

export function unarchiveAccount(
  data: LedgerData,
  accountId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (!account.archived) return ok(data);

  const accounts = data.accounts.map((item) =>
    item.id === accountId ? { ...item, archived: false } : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), accounts });
}

export function deleteAccount(
  data: LedgerData,
  accountId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (countAccountTransactions(data, accountId) > 0) {
    return fail('account_has_transactions');
  }

  if (!account.archived) {
    const activeCount = data.accounts.filter((item) => !item.archived).length;
    if (activeCount <= 1) return fail('last_active_account');
  }

  const referencedByRule = data.recurringRules.some(
    (rule) => rule.accountId === accountId
  );
  const referencedByJob = data.jobs.some((job) => job.accountId === accountId);
  if (referencedByRule || referencedByJob) return fail('account_in_use');

  return ok({
    ...withLedgerUpdated(data, context.now),
    accounts: data.accounts.filter((item) => item.id !== accountId),
  });
}

export function updateOpeningBalance(
  data: LedgerData,
  accountId: string,
  rawAmount: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (countAccountTransactions(data, accountId) > 0) {
    return fail('account_has_transactions');
  }

  const parsed = validateOpeningBalance(rawAmount);
  if (!parsed.ok) return parsed;

  const accounts = data.accounts.map((item) =>
    item.id === accountId
      ? { ...item, openingBalance: parsed.data }
      : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), accounts });
}

export function saveCategory(
  data: LedgerData,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateCategoryInput(rawInput);
  if (!parsed.ok) return parsed;

  const sameKind = data.categories.filter(
    (category) => category.kind === parsed.data.kind
  );
  const category: Category = {
    id: context.newId('cat'),
    kind: parsed.data.kind,
    nameKey: null,
    name: parsed.data.name,
    color: parsed.data.color,
    icon: parsed.data.icon,
    archived: false,
    sortOrder: nextSortOrder(sameKind),
    createdAt: context.now,
  };

  return ok({
    ...withLedgerUpdated(data, context.now),
    categories: [...data.categories, category],
  });
}

export function updateCategory(
  data: LedgerData,
  categoryId: string,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) return fail('category_not_found');
  if (category.nameKey !== null) return fail('category_seeded_readonly');

  const parsed = validateCategoryUpdateInput(rawInput);
  if (!parsed.ok) return parsed;
  const input: CategoryUpdateInput = parsed.data;

  const categories = data.categories.map((item) =>
    item.id === categoryId
      ? { ...item, name: input.name, color: input.color, icon: input.icon }
      : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), categories });
}

export function archiveCategory(
  data: LedgerData,
  categoryId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) return fail('category_not_found');
  if (category.archived) return ok(data);

  const categories = data.categories.map((item) =>
    item.id === categoryId ? { ...item, archived: true } : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), categories });
}

export function unarchiveCategory(
  data: LedgerData,
  categoryId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) return fail('category_not_found');
  if (!category.archived) return ok(data);

  const categories = data.categories.map((item) =>
    item.id === categoryId ? { ...item, archived: false } : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), categories });
}

function validationToday(now: ISODateTime): DateString {
  return todayDateString(new Date(now));
}

export function saveTransaction(
  data: LedgerData,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateTransactionInput(rawInput, data, {
    today: validationToday(context.now),
  });
  if (!parsed.ok) return parsed;
  const input = parsed.data;
  const now = context.now;
  let created: Transaction[];

  switch (input.type) {
    case 'expense': {
      const transaction: ExpenseTransaction = {
        id: context.newId('txn'),
        type: 'expense',
        amount: input.amount,
        accountId: input.accountId,
        categoryId: input.categoryId,
        recurringId: null,
        occurrenceDate: null,
        date: input.date,
        note: input.note,
        createdAt: now,
      };
      created = [transaction];
      break;
    }
    case 'income': {
      const transaction: IncomeTransaction = {
        id: context.newId('txn'),
        type: 'income',
        amount: input.amount,
        accountId: input.accountId,
        categoryId: input.categoryId,
        recurringId: null,
        occurrenceDate: null,
        jobId: null,
        periodKey: null,
        hourLogId: null,
        date: input.date,
        note: input.note,
        createdAt: now,
      };
      created = [transaction];
      break;
    }
    case 'transfer': {
      const transferId = context.newId('transfer');
      const outLeg: TransferLegTransaction = {
        id: context.newId('txn'),
        type: 'transfer',
        amount: input.amount,
        accountId: input.fromAccountId,
        transferId,
        direction: 'out',
        date: input.date,
        note: input.note,
        createdAt: now,
      };
      const inLeg: TransferLegTransaction = {
        id: context.newId('txn'),
        type: 'transfer',
        amount: input.amount,
        accountId: input.toAccountId,
        transferId,
        direction: 'in',
        date: input.date,
        note: input.note,
        createdAt: now,
      };
      created = [outLeg, inLeg];
      break;
    }
    case 'adjustment': {
      const transaction: AdjustmentTransaction = {
        id: context.newId('txn'),
        type: 'adjustment',
        amount: input.amount,
        accountId: input.accountId,
        date: input.date,
        note: input.note,
        createdAt: now,
      };
      created = [transaction];
      break;
    }
  }

  return ok({
    ...withLedgerUpdated(data, now),
    transactions: [...data.transactions, ...created],
  });
}

export function updateTransaction(
  data: LedgerData,
  transactionId: string,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const existing = data.transactions.find((item) => item.id === transactionId);
  if (!existing) return fail('transaction_not_found');

  const parsed = validateTransactionInput(rawInput, data, {
    today: validationToday(context.now),
    existing,
  });
  if (!parsed.ok) return parsed;
  const input = parsed.data;
  const now = context.now;

  if (existing.type === 'expense' && input.type === 'expense') {
    const updated: ExpenseTransaction = {
      ...existing,
      amount: input.amount,
      accountId: input.accountId,
      categoryId: input.categoryId,
      date: input.date,
      note: input.note,
    };
    return ok({
      ...withLedgerUpdated(data, now),
      transactions: data.transactions.map((item) =>
        item.id === transactionId ? updated : item
      ),
    });
  }

  if (existing.type === 'income' && input.type === 'income') {
    const updated: IncomeTransaction = {
      ...existing,
      amount: input.amount,
      accountId: input.accountId,
      categoryId: input.categoryId,
      date: input.date,
      note: input.note,
    };
    return ok({
      ...withLedgerUpdated(data, now),
      transactions: data.transactions.map((item) =>
        item.id === transactionId ? updated : item
      ),
    });
  }

  if (existing.type === 'adjustment' && input.type === 'adjustment') {
    const updated: AdjustmentTransaction = {
      ...existing,
      amount: input.amount,
      accountId: input.accountId,
      date: input.date,
      note: input.note,
    };
    return ok({
      ...withLedgerUpdated(data, now),
      transactions: data.transactions.map((item) =>
        item.id === transactionId ? updated : item
      ),
    });
  }

  if (existing.type === 'transfer' && input.type === 'transfer') {
    const transactions = data.transactions.map((item) => {
      if (item.type !== 'transfer' || item.transferId !== existing.transferId) {
        return item;
      }
      if (item.direction === 'out') {
        return {
          ...item,
          amount: input.amount,
          accountId: input.fromAccountId,
          date: input.date,
          note: input.note,
        };
      }
      return {
        ...item,
        amount: input.amount,
        accountId: input.toAccountId,
        date: input.date,
        note: input.note,
      };
    });
    return ok({ ...withLedgerUpdated(data, now), transactions });
  }

  return fail('transaction_type_mismatch');
}

export function deleteTransaction(
  data: LedgerData,
  transactionId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const existing = data.transactions.find((item) => item.id === transactionId);
  if (!existing) return fail('transaction_not_found');
  const now = context.now;

  const removedIds = new Set<string>([existing.id]);
  if (existing.type === 'transfer') {
    for (const item of data.transactions) {
      if (item.type === 'transfer' && item.transferId === existing.transferId) {
        removedIds.add(item.id);
      }
    }
  }

  const transactions = data.transactions.filter(
    (item) => !removedIds.has(item.id)
  );

  const removedIncomeIds = new Set<string>();
  const removedHourLogIds = new Set<string>();
  for (const item of data.transactions) {
    if (!removedIds.has(item.id) || item.type !== 'income') continue;
    removedIncomeIds.add(item.id);
    if (item.hourLogId !== null) removedHourLogIds.add(item.hourLogId);
  }
  const hourLogs = data.hourLogs.filter(
    (log) =>
      !removedIncomeIds.has(log.incomeTransactionId) &&
      !removedHourLogIds.has(log.id)
  );

  let recurringRules = data.recurringRules;
  if (
    existing.type === 'expense' ||
    existing.type === 'income' ||
    existing.type === 'debt_payment'
  ) {
    if (existing.recurringId !== null) {
      const occurrenceDate = existing.occurrenceDate ?? existing.date;
      recurringRules = data.recurringRules.map((rule) => {
        if (rule.id !== existing.recurringId) return rule;
        if (occurrenceDate >= rule.currentDueDate) return rule;
        return { ...rule, currentDueDate: occurrenceDate, updatedAt: now };
      });
    }
  }

  return ok({
    ...withLedgerUpdated(data, now),
    transactions,
    recurringRules,
    hourLogs,
  });
}

function findActiveBudgetDuplicate(
  data: LedgerData,
  input: BudgetInput,
  excludeId?: string
): boolean {
  for (const budget of data.budgets) {
    if (budget.archived) continue;
    if (excludeId && budget.id === excludeId) continue;
    if (
      budget.scope === input.scope &&
      budget.period === input.period &&
      (budget.categoryId ?? null) === (input.categoryId ?? null)
    ) {
      return true;
    }
  }
  return false;
}

export function saveBudget(
  data: LedgerData,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateBudgetInput(rawInput, data);
  if (!parsed.ok) return parsed;
  const input = parsed.data;
  if (findActiveBudgetDuplicate(data, input)) return fail('budget_duplicate');

  const now = context.now;
  const budget: Budget = {
    id: context.newId('budget'),
    scope: input.scope,
    categoryId: input.categoryId,
    period: input.period,
    amount: input.amount,
    archived: false,
    createdAt: now,
    updatedAt: now,
  };

  return ok({
    ...withLedgerUpdated(data, now),
    budgets: [...data.budgets, budget],
  });
}

export function updateBudget(
  data: LedgerData,
  budgetId: string,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const existing = data.budgets.find((item) => item.id === budgetId);
  if (!existing) return fail('budget_not_found');

  const parsed = validateBudgetInput(rawInput, data);
  if (!parsed.ok) return parsed;
  const input = parsed.data;
  if (
    !existing.archived &&
    findActiveBudgetDuplicate(data, input, budgetId)
  ) {
    return fail('budget_duplicate');
  }

  const now = context.now;
  const budgets = data.budgets.map((item) =>
    item.id === budgetId
      ? {
          ...item,
          scope: input.scope,
          categoryId: input.categoryId,
          period: input.period,
          amount: input.amount,
          updatedAt: now,
        }
      : item
  );
  return ok({ ...withLedgerUpdated(data, now), budgets });
}

export function archiveBudget(
  data: LedgerData,
  budgetId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const existing = data.budgets.find((item) => item.id === budgetId);
  if (!existing) return fail('budget_not_found');
  if (existing.archived) return ok(data);

  const now = context.now;
  const budgets = data.budgets.map((item) =>
    item.id === budgetId ? { ...item, archived: true, updatedAt: now } : item
  );
  return ok({ ...withLedgerUpdated(data, now), budgets });
}

export function unarchiveBudget(
  data: LedgerData,
  budgetId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const existing = data.budgets.find((item) => item.id === budgetId);
  if (!existing) return fail('budget_not_found');
  if (!existing.archived) return ok(data);

  const input: BudgetInput =
    existing.scope === 'overall'
      ? {
          scope: 'overall',
          categoryId: null,
          period: existing.period,
          amount: existing.amount,
        }
      : {
          scope: 'category',
          categoryId: existing.categoryId ?? '',
          period: existing.period,
          amount: existing.amount,
        };
  if (findActiveBudgetDuplicate(data, input, budgetId)) {
    return fail('budget_duplicate');
  }

  const now = context.now;
  const budgets = data.budgets.map((item) =>
    item.id === budgetId ? { ...item, archived: false, updatedAt: now } : item
  );
  return ok({ ...withLedgerUpdated(data, now), budgets });
}

export function deleteBudget(
  data: LedgerData,
  budgetId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const existing = data.budgets.find((item) => item.id === budgetId);
  if (!existing) return fail('budget_not_found');

  return ok({
    ...withLedgerUpdated(data, context.now),
    budgets: data.budgets.filter((item) => item.id !== budgetId),
  });
}

export function createMutationContext(
  now: ISODateTime,
  newId: (prefix: IdPrefix) => string = (prefix) => createId(prefix)
): MutationContext {
  return { now, newId };
}
